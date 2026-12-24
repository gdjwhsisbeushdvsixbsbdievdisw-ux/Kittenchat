import dgram from 'node:dgram';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');

const TYPE_A = 1;
const TYPE_AAAA = 28;
const CLASS_IN = 1;
const UPSTREAM_TIMEOUT_MS = 3000;

function loadConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const records = {};
  for (const [domain, ip] of Object.entries(parsed.records || {})) {
    records[domain.trim().toLowerCase().replace(/\.$/, '')] = String(ip).trim();
  }
  const blocklist = Array.isArray(parsed.blocklist)
    ? parsed.blocklist.map((d) => String(d).trim().toLowerCase().replace(/\.$/, '')).filter(Boolean)
    : [];
  const upstream =
    Array.isArray(parsed.upstream) && parsed.upstream.length > 0
      ? parsed.upstream
      : [{ host: '1.1.1.1', port: 53 }];
  return {
    host: process.env.DNS_HOST || parsed.host || '0.0.0.0',
    port: Number(process.env.DNS_PORT || parsed.port || 5353),
    ttl: Number(parsed.ttl || 60),
    upstream,
    records,
    blocklist,
  };
}

let config = loadConfig();

function isBlocked(domain, blocklist) {
  return blocklist.some((blocked) => domain === blocked || domain.endsWith(`.${blocked}`));
}

/**
 * Parses the first question domain name, type, class, and ending offset from a DNS packet.
 * Protects against truncated packets and compression pointer loops.
 */
function parseQuestion(packet) {
  if (packet.length < 12) return null;
  const qdCount = packet.readUInt16BE(4);
  if (qdCount < 1) return null;

  let offset = 12;
  const labels = [];
  let jumped = false;
  let endOffset = 0;
  let steps = 0;

  while (offset < packet.length && steps < 128) {
    steps += 1;
    const len = packet[offset];
    if (len === 0) {
      if (!jumped) endOffset = offset + 1;
      break;
    }
    if ((len & 0xc0) === 0xc0) {
      if (offset + 1 >= packet.length) return null;
      const pointer = ((len & 0x3f) << 8) | packet[offset + 1];
      if (!jumped) endOffset = offset + 2;
      offset = pointer;
      jumped = true;
      continue;
    }
    offset += 1;
    if (offset + len > packet.length) return null;
    labels.push(packet.subarray(offset, offset + len).toString('ascii'));
    offset += len;
  }

  if (endOffset === 0 || endOffset + 4 > packet.length) return null;

  const qType = packet.readUInt16BE(endOffset);
  const qClass = packet.readUInt16BE(endOffset + 2);
  const questionEnd = endOffset + 4;

  return {
    name: labels.join('.').toLowerCase(),
    qType,
    qClass,
    questionEnd,
  };
}

function buildErrorResponse(query, rcode = 2) {
  const header = Buffer.alloc(12);
  query.copy(header, 0, 0, 2); // Transaction ID
  header.writeUInt16BE(0x8180 | (rcode & 0x0f), 2); // QR=1, RD=1, RA=1, RCODE
  header.writeUInt16BE(0, 4);
  header.writeUInt16BE(0, 6);
  return header;
}

function buildAddressResponse(query, questionEnd, qType, ip, ttl) {
  const isIPv6 = qType === TYPE_AAAA;
  const rdata = isIPv6
    ? Buffer.alloc(16) // ::
    : Buffer.from(
        ip.split('.').map((octet) => {
          const n = Number(octet);
          return Number.isInteger(n) && n >= 0 && n <= 255 ? n : 0;
        })
      );

  if (!isIPv6 && rdata.length !== 4) return null;

  const header = Buffer.alloc(12);
  query.copy(header, 0, 0, 2); // Transaction ID
  const rd = query.readUInt16BE(2) & 0x0100;
  header.writeUInt16BE(0x8180 | rd, 2); // Response, Recursion Available, NOERROR
  header.writeUInt16BE(1, 4); // QDCOUNT = 1
  header.writeUInt16BE(1, 6); // ANCOUNT = 1

  const questionSection = query.subarray(12, questionEnd);

  const answer = Buffer.alloc(12 + rdata.length);
  answer.writeUInt16BE(0xc00c, 0); // Pointer to question name at offset 12
  answer.writeUInt16BE(qType, 2);
  answer.writeUInt16BE(CLASS_IN, 4);
  answer.writeUInt32BE(ttl, 6);
  answer.writeUInt16BE(rdata.length, 10);
  rdata.copy(answer, 12);

  return Buffer.concat([header, questionSection, answer]);
}

function forwardToUpstream(query, upstreams, index = 0) {
  return new Promise((resolve, reject) => {
    if (index >= upstreams.length) {
      reject(new Error('All upstream DNS servers failed'));
      return;
    }

    const target = upstreams[index];
    const upstreamSocket = dgram.createSocket('udp4');
    let settled = false;

    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        upstreamSocket.close();
      } catch {
        // ignore close errors
      }
      fn(value);
    };

    const timer = setTimeout(() => {
      finish(() => {
        forwardToUpstream(query, upstreams, index + 1).then(resolve, reject);
      });
    }, UPSTREAM_TIMEOUT_MS);

    upstreamSocket.once('message', (response) => {
      finish(resolve, response);
    });

    upstreamSocket.once('error', () => {
      finish(() => {
        forwardToUpstream(query, upstreams, index + 1).then(resolve, reject);
      });
    });

    upstreamSocket.send(query, target.port || 53, target.host, (err) => {
      if (err) {
        finish(() => {
          forwardToUpstream(query, upstreams, index + 1).then(resolve, reject);
        });
      }
    });
  });
}

const server = dgram.createSocket('udp4');

server.on('message', async (msg, rinfo) => {
  const question = parseQuestion(msg);
  if (!question || question.qClass !== CLASS_IN) {
    const errResp = buildErrorResponse(msg, 1); // FORMERR
    server.send(errResp, rinfo.port, rinfo.address);
    return;
  }

  const { name, qType, questionEnd } = question;

  // 1. Ad / Tracker Blocklist
  if (isBlocked(name, config.blocklist) && (qType === TYPE_A || qType === TYPE_AAAA)) {
    const blockedIp = qType === TYPE_AAAA ? '::' : '0.0.0.0';
    const resp = buildAddressResponse(msg, questionEnd, qType, blockedIp, config.ttl);
    if (resp) {
      server.send(resp, rinfo.port, rinfo.address);
      console.log(`[BLOCK] ${name} -> ${blockedIp} (${rinfo.address})`);
      return;
    }
  }

  // 2. Custom local records
  if (Object.prototype.hasOwnProperty.call(config.records, name) && qType === TYPE_A) {
    const ip = config.records[name];
    const resp = buildAddressResponse(msg, questionEnd, TYPE_A, ip, config.ttl);
    if (resp) {
      server.send(resp, rinfo.port, rinfo.address);
      console.log(`[LOCAL] ${name} -> ${ip} (${rinfo.address})`);
      return;
    }
  }

  // 3. Forward other queries to upstream DNS (e.g., 1.1.1.1 / 8.8.8.8)
  try {
    const upstreamResp = await forwardToUpstream(msg, config.upstream);
    server.send(upstreamResp, rinfo.port, rinfo.address);
    console.log(`[FWD]   ${name} (${rinfo.address})`);
  } catch {
    const servFail = buildErrorResponse(msg, 2); // SERVFAIL
    server.send(servFail, rinfo.port, rinfo.address);
    console.warn(`[FAIL]  ${name} (${rinfo.address})`);
  }
});

server.on('error', (err) => {
  console.error('DNS Server error:', err.message);
  if (err.code === 'EACCES') {
    console.error('Port 53 requires admin/root privileges. Try DNS_PORT=5353 node dns-server/server.mjs');
  }
  process.exit(1);
});

server.bind(config.port, config.host, () => {
  console.log(`Sublime DNS Server running at ${config.host}:${config.port} (UDP)`);
  console.log(`Local records: ${Object.keys(config.records).length} | Blocklist: ${config.blocklist.length}`);
  console.log(`Test: nslookup -port=${config.port} sublime.local 127.0.0.1`);
});

// Safe live reload when config.json changes
try {
  fs.watch(CONFIG_PATH, () => {
    try {
      config = loadConfig();
      console.log('[RELOAD] Updated config.json');
    } catch (err) {
      console.warn('[RELOAD] Invalid config.json, keeping previous config:', err.message);
    }
  });
} catch {
  // Ignore watch errors on unsupported filesystems
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
