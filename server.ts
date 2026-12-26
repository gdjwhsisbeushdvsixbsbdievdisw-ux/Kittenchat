import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dns from 'node:dns/promises';
import net from 'node:net';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
const MIN_LEVEL = 1;
const MAX_LEVEL = 100;

const MAJOR_LEVEL_BADGES: Record<number, string> = {
  10: 'Tân tinh L10',
  20: 'Nhà khám phá L20',
  25: 'Người tiên phong L25',
  30: 'Chinh phục L30',
  40: 'Sáng tạo L40',
  50: 'Bậc thầy Sublime L50',
  60: 'Kỳ cựu L60',
  70: 'Ánh sao L70',
  75: 'Tinh anh Sublime L75',
  80: 'Siêu việt L80',
  90: 'Đỉnh phong L90',
  100: 'Huyền thoại Sublime L100',
};

function clampLevel(level: number): number {
  if (!Number.isFinite(level)) return MIN_LEVEL;
  return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.floor(level)));
}

function getTotalXpForLevel(level: number): number {
  const safeLevel = clampLevel(level);
  if (safeLevel <= MIN_LEVEL) return 0;
  const n = safeLevel - 1;
  return 100 * n + (35 * n * (n - 1)) / 2;
}

const MAX_LEVEL_XP = getTotalXpForLevel(MAX_LEVEL);

function clampXp(xp: number): number {
  if (!Number.isFinite(xp) || xp < 0) return 0;
  return Math.min(MAX_LEVEL_XP, Math.floor(xp));
}

function getLevelFromXp(xp: number): number {
  const safeXp = clampXp(xp);
  let low = MIN_LEVEL;
  let high = MAX_LEVEL;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (getTotalXpForLevel(mid) <= safeXp) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low;
}

function reconcileLevelAndXp(level?: number, xp?: number): { level: number; xp: number } {
  const safeXp = typeof xp === 'number' && Number.isFinite(xp) ? clampXp(xp) : 0;
  const xpLevel = getLevelFromXp(safeXp);
  const requestedLevel = typeof level === 'number' && Number.isFinite(level) ? clampLevel(level) : MIN_LEVEL;
  if (requestedLevel > xpLevel) {
    return { level: requestedLevel, xp: getTotalXpForLevel(requestedLevel) };
  }
  return { level: xpLevel, xp: safeXp };
}

function getLevelReward(level: number): { level: number; gems: number; coins: number; badge?: string } {
  const lv = clampLevel(level);
  const badge = MAJOR_LEVEL_BADGES[lv];
  if (lv === 100) return { level: lv, gems: 1500, coins: 15000, badge };
  if (lv === 75) return { level: lv, gems: 800, coins: 8000, badge };
  if (lv === 50) return { level: lv, gems: 500, coins: 5000, badge };
  if (lv === 25) return { level: lv, gems: 200, coins: 2200, badge };
  if (lv % 10 === 0) return { level: lv, gems: 30 + lv * 5, coins: 300 + lv * 50, badge };
  if (lv % 5 === 0) return { level: lv, gems: 16 + lv * 3, coins: 160 + lv * 35, badge };
  return { level: lv, gems: 3 + lv * 2, coins: 25 + lv * 25, badge };
}

function normalizeClaimedLevels(raw: unknown, maxReachedLevel = MAX_LEVEL): number[] {
  if (!Array.isArray(raw)) return [];
  const cap = clampLevel(maxReachedLevel);
  const set = new Set<number>();
  for (const item of raw) {
    const n = Math.floor(Number(item));
    if (Number.isFinite(n) && n >= MIN_LEVEL && n <= cap) {
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const BOOTSTRAP_OWNER_EMAIL = 'gdjwhsisbeushdvsixbsbdievdisw@gmail.com';
const SERVER_HMAC_KEY = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const EXPLICIT_ALLOWED_ORIGINS = new Set(
  String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => {
      const clean = s.trim();
      if (!clean) return '';
      try {
        const parsed = new URL(clean);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : '';
      } catch {
        return clean.replace(/\/+$/, '');
      }
    })
    .filter(Boolean)
);

function isCorsOriginAllowed(originHeader: string | undefined): boolean {
  if (!originHeader) return false;
  const clean = originHeader.trim().replace(/\/+$/, '');
  if (EXPLICIT_ALLOWED_ORIGINS.has(clean)) return true;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') return true;
    if (
      host.endsWith('.github.io') ||
      host.endsWith('.run.app') ||
      host.endsWith('.vercel.app') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.pages.dev')
    ) {
      return parsed.protocol === 'https:';
    }
    return false;
  } catch {
    return false;
  }
}

interface FirebasePublicConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
  apiKey?: string;
  authDomain?: string;
  appId?: string;
}
let firebasePublicConfig: FirebasePublicConfig = {};
try {
  const cfgRaw = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
  firebasePublicConfig = JSON.parse(cfgRaw) as FirebasePublicConfig;
} catch {
  // Optional if config absent
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_IMAGES_PER_MSG = 4;
const MAX_TOTAL_IMAGES_IN_HISTORY = 6;
const MAX_BASE64_LENGTH = 5_500_000; // ~4 MB binary
const MAX_FETCH_HTML_BYTES = 512 * 1024; // 512 KB
const MAX_FETCH_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_REDIRECT_HOPS = 3;
const FETCH_TIMEOUT_MS = 7000;
const MAX_VIDEOS_PER_MSG = 2;

const ALLOWED_EXACT_HOSTS = new Set([
  'pinterest.com',
  'pin.it',
  'i.pinimg.com',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'img.youtube.com',
  'i.ytimg.com',
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
]);

const ALLOWED_SUFFIX_HOSTS = [
  '.pinterest.com',
  '.pinimg.com',
  '.tiktokcdn.com',
  '.tiktokcdn-us.com',
  '.tiktokcdn-eu.com',
];

const BROWSER_UA =
  'Mozilla/5.0 (compatible; SublimeMediaBot/1.0; +https://sublime.app)';

interface ChatImageInput {
  dataUrl?: string;
  mimeType?: string;
  data?: string;
}

interface ChatVideoInput {
  provider?: 'youtube' | 'tiktok';
  title?: string;
  authorName?: string;
  url?: string;
  thumbnailDataUrl?: string;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant' | 'system';
  content: string;
  images?: ChatImageInput[];
  videos?: ChatVideoInput[];
}

interface CharacterPayload {
  name: string;
  personality?: string;
  worldLore?: string;
  greeting?: string;
  tone?: string;
  sampleDialogue?: string;
  language?: string;
}

function isIpLiteral(hostname: string): boolean {
  const clean = hostname.replace(/^\[|\]$/g, '');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) return true;
  if (clean.includes(':')) return true;
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true; // multicast / reserved
    return false;
  }
  if (family === 6) {
    const low = ip.toLowerCase();
    if (low === '::' || low === '::1') return true;
    if (low.startsWith('fc') || low.startsWith('fd')) return true;
    if (low.startsWith('fe8') || low.startsWith('fe9') || low.startsWith('fea') || low.startsWith('feb')) return true;
    const v4Mapped = low.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
    if (v4Mapped) return isPrivateOrReservedIp(v4Mapped[1]);
    return false;
  }
  return true;
}

async function assertPublicDns(hostname: string): Promise<void> {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!records.length) {
    throw new Error('Không phân giải được tên miền liên kết.');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Liên kết trỏ tới địa chỉ mạng nội bộ không được phép.');
    }
  }
}

function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.byteLength < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return 'image/gif';
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 60_000));
  timer.unref?.();

  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cur = hits.get(key);
    if (!cur || now >= cur.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (cur.count >= maxRequests) {
      return res.status(429).json({ error: 'Bạn thao tác hơi nhanh, vui lòng thử lại sau ít giây.' });
    }
    cur.count += 1;
    return next();
  };
}

function isAllowedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host === 'localhost' || isIpLiteral(host)) return false;
  if (ALLOWED_EXACT_HOSTS.has(host)) return true;
  return ALLOWED_SUFFIX_HOSTS.some((suffix) => host.endsWith(suffix) && host.length > suffix.length);
}

function parseAllowedHttpsUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return null;
    if (u.username || u.password) return null;
    if (u.port && u.port !== '443') return null;
    if (!isAllowedHost(u.hostname)) return null;
    return u;
  } catch {
    return null;
  }
}

function detectProvider(hostname: string): 'pinterest' | 'youtube' | 'tiktok' | null {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (
    host === 'pinterest.com' ||
    host.endsWith('.pinterest.com') ||
    host === 'pin.it' ||
    host === 'i.pinimg.com' ||
    host.endsWith('.pinimg.com')
  ) {
    return 'pinterest';
  }
  if (
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'img.youtube.com' ||
    host === 'i.ytimg.com'
  ) {
    return 'youtube';
  }
  if (
    host === 'tiktok.com' ||
    host === 'www.tiktok.com' ||
    host === 'm.tiktok.com' ||
    host === 'vm.tiktok.com' ||
    host === 'vt.tiktok.com' ||
    host.endsWith('.tiktokcdn.com') ||
    host.endsWith('.tiktokcdn-us.com') ||
    host.endsWith('.tiktokcdn-eu.com')
  ) {
    return 'tiktok';
  }
  return null;
}

async function readBoundedBytes(response: Response, maxBytes: number): Promise<Buffer> {
  const contentLength = Number(response.headers.get('content-length') || '0');
  if (contentLength > maxBytes) {
    throw new Error('Nội dung vượt quá giới hạn dung lượng cho phép.');
  }
  if (!response.body) {
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.byteLength > maxBytes) {
      throw new Error('Nội dung vượt quá giới hạn dung lượng cho phép.');
    }
    return buf;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error('Nội dung vượt quá giới hạn dung lượng cho phép.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total);
}

async function readHtmlPrefix(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) {
    const buf = Buffer.from(await response.arrayBuffer());
    return buf.subarray(0, maxBytes).toString('utf8');
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      const slice = total + value.byteLength > maxBytes ? value.subarray(0, maxBytes - total) : value;
      chunks.push(slice);
      total += slice.byteLength;
      const tailText = Buffer.concat(chunks, total).toString('utf8');
      if (/<\/head>/i.test(tailText) && /og:image|i\.pinimg\.com/i.test(tailText)) {
        await reader.cancel().catch(() => {});
        return tailText;
      }
    }
    await reader.cancel().catch(() => {});
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total).toString('utf8');
}

async function safeFetch(
  initialUrl: string,
  accept = '*/*'
): Promise<{ response: Response; finalUrl: URL }> {
  let current = parseAllowedHttpsUrl(initialUrl);
  if (!current) {
    throw new Error('Chỉ hỗ trợ liên kết HTTPS chính thức từ pinterest.com, youtube.com hoặc tiktok.com.');
  }

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
    await assertPublicDns(current.hostname);
    const response = await fetch(current.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: accept,
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Liên kết chuyển hướng không hợp lệ.');
      }
      if (hop === MAX_REDIRECT_HOPS) {
        throw new Error('Liên kết chuyển hướng quá nhiều lần.');
      }
      let resolved: string;
      try {
        resolved = new URL(location, current).toString();
      } catch {
        throw new Error('Liên kết chuyển hướng không hợp lệ.');
      }
      const next = parseAllowedHttpsUrl(resolved);
      if (!next) {
        throw new Error('Liên kết chuyển hướng sang tên miền không được phép.');
      }
      current = next;
      continue;
    }

    return { response, finalUrl: current };
  }

  throw new Error('Không thể truy cập liên kết.');
}

async function fetchImageAsDataUrl(
  imageUrl: string,
  fallbackName: string
): Promise<{ dataUrl: string; mimeType: string; name: string } | null> {
  try {
    const { response } = await safeFetch(imageUrl, 'image/jpeg,image/png,image/webp,image/gif,*/*;q=0.8');
    if (!response.ok) return null;
    const buf = await readBoundedBytes(response, MAX_FETCH_IMAGE_BYTES);
    if (buf.byteLength === 0) return null;
    const sniffedMime = detectImageMimeFromBytes(buf);
    if (!sniffedMime || !ALLOWED_IMAGE_MIME.has(sniffedMime)) return null;
    return {
      dataUrl: `data:${sniffedMime};base64,${buf.toString('base64')}`,
      mimeType: sniffedMime,
      name: fallbackName,
    };
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

function extractMetaContent(html: string, keys: string[]): string | null {
  const metas = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metas) {
    const attrMatch = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i);
    if (!attrMatch) continue;
    const key = attrMatch[1].toLowerCase();
    if (!keys.includes(key)) continue;
    const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    if (contentMatch?.[1]) {
      return decodeHtmlEntities(contentMatch[1]).trim();
    }
  }
  return null;
}

function extractYouTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  let candidate = '';
  if (host === 'youtu.be') {
    candidate = url.pathname.split('/').filter(Boolean)[0] || '';
  } else {
    const v = url.searchParams.get('v');
    if (v) {
      candidate = v;
    } else {
      const m = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      if (m) candidate = m[1];
    }
  }
  return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

function extractTikTokIdFromUrl(url: URL): string | null {
  const m = url.pathname.match(/\/(?:video|photo)\/(\d{8,25})(?:\/|$)/);
  if (m) return m[1];
  const e = url.pathname.match(/\/embed\/v2\/(\d{8,25})(?:\/|$)/);
  if (e) return e[1];
  return null;
}

function sanitizeText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, maxLen) : undefined;
}

function parseImageBlock(img: ChatImageInput): { type: 'image'; mime_type: string; data: string } | null {
  let mimeType = typeof img.mimeType === 'string' ? img.mimeType.trim().toLowerCase() : '';
  let rawData = typeof img.data === 'string' ? img.data.trim() : '';

  if (!rawData && typeof img.dataUrl === 'string') {
    const match = img.dataUrl.match(/^data:([^;]+);base64,(.+)$/i);
    if (match) {
      mimeType = mimeType || match[1].toLowerCase();
      rawData = match[2].trim();
    }
  } else if (rawData.startsWith('data:')) {
    const match = rawData.match(/^data:([^;]+);base64,(.+)$/i);
    if (match) {
      mimeType = mimeType || match[1].toLowerCase();
      rawData = match[2].trim();
    }
  }

  if (!ALLOWED_IMAGE_MIME.has(mimeType)) return null;
  if (!rawData || rawData.length > MAX_BASE64_LENGTH) return null;
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(rawData)) return null;

  return {
    type: 'image',
    mime_type: mimeType,
    data: rawData.replace(/\s+/g, ''),
  };
}

type BotCategory = 'otp' | 'moderation' | 'welcome' | 'notification';

interface SystemBotRecord {
  id: string;
  name: string;
  category: BotCategory;
  description: string;
  enabled: boolean;
  alwaysOn24x7: boolean;
  scheduleLabel: string;
  otpTtlMinutes: number;
  resendCooldownSec: number;
  maxAttempts: number;
  totalProcessed: number;
  lastRunAt: string;
}

type OtpPurpose = 'register' | 'login' | 'reset';

interface OtpDispatchLogRecord {
  id: string;
  botId: string;
  botName: string;
  recipientEmail: string;
  purpose: OtpPurpose;
  maskedCode: string;
  deliveryChannel: 'bot_inbox' | 'email';
  status: 'sent' | 'verified' | 'expired' | 'failed';
  createdAt: string;
}

interface OtpEntry {
  digest: Buffer;
  expiresAt: number;
  cooldownUntil: number;
  attemptsLeft: number;
  logId: string;
}

type AuthSource = 'otp_email' | 'google' | 'facebook' | 'admin';

interface InventoryItemRecord {
  id: string;
  itemId: string;
  name: string;
  desc: string;
  qty: number;
  acquiredAt: string;
}

interface RegisteredAccount {
  uid: string;
  displayName: string;
  email: string;
  passwordSalt?: string;
  passwordHash?: string;
  staffRole: 'none' | 'moderator' | 'admin' | 'super_admin' | 'owner';
  tier: 'user' | 'vip' | 'creator' | 'vip_creator';
  creatorLevel?: 'none' | 'new' | 'official' | 'featured';
  gems: number;
  coins: number;
  level?: number;
  xp?: number;
  claimedLevelRewards?: number[];
  isBanned?: boolean;
  avatarUrl?: string;
  bio?: string;
  badges?: string[];
  vipExpiresAt?: string;
  inviteCode?: string;
  invitedByCode?: string;
  invitedByUid?: string;
  invitedCount?: number;
  inviteRewardsEarned?: { gems: number; coins: number };
  checkin?: { streak: number; lastDate: string };
  claimedMissions?: Record<string, string>;
  claimedEvents?: string[];
  unlockedChars?: string[];
  inventory?: InventoryItemRecord[];
  xpBoostCharges?: number;
  authSource?: AuthSource;
  joinedAt: string;
  updatedAt?: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const USERS_DATA_FILE = path.join(DATA_DIR, 'users.json');
const VIP_ORDERS_DATA_FILE = path.join(DATA_DIR, 'vip-orders.json');
const GIFT_CODES_DATA_FILE = path.join(DATA_DIR, 'gift-codes.json');
const EVENTS_DATA_FILE = path.join(DATA_DIR, 'events.json');
const SYNC_STATE_DATA_FILE = path.join(DATA_DIR, 'sync-state.json');
const OTP_STATE_DATA_FILE = path.join(DATA_DIR, 'otp-state.json');

interface SyncedCharacterRecord {
  id: string;
  authorUid: string;
  updatedAt: string;
  data: Record<string, unknown>;
}

interface SyncedMessageRecord {
  id: string;
  opId: string;
  threadType: 'dm' | 'group';
  threadId: string;
  threadName: string;
  sender: string;
  text: string;
  time: string;
  createdAt: string;
}

const syncedCharacters = new Map<string, SyncedCharacterRecord>();
const syncedUserMessages = new Map<string, SyncedMessageRecord[]>();
const processedSyncOps = new Map<string, { result: unknown; createdAt: number }>();

function loadPersistedSyncState() {
  try {
    if (!fs.existsSync(SYNC_STATE_DATA_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(SYNC_STATE_DATA_FILE, 'utf8'));
    if (Array.isArray(raw?.characters)) {
      for (const ch of raw.characters) {
        if (ch && typeof ch.id === 'string') {
          syncedCharacters.set(ch.id, ch as SyncedCharacterRecord);
        }
      }
    }
    if (raw?.messages && typeof raw.messages === 'object') {
      for (const [uidKey, list] of Object.entries(raw.messages)) {
        if (Array.isArray(list)) {
          syncedUserMessages.set(uidKey, list as SyncedMessageRecord[]);
        }
      }
    }
    if (Array.isArray(raw?.ops)) {
      for (const entry of raw.ops) {
        if (entry && typeof entry.key === 'string') {
          processedSyncOps.set(entry.key, { result: entry.result, createdAt: Number(entry.createdAt) || Date.now() });
        }
      }
    }
  } catch (err) {
    console.warn('Could not load sync state:', err instanceof Error ? err.message : err);
  }
}

function persistSyncState() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (processedSyncOps.size > 1500) {
      const sorted = Array.from(processedSyncOps.entries()).sort((a, b) => a[1].createdAt - b[1].createdAt);
      for (let i = 0; i < sorted.length - 1000; i++) {
        processedSyncOps.delete(sorted[i][0]);
      }
    }
    const messagesObj: Record<string, SyncedMessageRecord[]> = {};
    for (const [k, v] of syncedUserMessages.entries()) messagesObj[k] = v;
    const opsArr = Array.from(processedSyncOps.entries()).map(([key, val]) => ({
      key,
      result: val.result,
      createdAt: val.createdAt,
    }));
    const payload = {
      characters: Array.from(syncedCharacters.values()),
      messages: messagesObj,
      ops: opsArr,
    };
    const tmpFile = `${SYNC_STATE_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmpFile, SYNC_STATE_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist sync state:', err instanceof Error ? err.message : err);
  }
}

function hasConflictTimestamp(serverUpdatedAt?: string, baseUpdatedAt?: string): boolean {
  if (!serverUpdatedAt || !baseUpdatedAt) return false;
  const srvMs = Date.parse(serverUpdatedAt);
  const baseMs = Date.parse(baseUpdatedAt);
  if (!Number.isFinite(srvMs) || !Number.isFinite(baseMs)) return false;
  return srvMs > baseMs;
}

interface VipPlanConfig {
  id: 'vip-7d' | 'vip-30d' | 'creator-pro';
  name: string;
  desc: string;
  priceVnd: number;
  bonusGems: number;
  durationDays: number;
  grantTier: 'vip' | 'vip_creator';
  badge: string;
}

const VIP_PLANS: VipPlanConfig[] = [
  {
    id: 'vip-7d',
    name: 'Gói VIP 7 Ngày',
    desc: 'Mở khóa nhân vật VIP trong 7 ngày, tặng kèm 120 Kim cương và ưu tiên mô-đun chat tiêu chuẩn.',
    priceVnd: 29000,
    bonusGems: 120,
    durationDays: 7,
    grantTier: 'vip',
    badge: 'VIP Tiên phong',
  },
  {
    id: 'vip-30d',
    name: 'Gói VIP 30 Ngày',
    desc: 'Trải nghiệm VIP đầy đủ 30 ngày, tặng kèm 360 Kim cương cùng huy hiệu nổi bật trên hồ sơ.',
    priceVnd: 79000,
    bonusGems: 360,
    durationDays: 30,
    grantTier: 'vip',
    badge: 'VIP Thành viên',
  },
  {
    id: 'creator-pro',
    name: 'Gói Creator Pro',
    desc: 'Nâng hạng VIP · Creator trong 30 ngày, tặng kèm 500 Kim cương và gắn huy hiệu Creator Pro.',
    priceVnd: 149000,
    bonusGems: 500,
    durationDays: 30,
    grantTier: 'vip_creator',
    badge: 'Creator Pro',
  },
];

interface VipOrderRecord {
  id: string;
  planId: VipPlanConfig['id'];
  planName: string;
  amountVnd: number;
  bonusGems: number;
  durationDays: number;
  grantTier: VipPlanConfig['grantTier'];
  badge: string;
  buyerUid: string;
  buyerEmail: string;
  buyerName: string;
  transferMemo: string;
  buyerNote?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

const vipOrders: VipOrderRecord[] = [];

function getVietQrConfig() {
  const rawBin = String(process.env.VIETQR_BANK_BIN || '').trim();
  const rawAccNo = String(process.env.VIETQR_ACCOUNT_NO || '').trim();
  const rawAccName = String(process.env.VIETQR_ACCOUNT_NAME || '').trim();
  const validBin = /^(?:\d{6}|[A-Za-z]{2,10})$/.test(rawBin);
  const validAccNo = /^\d{6,20}$/.test(rawAccNo);
  const validAccName = !rawAccName || /^[A-Za-zÀ-ỹ\s]{2,80}$/.test(rawAccName);
  const configured = validBin && validAccNo && validAccName;
  return {
    configured,
    bankBin: configured ? rawBin.toUpperCase() : '',
    accountNo: configured ? rawAccNo : '',
    accountName: configured ? rawAccName : '',
  };
}

function buildVietQrImageUrl(amountVnd: number, transferMemo: string): string {
  const cfg = getVietQrConfig();
  if (!cfg.configured) return '';
  const qs = new URLSearchParams({
    amount: String(Math.max(0, Math.floor(amountVnd))),
    addInfo: transferMemo,
  });
  if (cfg.accountName) qs.set('accountName', cfg.accountName);
  return `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankBin)}-${encodeURIComponent(cfg.accountNo)}-compact2.png?${qs.toString()}`;
}

function loadPersistedVipOrders() {
  try {
    if (!fs.existsSync(VIP_ORDERS_DATA_FILE)) return;
    const raw = fs.readFileSync(VIP_ORDERS_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    vipOrders.length = 0;
    for (const item of parsed) {
      if (item && typeof item === 'object' && typeof item.id === 'string' && typeof item.buyerEmail === 'string') {
        vipOrders.push(item as VipOrderRecord);
      }
    }
  } catch (err) {
    console.warn('Could not load persisted VIP orders:', err instanceof Error ? err.message : err);
  }
}

function persistVipOrders() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = `${VIP_ORDERS_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(vipOrders, null, 2), 'utf8');
    fs.renameSync(tmpFile, VIP_ORDERS_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist VIP orders:', err instanceof Error ? err.message : err);
  }
}

const systemBots: SystemBotRecord[] = [
  {
    id: 'bot-otp-247',
    name: 'Bot OTP Xác thực 24/24',
    category: 'otp',
    description: 'Tự động sinh mã OTP 6 chữ số bảo mật và phát liên tục 24/24 ngay khi người dùng nhập email.',
    enabled: true,
    alwaysOn24x7: true,
    scheduleLabel: 'Trực tuyến 24/24 · Không gián đoạn',
    otpTtlMinutes: 5,
    resendCooldownSec: 15,
    maxAttempts: 5,
    totalProcessed: 128,
    lastRunAt: new Date().toISOString(),
  },
  {
    id: 'bot-mod-guard',
    name: 'Bot Chống Spam & Kiểm duyệt 24/24',
    category: 'moderation',
    description: 'Giới hạn tần suất yêu cầu OTP, chặn đăng ký hàng loạt và phát hiện nội dung bất thường.',
    enabled: true,
    alwaysOn24x7: true,
    scheduleLabel: 'Quét liên tục 24/24',
    otpTtlMinutes: 5,
    resendCooldownSec: 30,
    maxAttempts: 5,
    totalProcessed: 46,
    lastRunAt: new Date().toISOString(),
  },
  {
    id: 'bot-welcome-247',
    name: 'Bot Chào mừng Thành viên mới',
    category: 'welcome',
    description: 'Tự động ghi nhận tài khoản xác thực OTP thành công và cấp quà khởi đầu.',
    enabled: true,
    alwaysOn24x7: true,
    scheduleLabel: 'Kích hoạt ngay sau khi xác thực OTP',
    otpTtlMinutes: 5,
    resendCooldownSec: 30,
    maxAttempts: 5,
    totalProcessed: 34,
    lastRunAt: new Date().toISOString(),
  },
  {
    id: 'bot-notify-247',
    name: 'Bot Nhắc Sự kiện & Hệ thống',
    category: 'notification',
    description: 'Tự động đồng bộ lịch trực sự kiện và nhắc nhở hệ thống định kỳ.',
    enabled: true,
    alwaysOn24x7: true,
    scheduleLabel: 'Định kỳ mỗi 6 giờ (24/24)',
    otpTtlMinutes: 5,
    resendCooldownSec: 30,
    maxAttempts: 5,
    totalProcessed: 19,
    lastRunAt: new Date().toISOString(),
  },
];

const otpStore = new Map<string, OtpEntry>();
const otpDispatchLogs: OtpDispatchLogRecord[] = [];
const serverAccounts = new Map<string, RegisteredAccount>();
const revokedTokens = new Map<string, number>();
const xpAwardQuota = new Map<string, { minuteStart: number; minuteXp: number; dayKey: string; dayXp: number }>();
const botSystemStartedAt = Date.now();

const MAX_XP_PER_AWARD = 100;
const MAX_XP_PER_MINUTE = 200;
const MAX_DAILY_XP = 2500;
const MAX_ADMIN_CURRENCY = 10_000_000;

function clampCurrency(val: unknown, fallback = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_ADMIN_CURRENCY, Math.max(0, Math.floor(n)));
}

function createDefaultAccount(params: {
  uid: string;
  email: string;
  displayName?: string;
  staffRole?: RegisteredAccount['staffRole'];
  tier?: RegisteredAccount['tier'];
  creatorLevel?: RegisteredAccount['creatorLevel'];
  gems?: number;
  coins?: number;
  level?: number;
  xp?: number;
  claimedLevelRewards?: number[];
  isBanned?: boolean;
  avatarUrl?: string;
  bio?: string;
  passwordSalt?: string;
  passwordHash?: string;
  authSource?: AuthSource;
  joinedAt?: string;
  nowIso?: string;
}): RegisteredAccount {
  const isOwner = params.email.toLowerCase() === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
  const nowIso = params.nowIso || new Date().toISOString();
  const level = params.level ?? (isOwner ? 28 : 1);
  const xp = params.xp ?? (isOwner ? getTotalXpForLevel(28) : 0);
  const tier = params.tier ?? (isOwner ? 'vip_creator' : 'user');
  const creatorLevel =
    params.creatorLevel ??
    (isOwner ? 'featured' : tier === 'creator' || tier === 'vip_creator' ? 'new' : 'none');

  return {
    uid: params.uid,
    displayName: params.displayName || params.email.split('@')[0] || 'Thành viên Sublime',
    email: params.email,
    ...(params.passwordSalt && params.passwordHash
      ? { passwordSalt: params.passwordSalt, passwordHash: params.passwordHash }
      : {}),
    staffRole: params.staffRole ?? (isOwner ? 'owner' : 'none'),
    tier,
    creatorLevel,
    gems: params.gems ?? (isOwner ? 1250 : 50),
    coins: params.coins ?? (isOwner ? 3400 : 200),
    level,
    xp,
    claimedLevelRewards: params.claimedLevelRewards || [],
    isBanned: Boolean(params.isBanned),
    avatarUrl: params.avatarUrl || '',
    bio: params.bio || '',
    checkin: { streak: 0, lastDate: '' },
    claimedMissions: {},
    claimedEvents: [],
    unlockedChars: [],
    inventory: [],
    xpBoostCharges: 0,
    authSource: params.authSource || 'otp_email',
    joinedAt: params.joinedAt || nowIso.slice(0, 10),
    updatedAt: nowIso,
  };
}

function loadPersistedAccounts() {
  try {
    if (!fs.existsSync(USERS_DATA_FILE)) return;
    const raw = fs.readFileSync(USERS_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const item of parsed) {
      if (item && typeof item === 'object' && typeof item.uid === 'string' && typeof item.email === 'string') {
        const cleanEmail = item.email.trim().toLowerCase();
        if (!cleanEmail) continue;
        serverAccounts.set(cleanEmail, item as RegisteredAccount);
      }
    }
  } catch (err) {
    console.warn('Could not load persisted server users:', err instanceof Error ? err.message : err);
  }
}

function persistServerAccounts() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = `${USERS_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(Array.from(serverAccounts.values()), null, 2), 'utf8');
    fs.renameSync(tmpFile, USERS_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist server users:', err instanceof Error ? err.message : err);
  }
}

function findServerAccountByUid(uid: string): RegisteredAccount | null {
  for (const acc of serverAccounts.values()) {
    if (acc.uid === uid) return acc;
  }
  return null;
}

const INVITE_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_REFERRER_REWARD = { gems: 30, coins: 150, xp: 40 };
const INVITE_REFEREE_REWARD = { gems: 20, coins: 100, xp: 30 };
const MAX_INVITE_REWARDS_PER_USER = 50;

function generateInviteCodeCandidate(): string {
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += INVITE_CODE_CHARS[crypto.randomInt(0, INVITE_CODE_CHARS.length)];
  }
  return `SUB-${suffix}`;
}

function findServerAccountByInviteCode(code: string): RegisteredAccount | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  for (const acc of serverAccounts.values()) {
    if (typeof acc.inviteCode === 'string' && acc.inviteCode.trim().toUpperCase() === normalized) {
      return acc;
    }
  }
  return null;
}

function ensureAccountInviteCode(acc: RegisteredAccount): { code: string; changed: boolean } {
  if (typeof acc.inviteCode === 'string' && /^[A-Z0-9-]{4,24}$/.test(acc.inviteCode.trim().toUpperCase())) {
    const clean = acc.inviteCode.trim().toUpperCase();
    const changed = acc.inviteCode !== clean;
    acc.inviteCode = clean;
    return { code: clean, changed };
  }
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = generateInviteCodeCandidate();
    if (!findServerAccountByInviteCode(candidate)) {
      acc.inviteCode = candidate;
      return { code: candidate, changed: true };
    }
  }
  const fallback = `SUB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  acc.inviteCode = fallback;
  return { code: fallback, changed: true };
}

function toPublicServerUser(acc: RegisteredAccount) {
  const reconciled = reconcileLevelAndXp(acc.level, acc.xp);
  const claimedLevelRewards = normalizeClaimedLevels(acc.claimedLevelRewards, reconciled.level);
  const ensuredInvite = ensureAccountInviteCode(acc);
  return {
    uid: acc.uid,
    displayName: acc.displayName,
    email: acc.email,
    staffRole: acc.staffRole,
    tier: acc.tier,
    creatorLevel: acc.creatorLevel || (acc.tier === 'creator' || acc.tier === 'vip_creator' ? 'new' : 'none'),
    gems: acc.gems,
    coins: acc.coins,
    level: reconciled.level,
    xp: reconciled.xp,
    claimedLevelRewards,
    isBanned: Boolean(acc.isBanned),
    avatarUrl: acc.avatarUrl || '',
    bio: acc.bio || '',
    ...(Array.isArray(acc.badges) && acc.badges.length > 0 ? { badges: acc.badges } : {}),
    ...(acc.vipExpiresAt ? { vipExpiresAt: acc.vipExpiresAt } : {}),
    inviteCode: ensuredInvite.code,
    ...(acc.invitedByCode ? { invitedByCode: acc.invitedByCode } : {}),
    invitedCount: Number(acc.invitedCount) || 0,
    inviteRewardsEarned: {
      gems: Number(acc.inviteRewardsEarned?.gems) || 0,
      coins: Number(acc.inviteRewardsEarned?.coins) || 0,
    },
    checkin: acc.checkin || { streak: 0, lastDate: '' },
    claimedMissions: acc.claimedMissions || {},
    claimedEvents: Array.isArray(acc.claimedEvents) ? acc.claimedEvents : [],
    unlockedChars: Array.isArray(acc.unlockedChars) ? acc.unlockedChars : [],
    inventory: Array.isArray(acc.inventory) ? acc.inventory : [],
    xpBoostCharges: Number(acc.xpBoostCharges) || 0,
    authSource: acc.authSource || 'otp_email',
    joinedAt: acc.joinedAt,
    updatedAt: acc.updatedAt || acc.joinedAt,
  };
}

interface ServerGiftCodeRecord {
  id: string;
  code: string;
  rewardType: 'gems' | 'coins';
  amount: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  usedBy: string[];
}

interface ServerEventRecord {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
  bannerUrl: string;
  rewardText: string;
  rewardGems: number;
  rewardCoins: number;
  rewardXp: number;
  badge?: string;
  metricType: 'html_chars' | 'likes' | 'chats';
  targetCount: number;
  endsAt: string;
  actionNav: string;
}

const DEFAULT_GIFT_CODES: ServerGiftCodeRecord[] = [
  { id: 'gc-1', code: 'SUBLIMEWELCOME', rewardType: 'gems', amount: 50, maxUses: 1000, usedCount: 342, active: true, usedBy: [] },
  { id: 'gc-2', code: 'SUBLIMEVIP12', rewardType: 'gems', amount: 80, maxUses: 500, usedCount: 112, active: true, usedBy: [] },
  { id: 'gc-3', code: 'SUBLIME2026', rewardType: 'gems', amount: 100, maxUses: 500, usedCount: 48, active: true, usedBy: [] },
  { id: 'gc-4', code: 'CHAOXU2026', rewardType: 'coins', amount: 200, maxUses: 2000, usedCount: 840, active: true, usedBy: [] },
];

const DEFAULT_EVENTS: ServerEventRecord[] = [
  {
    id: 'ev-1',
    title: 'Lễ hội Sáng tạo Nhân vật HTML Mùa Đông',
    subtitle: 'Tạo 1 thẻ nhân vật HTML an toàn để nhận thưởng sự kiện & huy hiệu giới hạn',
    detail: 'Tạo một nhân vật có giao diện thẻ HTML an toàn tại mục Tạo nhân vật → Thẻ HTML Sandbox. Ban tổ chức chấm điểm dựa trên bố cục sạch đẹp trên di động, màu sắc hài hòa và độ sáng tạo trong hội thoại.',
    bannerUrl: './assets/images/hero_event_banner_1797736505888.jpg',
    rewardText: '+120 Kim cương · +250 Xu · Huy hiệu Mùa Đông',
    rewardGems: 120,
    rewardCoins: 250,
    rewardXp: 80,
    badge: 'Sáng tạo Mùa Đông',
    metricType: 'html_chars',
    targetCount: 1,
    endsAt: '2026-12-31',
    actionNav: 'create',
  },
  {
    id: 'ev-2',
    title: 'Tuần lễ Đề xuất Cộng đồng',
    subtitle: 'Thích hoặc đề cử nhân vật bạn yêu thích để nhận thưởng cộng đồng',
    detail: 'Mở trang Chi tiết bất kỳ nhân vật công khai nào và nhấn nút Thích hoặc Đề cử. Đạt đủ mốc để nhận thưởng Xu, Kim cương và XP Lộ trình 1–100.',
    bannerUrl: './assets/images/couple_banner_1797736507526.jpg',
    rewardText: '+40 Kim cương · +180 Xu',
    rewardGems: 40,
    rewardCoins: 180,
    rewardXp: 50,
    badge: 'Người Đề Cử',
    metricType: 'likes',
    targetCount: 2,
    endsAt: '2026-12-28',
    actionNav: 'explore',
  },
  {
    id: 'ev-3',
    title: 'Thử thách Trò chuyện Tri kỷ',
    subtitle: 'Gửi tin nhắn với nhân vật AI để mở khóa danh hiệu Tri kỷ & thưởng lớn',
    detail: 'Trò chuyện cùng các nhân vật AI bất kỳ. Khi tổng số tin nhắn bạn đã gửi đạt 5 tin, bạn có thể nhận ngay gói thưởng sự kiện trực tiếp trên Trang chủ.',
    bannerUrl: './assets/images/char_elena_1797736506220.jpg',
    rewardText: '+60 Kim cương · +200 Xu · +60 XP',
    rewardGems: 60,
    rewardCoins: 200,
    rewardXp: 60,
    badge: 'Tri kỷ Sublime',
    metricType: 'chats',
    targetCount: 5,
    endsAt: '2027-01-10',
    actionNav: 'explore',
  },
];

const SERVER_CHECKIN_REWARDS = [
  { day: 1, coins: 40, gems: 0, xp: 15, label: '40 Xu' },
  { day: 2, coins: 60, gems: 0, xp: 20, label: '60 Xu' },
  { day: 3, coins: 40, gems: 10, xp: 25, label: '10 KC' },
  { day: 4, coins: 100, gems: 0, xp: 30, label: '100 Xu' },
  { day: 5, coins: 60, gems: 15, xp: 35, label: '15 KC' },
  { day: 6, coins: 150, gems: 0, xp: 40, label: '150 Xu' },
  { day: 7, coins: 200, gems: 40, xp: 80, label: '40 KC + 200 Xu' },
];

const SERVER_MISSIONS: Record<string, { id: string; title: string; cycle: 'daily' | 'weekly' | 'one_time'; rewardType: 'coins' | 'gems'; rewardAmount: number; xp: number }> = {
  'ms-d1': { id: 'ms-d1', title: 'Trò chuyện 5 tin nhắn', cycle: 'daily', rewardType: 'coins', rewardAmount: 50, xp: 45 },
  'ms-d2': { id: 'ms-d2', title: 'Thích 3 nhân vật', cycle: 'daily', rewardType: 'gems', rewardAmount: 15, xp: 40 },
  'ms-w1': { id: 'ms-w1', title: 'Tạo 1 nhân vật mới', cycle: 'weekly', rewardType: 'gems', rewardAmount: 40, xp: 80 },
  'ms-o1': { id: 'ms-o1', title: 'Đổi 1 mã quà tặng', cycle: 'one_time', rewardType: 'coins', rewardAmount: 120, xp: 60 },
};

const SERVER_SHOP_ITEMS: Record<string, { id: string; category: 'exchange' | 'item'; name: string; desc: string; priceCurrency: 'coins' | 'gems'; price: number; grantCurrency?: 'coins' | 'gems'; grantAmount?: number; badge?: string }> = {
  'ex-c2g-1': { id: 'ex-c2g-1', category: 'exchange', name: 'Đổi 500 Xu → 25 Kim cương', desc: 'Quy đổi nhanh Xu kiếm được từ nhiệm vụ sang Kim cương.', priceCurrency: 'coins', price: 500, grantCurrency: 'gems', grantAmount: 25 },
  'ex-c2g-2': { id: 'ex-c2g-2', category: 'exchange', name: 'Đổi 1.000 Xu → 55 Kim cương', desc: 'Gói quy đổi ưu đãi thêm 5 Kim cương khi đổi số lượng lớn.', priceCurrency: 'coins', price: 1000, grantCurrency: 'gems', grantAmount: 55 },
  'ex-g2c-1': { id: 'ex-g2c-1', category: 'exchange', name: 'Đổi 20 Kim cương → 300 Xu', desc: 'Bổ sung nhanh Xu để mua quà tặng trong phòng chat AI.', priceCurrency: 'gems', price: 20, grantCurrency: 'coins', grantAmount: 300 },
  'ex-g2c-2': { id: 'ex-g2c-2', category: 'exchange', name: 'Đổi 50 Kim cương → 800 Xu', desc: 'Gói đổi Kim cương sang Xu tiết kiệm hơn.', priceCurrency: 'gems', price: 50, grantCurrency: 'coins', grantAmount: 800 },
  'it-gift-box': { id: 'it-gift-box', category: 'item', name: 'Hộp quà Bí ẩn', desc: 'Mở trong Túi đồ để nhận ngẫu nhiên Xu, Kim cương và +20 XP.', priceCurrency: 'coins', price: 100 },
  'it-coffee': { id: 'it-coffee', category: 'item', name: 'Cà phê ấm', desc: 'Quà tặng thân thiện — dùng trong Túi đồ để tặng nhân vật (+20 thiện cảm).', priceCurrency: 'coins', price: 50 },
  'it-rose': { id: 'it-rose', category: 'item', name: 'Hoa hồng pha lê', desc: 'Món quà sang trọng — dùng trong Túi đồ để tặng nhân vật (+35 thiện cảm).', priceCurrency: 'coins', price: 80 },
  'it-xp-boost': { id: 'it-xp-boost', category: 'item', name: 'Vé tăng tốc XP ×2', desc: 'Dùng trong Túi đồ để kích hoạt 10 lượt nhận XP nhân đôi ×2.', priceCurrency: 'gems', price: 60 },
  'it-frame-blue': { id: 'it-frame-blue', category: 'item', name: 'Khung hồ sơ Xanh dương', desc: 'Phụ kiện trang trí tối giản cho hồ sơ cá nhân Sublime.', priceCurrency: 'gems', price: 120, badge: 'Khung Xanh dương' },
  'it-badge-art': { id: 'it-badge-art', category: 'item', name: 'Huy hiệu Sáng tạo', desc: 'Gắn thêm huy hiệu Sáng tạo vào bộ sưu tập cá nhân của bạn.', priceCurrency: 'coins', price: 200, badge: 'Nhà Sáng tạo' },
};

const SERVER_GIFTS: Record<string, { id: string; name: string; cost: number; currency: 'coins' | 'gems'; aff: number }> = {
  tea: { id: 'tea', name: 'Trà hoa nhài ấm', cost: 20, currency: 'coins', aff: 12 },
  flower: { id: 'flower', name: 'Bó hoa xanh', cost: 60, currency: 'coins', aff: 25 },
  star: { id: 'star', name: 'Ngôi sao thủy tinh', cost: 15, currency: 'gems', aff: 50 },
};

const serverGiftCodes: ServerGiftCodeRecord[] = DEFAULT_GIFT_CODES.map((g) => ({ ...g, usedBy: [...g.usedBy] }));
const serverEvents: ServerEventRecord[] = DEFAULT_EVENTS.map((e) => ({ ...e }));

function loadPersistedGiftCodes() {
  try {
    if (!fs.existsSync(GIFT_CODES_DATA_FILE)) return;
    const raw = fs.readFileSync(GIFT_CODES_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    serverGiftCodes.length = 0;
    for (const item of parsed) {
      if (item && typeof item.code === 'string') serverGiftCodes.push(item as ServerGiftCodeRecord);
    }
  } catch (err) {
    console.warn('Could not load gift codes:', err instanceof Error ? err.message : err);
  }
}

function persistGiftCodes() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${GIFT_CODES_DATA_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(serverGiftCodes, null, 2), 'utf8');
    fs.renameSync(tmp, GIFT_CODES_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist gift codes:', err instanceof Error ? err.message : err);
  }
}

function loadPersistedEvents() {
  try {
    if (!fs.existsSync(EVENTS_DATA_FILE)) return;
    const raw = fs.readFileSync(EVENTS_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    serverEvents.length = 0;
    for (const item of parsed) {
      if (item && typeof item.id === 'string' && typeof item.title === 'string') {
        serverEvents.push(item as ServerEventRecord);
      }
    }
  } catch (err) {
    console.warn('Could not load events:', err instanceof Error ? err.message : err);
  }
}

function persistEvents() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${EVENTS_DATA_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(serverEvents, null, 2), 'utf8');
    fs.renameSync(tmp, EVENTS_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist events:', err instanceof Error ? err.message : err);
  }
}

function applyAccountXp(account: RegisteredAccount, baseXp: number): { addedXp: number; leveledUp: boolean; previousLevel: number; newLevel: number } {
  const safeBase = Math.max(1, Math.min(200, Math.floor(Number(baseXp) || 0)));
  let add = safeBase;
  if ((account.xpBoostCharges || 0) > 0) {
    add = Math.min(400, safeBase * 2);
    account.xpBoostCharges = Math.max(0, (account.xpBoostCharges || 0) - 1);
  }
  const current = reconcileLevelAndXp(account.level, account.xp);
  const nextXp = clampXp(current.xp + add);
  const nextLevel = getLevelFromXp(nextXp);
  account.xp = nextXp;
  account.level = Math.max(current.level, nextLevel);
  return {
    addedXp: add,
    leveledUp: account.level > current.level,
    previousLevel: current.level,
    newLevel: account.level,
  };
}

function getVnDateKey(nowMs = Date.now()): string {
  const vn = new Date(nowMs + 7 * 3600_000);
  return vn.toISOString().slice(0, 10);
}

function getVnWeekKey(nowMs = Date.now()): string {
  const vn = new Date(nowMs + 7 * 3600_000);
  const startOfYear = new Date(Date.UTC(vn.getUTCFullYear(), 0, 1));
  const diffDays = Math.floor((vn.getTime() - startOfYear.getTime()) / 86_400_000);
  const week = Math.floor(diffDays / 7) + 1;
  return `${vn.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function loadPersistedOtpState() {
  try {
    if (!fs.existsSync(OTP_STATE_DATA_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(OTP_STATE_DATA_FILE, 'utf8'));
    const now = Date.now();
    if (Array.isArray(raw?.entries)) {
      for (const item of raw.entries) {
        if (
          item &&
          typeof item.key === 'string' &&
          typeof item.digestHex === 'string' &&
          /^[0-9a-f]{64}$/i.test(item.digestHex) &&
          typeof item.expiresAt === 'number' &&
          item.expiresAt > now
        ) {
          otpStore.set(item.key, {
            digest: Buffer.from(item.digestHex, 'hex'),
            expiresAt: item.expiresAt,
            cooldownUntil: Number(item.cooldownUntil) || 0,
            attemptsLeft: Math.max(0, Number(item.attemptsLeft) || 0),
            logId: typeof item.logId === 'string' ? item.logId : '',
          });
        }
      }
    }
    if (Array.isArray(raw?.logs)) {
      otpDispatchLogs.length = 0;
      for (const lg of raw.logs.slice(0, 60)) {
        if (lg && typeof lg.id === 'string' && typeof lg.recipientEmail === 'string') {
          otpDispatchLogs.push(lg as OtpDispatchLogRecord);
        }
      }
    }
  } catch (err) {
    console.warn('Could not load OTP state:', err instanceof Error ? err.message : err);
  }
}

function persistOtpState() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const now = Date.now();
    const entries: Array<{
      key: string;
      digestHex: string;
      expiresAt: number;
      cooldownUntil: number;
      attemptsLeft: number;
      logId: string;
    }> = [];
    for (const [key, val] of otpStore.entries()) {
      if (val.expiresAt > now) {
        entries.push({
          key,
          digestHex: val.digest.toString('hex'),
          expiresAt: val.expiresAt,
          cooldownUntil: val.cooldownUntil,
          attemptsLeft: val.attemptsLeft,
          logId: val.logId,
        });
      }
    }
    const payload = {
      entries,
      logs: otpDispatchLogs.slice(0, 60),
    };
    const tmpFile = `${OTP_STATE_DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmpFile, OTP_STATE_DATA_FILE);
  } catch (err) {
    console.warn('Could not persist OTP state:', err instanceof Error ? err.message : err);
  }
}

loadPersistedAccounts();
loadPersistedVipOrders();
loadPersistedGiftCodes();
loadPersistedEvents();
loadPersistedSyncState();
loadPersistedOtpState();

// 24/24 Bot Worker Loop: heartbeat & expired OTP/token/quota cleanup (uninterrupted)
const botWorkerTimer = setInterval(() => {
  const now = Date.now();
  const nowSec = Math.floor(now / 1000);
  const nowIso = new Date(now).toISOString();
  const todayKey = nowIso.slice(0, 10);
  for (const bot of systemBots) {
    if (bot.enabled && bot.alwaysOn24x7) {
      bot.lastRunAt = nowIso;
    }
  }
  let otpChanged = false;
  for (const [key, entry] of otpStore.entries()) {
    if (now > entry.expiresAt) {
      otpStore.delete(key);
      otpChanged = true;
      const logRow = otpDispatchLogs.find((l) => l.id === entry.logId);
      if (logRow && logRow.status === 'sent') {
        logRow.status = 'expired';
      }
    }
  }
  if (otpChanged) persistOtpState();
  for (const [jti, expSec] of revokedTokens.entries()) {
    if (expSec <= nowSec) {
      revokedTokens.delete(jti);
    }
  }
  for (const [emailKey, quota] of xpAwardQuota.entries()) {
    if (quota.dayKey !== todayKey) {
      xpAwardQuota.delete(emailKey);
    }
  }
}, 30_000);
botWorkerTimer.unref?.();

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

function hashOtpDigest(email: string, purpose: OtpPurpose, otp: string): Buffer {
  return crypto.createHmac('sha256', SERVER_HMAC_KEY).update(`${email}:${purpose}:${otp}`).digest();
}

function signDeviceOtpProof(uid: string, email: string): string {
  const body = {
    scope: 'otp_device_trust',
    uid,
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + 30 * 24 * 3600,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SERVER_HMAC_KEY).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyDeviceOtpProof(token: unknown, uid: string, email: string): boolean {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SERVER_HMAC_KEY).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      scope?: string;
      uid?: string;
      email?: string;
      exp?: number;
    };
    if (parsed.scope !== 'otp_device_trust') return false;
    if (parsed.uid !== uid) return false;
    if ((parsed.email || '').toLowerCase() !== email.trim().toLowerCase()) return false;
    if (typeof parsed.exp !== 'number' || Date.now() / 1000 >= parsed.exp) return false;
    return true;
  } catch {
    return false;
  }
}

function hashPasswordScrypt(password: string, salt?: string): { salt: string; hash: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash: derived };
}

function verifyPasswordScrypt(password: string, salt: string, expectedHex: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function signSessionToken(payload: { uid: string; email: string; staffRole: string }): string {
  const body = {
    ...payload,
    jti: crypto.randomBytes(12).toString('hex'),
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SERVER_HMAC_KEY).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(
  token: string
): { uid: string; email: string; staffRole: string; jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SERVER_HMAC_KEY).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: string;
      email?: string;
      staffRole?: string;
      jti?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.email || !parsed.jti || typeof parsed.exp !== 'number') return null;
    if (Date.now() / 1000 >= parsed.exp) return null;
    if (revokedTokens.has(parsed.jti)) return null;
    return {
      uid: parsed.uid,
      email: parsed.email,
      staffRole: parsed.staffRole || 'none',
      jti: parsed.jti,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

let cachedGoogleCerts: { certs: Record<string, string>; expiresAt: number } = { certs: {}, expiresAt: 0 };

async function getGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string>> {
  if (!forceRefresh && Date.now() < cachedGoogleCerts.expiresAt && Object.keys(cachedGoogleCerts.certs).length > 0) {
    return cachedGoogleCerts.certs;
  }
  const resp = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com', {
    signal: AbortSignal.timeout(5000),
  });
  if (!resp.ok) throw new Error('Không tải được chứng chỉ xác thực Firebase.');
  const cc = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Math.max(60_000, Number(maxAgeMatch[1]) * 1000) : 3600_000;
  const certs = (await resp.json()) as Record<string, string>;
  cachedGoogleCerts = { certs, expiresAt: Date.now() + maxAgeMs };
  return certs;
}

async function verifyFirebaseIdToken(
  token: string
): Promise<{ uid: string; email: string; emailVerified: boolean; signInProvider: string } | null> {
  const projectId = firebasePublicConfig.projectId;
  if (!projectId) return null;
  const segments = token.split('.');
  if (segments.length !== 3) return null;
  try {
    const header = JSON.parse(Buffer.from(segments[0], 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
      firebase?: { sign_in_provider?: string };
    };
    const nowSec = Date.now() / 1000;
    if (header.alg !== 'RS256' || !header.kid) return null;
    if (payload.aud !== projectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (!payload.sub || typeof payload.exp !== 'number' || nowSec >= payload.exp) return null;
    if (typeof payload.iat === 'number' && payload.iat > nowSec + 300) return null;

    let certs = await getGoogleSecureTokenCerts(false);
    let pem = certs[header.kid];
    if (!pem) {
      certs = await getGoogleSecureTokenCerts(true);
      pem = certs[header.kid];
    }
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${segments[0]}.${segments[1]}`);
    verifier.end();
    const ok = verifier.verify(pem, Buffer.from(segments[2], 'base64url'));
    if (!ok) return null;

    const signInProvider =
      payload.firebase && typeof payload.firebase.sign_in_provider === 'string'
        ? payload.firebase.sign_in_provider.toLowerCase()
        : '';

    return {
      uid: payload.sub,
      email: (payload.email || '').trim().toLowerCase(),
      emailVerified: payload.email_verified === true,
      signInProvider,
    };
  } catch {
    return null;
  }
}

type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: String(Math.trunc(val)) };
    return { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(fv: FirestoreValue | undefined): unknown {
  if (!fv || typeof fv !== 'object') return undefined;
  if ('stringValue' in fv) return fv.stringValue;
  if ('timestampValue' in fv) return fv.timestampValue;
  if ('booleanValue' in fv) return fv.booleanValue;
  if ('integerValue' in fv) return Number(fv.integerValue);
  if ('doubleValue' in fv) return Number(fv.doubleValue);
  if ('nullValue' in fv) return null;
  if ('arrayValue' in fv) {
    return Array.isArray(fv.arrayValue?.values) ? fv.arrayValue.values.map((v) => fromFirestoreValue(v)) : [];
  }
  if ('mapValue' in fv) {
    return fromFirestoreFields(fv.mapValue?.fields);
  }
  return undefined;
}

function fromFirestoreFields(fields?: Record<string, FirestoreValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

function getFirestoreBaseUrl(): { projectId: string; databaseId: string; docPrefix: string; baseUrl: string } | null {
  const projectId = firebasePublicConfig.projectId;
  if (!projectId) return null;
  const databaseId = firebasePublicConfig.firestoreDatabaseId || '(default)';
  const docPrefix = `projects/${projectId}/databases/${databaseId}/documents`;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents`;
  return { projectId, databaseId, docPrefix, baseUrl };
}

async function firestoreGetDoc(docPath: string, idToken: string): Promise<Record<string, unknown> | null> {
  const cfg = getFirestoreBaseUrl();
  if (!cfg || !idToken) return null;
  try {
    const cleanPath = docPath.split('/').map(encodeURIComponent).join('/');
    const resp = await fetch(`${cfg.baseUrl}/${cleanPath}`, {
      headers: { Authorization: `Bearer ${idToken}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) return null;
    const raw = (await resp.json()) as { fields?: Record<string, FirestoreValue> };
    return fromFirestoreFields(raw.fields);
  } catch {
    return null;
  }
}

async function firestoreCommitWrite(
  docPath: string,
  plainFields: Record<string, unknown>,
  idToken: string,
  opts: { updateMask?: string[]; touchCreatedAt?: boolean; touchUpdatedAt?: boolean; exists?: boolean } = {}
): Promise<boolean> {
  const cfg = getFirestoreBaseUrl();
  if (!cfg || !idToken) return false;
  try {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(plainFields)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    const updateTransforms: Array<{ fieldPath: string; setToServerValue: 'REQUEST_TIME' }> = [];
    if (opts.touchCreatedAt) updateTransforms.push({ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' });
    if (opts.touchUpdatedAt) updateTransforms.push({ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' });

    const write: Record<string, unknown> = {
      update: {
        name: `${cfg.docPrefix}/${docPath}`,
        fields,
      },
      ...(opts.updateMask && opts.updateMask.length > 0 ? { updateMask: { fieldPaths: opts.updateMask } } : {}),
      ...(updateTransforms.length > 0 ? { updateTransforms } : {}),
      ...(typeof opts.exists === 'boolean' ? { currentDocument: { exists: opts.exists } } : {}),
    };
    const resp = await fetch(`${cfg.baseUrl}:commit`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ writes: [write] }),
      signal: AbortSignal.timeout(6000),
    });
    if (!resp.ok) {
      const errBody = await resp.text().catch(() => '');
      console.warn(`[Firestore commit ${docPath}] HTTP ${resp.status}:`, errBody.slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`[Firestore commit ${docPath}] error:`, err instanceof Error ? err.message : err);
    return false;
  }
}

async function firestoreDeleteDoc(docPath: string, idToken: string): Promise<boolean> {
  const cfg = getFirestoreBaseUrl();
  if (!cfg || !idToken) return false;
  try {
    const cleanPath = docPath.split('/').map(encodeURIComponent).join('/');
    const resp = await fetch(`${cfg.baseUrl}/${cleanPath}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
      signal: AbortSignal.timeout(5000),
    });
    return resp.ok || resp.status === 404;
  } catch {
    return false;
  }
}

async function firestoreListUserProfiles(idToken: string): Promise<Array<Record<string, unknown>>> {
  const cfg = getFirestoreBaseUrl();
  if (!cfg || !idToken) return [];
  try {
    const resp = await fetch(`${cfg.baseUrl}:runQuery`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'userProfiles' }],
          limit: 200,
        },
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!resp.ok) return [];
    const rows = (await resp.json()) as Array<{ document?: { fields?: Record<string, FirestoreValue> } }>;
    const list: Array<Record<string, unknown>> = [];
    for (const row of rows) {
      if (row.document?.fields) {
        list.push(fromFirestoreFields(row.document.fields));
      }
    }
    return list;
  } catch {
    return [];
  }
}

function safeFirestoreAvatarUrl(url: string | undefined): string {
  const raw = typeof url === 'string' ? url.trim() : '';
  if (!raw || raw.startsWith('data:') || raw.length > 500) return '';
  return raw;
}

async function syncAccountFromFirestore(
  uid: string,
  email: string,
  idToken: string,
  hints: { displayName?: string; avatarUrl?: string } = {}
): Promise<RegisteredAccount | null> {
  const cleanEmail = email.trim().toLowerCase();
  const isOwner = cleanEmail === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
  const [fsProfile, fsAdmin, fsPrivate] = await Promise.all([
    firestoreGetDoc(`userProfiles/${uid}`, idToken),
    firestoreGetDoc(`admins/${uid}`, idToken),
    firestoreGetDoc(`users/${uid}/private/info`, idToken),
  ]);

  let local = serverAccounts.get(cleanEmail) || findServerAccountByUid(uid);
  const nowIso = new Date().toISOString();

  if (fsProfile) {
    const remoteRole =
      typeof fsAdmin?.role === 'string' && ['moderator', 'admin', 'super_admin', 'owner'].includes(fsAdmin.role)
        ? (fsAdmin.role as RegisteredAccount['staffRole'])
        : typeof fsProfile.staffRole === 'string' && ['none', 'moderator', 'admin', 'super_admin', 'owner'].includes(fsProfile.staffRole)
          ? (fsProfile.staffRole as RegisteredAccount['staffRole'])
          : 'none';
    const effectiveRole: RegisteredAccount['staffRole'] = isOwner ? 'owner' : remoteRole;
    const remoteTier =
      typeof fsProfile.tier === 'string' && ['user', 'vip', 'creator', 'vip_creator'].includes(fsProfile.tier)
        ? (fsProfile.tier as RegisteredAccount['tier'])
        : isOwner
          ? 'vip_creator'
          : 'user';
    const remoteCreatorLv =
      typeof fsProfile.creatorLevel === 'string' && ['none', 'new', 'official', 'featured'].includes(fsProfile.creatorLevel)
        ? (fsProfile.creatorLevel as RegisteredAccount['creatorLevel'])
        : isOwner
          ? 'featured'
          : 'none';

    const localUpdatedMs = local?.updatedAt ? Date.parse(local.updatedAt) : 0;
    const fsUpdatedMs = typeof fsProfile.updatedAt === 'string' ? Date.parse(fsProfile.updatedAt) : 0;
    const preferLocalEconomy = Boolean(
      local && Number.isFinite(localUpdatedMs) && localUpdatedMs > (Number.isFinite(fsUpdatedMs) ? fsUpdatedMs : 0) + 2000
    );

    const merged = createDefaultAccount({
      uid,
      email: (typeof fsPrivate?.email === 'string' && fsPrivate.email) || local?.email || cleanEmail,
      displayName:
        (typeof fsProfile.displayName === 'string' && fsProfile.displayName) ||
        local?.displayName ||
        hints.displayName ||
        cleanEmail.split('@')[0],
      avatarUrl:
        typeof fsProfile.avatarUrl === 'string' && fsProfile.avatarUrl
          ? fsProfile.avatarUrl
          : local?.avatarUrl || safeFirestoreAvatarUrl(hints.avatarUrl),
      bio: typeof fsProfile.bio === 'string' ? fsProfile.bio : local?.bio || '',
      staffRole: effectiveRole,
      tier: effectiveRole === 'owner' ? 'vip_creator' : remoteTier,
      creatorLevel: effectiveRole === 'owner' ? 'featured' : remoteCreatorLv,
      gems: preferLocalEconomy
        ? local!.gems
        : typeof fsProfile.gems === 'number' && Number.isFinite(fsProfile.gems)
          ? Math.max(0, Math.floor(fsProfile.gems))
          : local?.gems ?? 50,
      coins: preferLocalEconomy
        ? local!.coins
        : typeof fsProfile.coins === 'number' && Number.isFinite(fsProfile.coins)
          ? Math.max(0, Math.floor(fsProfile.coins))
          : local?.coins ?? 200,
      level: preferLocalEconomy
        ? local!.level
        : typeof fsProfile.level === 'number' && Number.isFinite(fsProfile.level)
          ? clampLevel(fsProfile.level)
          : local?.level ?? 1,
      xp: preferLocalEconomy
        ? local!.xp
        : typeof fsProfile.xp === 'number' && Number.isFinite(fsProfile.xp)
          ? clampXp(fsProfile.xp)
          : local?.xp ?? 0,
      claimedLevelRewards: preferLocalEconomy
        ? local!.claimedLevelRewards
        : Array.isArray(fsProfile.claimedLevelRewards)
          ? normalizeClaimedLevels(fsProfile.claimedLevelRewards)
          : local?.claimedLevelRewards || [],
      isBanned: typeof fsProfile.isBanned === 'boolean' ? fsProfile.isBanned : Boolean(local?.isBanned),
      passwordSalt: local?.passwordSalt,
      passwordHash: local?.passwordHash,
      authSource: 'google',
      joinedAt:
        typeof fsProfile.createdAt === 'string'
          ? fsProfile.createdAt.slice(0, 10)
          : local?.joinedAt || nowIso.slice(0, 10),
      nowIso: preferLocalEconomy
        ? local!.updatedAt
        : typeof fsProfile.updatedAt === 'string'
          ? fsProfile.updatedAt
          : nowIso,
    });
    if (preferLocalEconomy && Array.isArray(local?.badges)) {
      merged.badges = local!.badges;
    } else if (Array.isArray(fsProfile.badges)) {
      merged.badges = fsProfile.badges.filter((b): b is string => typeof b === 'string').slice(0, 30);
    } else if (local?.badges) {
      merged.badges = local.badges;
    }
    if (typeof fsProfile.vipExpiresAt === 'string' && fsProfile.vipExpiresAt) merged.vipExpiresAt = fsProfile.vipExpiresAt;
    else if (local?.vipExpiresAt) merged.vipExpiresAt = local.vipExpiresAt;
    if (typeof fsProfile.inviteCode === 'string' && fsProfile.inviteCode) merged.inviteCode = fsProfile.inviteCode;
    else if (local?.inviteCode) merged.inviteCode = local.inviteCode;
    if (typeof fsProfile.invitedByCode === 'string' && fsProfile.invitedByCode) merged.invitedByCode = fsProfile.invitedByCode;
    else if (local?.invitedByCode) merged.invitedByCode = local.invitedByCode;
    if (typeof fsProfile.invitedCount === 'number') merged.invitedCount = Math.max(0, Math.floor(fsProfile.invitedCount));
    else if (local?.invitedCount) merged.invitedCount = local.invitedCount;
    if (local?.checkin) merged.checkin = local.checkin;
    if (local?.claimedMissions) merged.claimedMissions = local.claimedMissions;
    if (local?.claimedEvents) merged.claimedEvents = local.claimedEvents;
    if (local?.unlockedChars) merged.unlockedChars = local.unlockedChars;
    if (local?.inventory) merged.inventory = local.inventory;
    if (typeof local?.xpBoostCharges === 'number') merged.xpBoostCharges = local.xpBoostCharges;
    if (local?.inviteRewardsEarned) merged.inviteRewardsEarned = local.inviteRewardsEarned;
    if (local?.invitedByUid) merged.invitedByUid = local.invitedByUid;

    serverAccounts.set(cleanEmail, merged);
    persistServerAccounts();
    return merged;
  }

  // No Firestore profile doc yet — create baseline profile in Firestore using caller's idToken
  if (!local) {
    local = createDefaultAccount({
      uid,
      email: cleanEmail,
      displayName: sanitizeText(hints.displayName, 80) || cleanEmail.split('@')[0] || 'Thành viên Sublime',
      avatarUrl: safeFirestoreAvatarUrl(hints.avatarUrl),
      bio: '',
      authSource: 'google',
      nowIso,
    });
  } else {
    local.uid = uid;
    if (fsAdmin && typeof fsAdmin.role === 'string' && ['moderator', 'admin', 'super_admin', 'owner'].includes(fsAdmin.role)) {
      local.staffRole = fsAdmin.role as RegisteredAccount['staffRole'];
    }
    if (isOwner) {
      local.staffRole = 'owner';
      local.tier = 'vip_creator';
      local.creatorLevel = 'featured';
    }
  }
  ensureAccountInviteCode(local);
  serverAccounts.set(cleanEmail, local);
  persistServerAccounts();

  const starterProfileFields: Record<string, unknown> = {
    uid,
    displayName: (local.displayName || cleanEmail.split('@')[0] || 'User').slice(0, 80),
    bio: (local.bio || '').slice(0, 500),
    avatarUrl: safeFirestoreAvatarUrl(local.avatarUrl),
    bannerUrl: '',
    staffRole: isOwner ? 'owner' : 'none',
    tier: isOwner ? local.tier : 'user',
    creatorLevel: isOwner ? (local.creatorLevel || 'featured') : 'none',
    gems: isOwner ? local.gems : 50,
    coins: isOwner ? local.coins : 200,
    level: isOwner ? (local.level || 28) : 1,
    xp: isOwner ? (local.xp || getTotalXpForLevel(28)) : 0,
    inviteCode: local.inviteCode,
    isBanned: false,
    isPublic: true,
  };
  await firestoreCommitWrite(`userProfiles/${uid}`, starterProfileFields, idToken, {
    exists: false,
    touchCreatedAt: true,
    touchUpdatedAt: true,
  });
  await firestoreCommitWrite(
    `users/${uid}/private/info`,
    {
      uid,
      email: cleanEmail.slice(0, 200),
      ageVerified18: true,
      onboardingCompleted: true,
    },
    idToken,
    { touchUpdatedAt: true }
  );
  return local;
}

async function checkFirestoreAdminRole(uid: string, idToken: string): Promise<string | null> {
  const docData = await firestoreGetDoc(`admins/${uid}`, idToken);
  if (docData && typeof docData.role === 'string') return docData.role;
  const profData = await firestoreGetDoc(`userProfiles/${uid}`, idToken);
  if (profData && typeof profData.staffRole === 'string' && profData.staffRole !== 'none') {
    return profData.staffRole;
  }
  return null;
}

const SERVER_STAFF_RANK: Record<RegisteredAccount['staffRole'], number> = {
  none: 0,
  moderator: 1,
  admin: 2,
  super_admin: 3,
  owner: 4,
};

interface AdminCallerInfo {
  uid: string;
  email: string;
  staffRole: RegisteredAccount['staffRole'];
  idToken?: string;
}

interface AdminAuthedRequest extends express.Request {
  adminCaller?: AdminCallerInfo;
}

async function requireAdminCaller(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' });
  }

  const localSession = verifySessionToken(token);
  if (localSession) {
    const acc = serverAccounts.get(localSession.email.toLowerCase());
    if (acc && acc.isBanned) {
      return res.status(403).json({ error: 'Tài khoản hiện đang bị khóa (403).' });
    }
    const effectiveRole = acc ? acc.staffRole : (localSession.staffRole as RegisteredAccount['staffRole']);
    if (['admin', 'super_admin', 'owner'].includes(effectiveRole)) {
      (req as AdminAuthedRequest).adminCaller = {
        uid: acc?.uid || localSession.uid,
        email: acc?.email || localSession.email,
        staffRole: effectiveRole,
      };
      return next();
    }
  }

  const fbClaims = await verifyFirebaseIdToken(token);
  if (fbClaims && fbClaims.emailVerified) {
    if (fbClaims.email === BOOTSTRAP_OWNER_EMAIL.toLowerCase()) {
      (req as AdminAuthedRequest).adminCaller = {
        uid: fbClaims.uid,
        email: fbClaims.email,
        staffRole: 'owner',
        idToken: token,
      };
      return next();
    }
    const remoteRole = await checkFirestoreAdminRole(fbClaims.uid, token);
    if (remoteRole && ['admin', 'super_admin', 'owner'].includes(remoteRole)) {
      (req as AdminAuthedRequest).adminCaller = {
        uid: fbClaims.uid,
        email: fbClaims.email,
        staffRole: remoteRole as RegisteredAccount['staffRole'],
        idToken: token,
      };
      return next();
    }
    const syncedAcc = serverAccounts.get(fbClaims.email);
    if (syncedAcc && ['admin', 'super_admin', 'owner'].includes(syncedAcc.staffRole)) {
      (req as AdminAuthedRequest).adminCaller = {
        uid: fbClaims.uid,
        email: fbClaims.email,
        staffRole: syncedAcc.staffRole,
        idToken: token,
      };
      return next();
    }
  }

  return res.status(403).json({ error: 'Bạn không có quyền quản trị hệ thống (403).' });
}

// --- SCOPED INTERNAL API KEYS (BOT SYSTEM & CHAT MODULE) ---
type ApiKeyScope = 'bot' | 'chat';

interface ScopedApiKeyRecord {
  id: string;
  name: string;
  scope: ApiKeyScope;
  keyHash: Buffer;
  prefix: string;
  lastFour: string;
  enabled: boolean;
  usageCount: number;
  createdAt: string;
  lastUsedAt: string | null;
}

const MAX_SCOPED_API_KEYS = 50;
const scopedApiKeys = new Map<string, ScopedApiKeyRecord>();

function hashScopedApiKey(rawKey: string): Buffer {
  return crypto.createHmac('sha256', SERVER_HMAC_KEY).update(`sublime-apikey:${rawKey}`).digest();
}

function toPublicApiKey(record: ScopedApiKeyRecord) {
  return {
    id: record.id,
    name: record.name,
    scope: record.scope,
    prefix: record.prefix,
    lastFour: record.lastFour,
    enabled: record.enabled,
    usageCount: record.usageCount,
    createdAt: record.createdAt,
    lastUsedAt: record.lastUsedAt,
  };
}

function extractScopedApiKey(req: express.Request): string | null {
  const headerKey = req.headers['x-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer sblm_')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function verifyScopedApiKey(
  rawKey: string,
  requiredScope: ApiKeyScope
): { ok: true; record: ScopedApiKeyRecord } | { ok: false; status: number; error: string } {
  if (!rawKey.startsWith('sblm_bot_') && !rawKey.startsWith('sblm_chat_')) {
    return { ok: false, status: 401, error: 'Định dạng khóa API không hợp lệ.' };
  }
  const candidateHash = hashScopedApiKey(rawKey);
  let matched: ScopedApiKeyRecord | null = null;
  for (const record of scopedApiKeys.values()) {
    if (
      record.keyHash.length === candidateHash.length &&
      crypto.timingSafeEqual(record.keyHash, candidateHash)
    ) {
      matched = record;
    }
  }
  if (!matched) {
    return { ok: false, status: 401, error: 'Khóa API không tồn tại hoặc không hợp lệ.' };
  }
  if (!matched.enabled) {
    return { ok: false, status: 401, error: 'Khóa API đã bị tạm khóa hoặc thu hồi.' };
  }
  if (matched.scope !== requiredScope) {
    return {
      ok: false,
      status: 403,
      error: `Khóa này thuộc phạm vi "${matched.scope}", không có quyền truy cập mô-đun "${requiredScope}".`,
    };
  }
  matched.usageCount += 1;
  matched.lastUsedAt = new Date().toISOString();
  return { ok: true, record: matched };
}

function requireScopedApiKey(requiredScope: ApiKeyScope) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const rawKey = extractScopedApiKey(req);
    if (!rawKey) {
      return res.status(401).json({
        error: `Thiếu khóa API. Gửi qua header "x-api-key" hoặc "Authorization: Bearer sblm_${requiredScope}_...".`,
      });
    }
    const check = verifyScopedApiKey(rawKey, requiredScope);
    if (!check.ok) {
      return res.status(check.status).json({ error: check.error });
    }
    return next();
  };
}

function enforceOptionalChatApiKey(req: express.Request, res: express.Response): boolean {
  const rawKey = extractScopedApiKey(req);
  if (!rawKey) return true;
  const check = verifyScopedApiKey(rawKey, 'chat');
  if (!check.ok) {
    res.status(check.status).json({ error: check.error });
    return false;
  }
  return true;
}

// --- ADMIN-MANAGED CHAT MODULES (NO PLAINTEXT KEYS EXPOSED) ---
type ChatModuleModel = 'gemini-helium' | 'gemini-4-neon';
type ChatModuleSpeedTier = 'instant' | 'fast' | 'balanced' | 'deep';
type ChatResponseSpeedMode = 'auto' | 'ultra' | 'fast' | 'max5s';

interface ChatModuleRecord {
  id: string;
  name: string;
  code: string;
  description: string;
  model: ChatModuleModel;
  speedTier: ChatModuleSpeedTier;
  speedLabel: string;
  gemsCost: number;
  goldCost: number;
  freeForVip: boolean;
  enabled: boolean;
  isDefault: boolean;
  apiKeySource: 'server_env' | 'internal_scoped';
  apiKeyPrefix: string;
  apiKeyLastFour: string;
  scopedKeyId: string | null;
  usageCount: number;
  updatedAt: string;
}

const MAX_CHAT_MODULES = 30;
const MIN_MODULE_GEMS = 2;
const MAX_MODULE_GEMS = 100;
const CHAT_MODULE_CODE_RE = /^[A-Z0-9_-]{2,40}$/;

const chatModules = new Map<string, ChatModuleRecord>([
  [
    'mod-ai-spark',
    {
      id: 'mod-ai-spark',
      name: '✨ Spark',
      code: 'AI_SPARK',
      description: 'Phản hồi siêu tốc 0.1–1.2s, tự nhiên, hỗ trợ nhìn ảnh hằng ngày.',
      model: 'gemini-helium',
      speedTier: 'instant',
      speedLabel: '0.1–1.2s',
      gemsCost: 2,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: true,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-velvet',
    {
      id: 'mod-ai-velvet',
      name: '💤 Velvet',
      code: 'AI_VELVET',
      description: 'Giọng điệu dịu dàng, lắng nghe sâu và chữa lành nhanh 0.2–1.5s.',
      model: 'gemini-helium',
      speedTier: 'instant',
      speedLabel: '0.2–1.5s',
      gemsCost: 5,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-astral',
    {
      id: 'mod-ai-astral',
      name: '⭐ Astral',
      code: 'AI_ASTRAL',
      description: 'Nhịp thoại gọn gàng, duyên dáng và giữ nét tính cách rõ nét.',
      model: 'gemini-helium',
      speedTier: 'instant',
      speedLabel: '0.3–1.8s',
      gemsCost: 8,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-glow',
    {
      id: 'mod-ai-glow',
      name: '🌟 Glow',
      code: 'AI_GLOW',
      description: 'Ấm áp, giàu cảm xúc và nhập vai liền mạch cho câu chuyện dài.',
      model: 'gemini-helium',
      speedTier: 'fast',
      speedLabel: '0.5–2.4s',
      gemsCost: 12,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-mirage',
    {
      id: 'mod-ai-mirage',
      name: '💫 Mirage',
      code: 'AI_MIRAGE',
      description: 'Mơ mộng, lãng mạn kỳ ảo với lời thoại mềm mại cuốn hút.',
      model: 'gemini-helium',
      speedTier: 'fast',
      speedLabel: '0.8–2.8s',
      gemsCost: 20,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-pulse',
    {
      id: 'mod-ai-pulse',
      name: '💦 Pulse',
      code: 'AI_PULSE',
      description: 'Rung động nồng nhiệt, gần gũi tinh tế và đầy cảm xúc sâu lắng.',
      model: 'gemini-4-neon',
      speedTier: 'balanced',
      speedLabel: '1.0–3.5s',
      gemsCost: 30,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-volt',
    {
      id: 'mod-ai-volt',
      name: '⚡ Volt',
      code: 'AI_VOLT',
      description: 'Phản ứng sắc bén, đối đáp thông minh và chiều sâu tâm lý trưởng thành.',
      model: 'gemini-4-neon',
      speedTier: 'balanced',
      speedLabel: '1.2–3.8s',
      gemsCost: 40,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-nova',
    {
      id: 'mod-ai-nova',
      name: '💥 Nova',
      code: 'AI_NOVA',
      description: 'Cao trào kịch tính, nhịp nhanh bùng nổ và tạo tình huống bất ngờ.',
      model: 'gemini-4-neon',
      speedTier: 'balanced',
      speedLabel: '1.5–4.2s',
      gemsCost: 55,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-midnight',
    {
      id: 'mod-ai-midnight',
      name: '🌙 Midnight',
      code: 'AI_MIDNIGHT',
      description: 'Văn phong đêm muộn sâu lắng, bí ẩn ma mị và cảm xúc đa tầng.',
      model: 'gemini-4-neon',
      speedTier: 'deep',
      speedLabel: '1.8–4.8s',
      gemsCost: 75,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    'mod-ai-sovereign',
    {
      id: 'mod-ai-sovereign',
      name: '👑 Sovereign',
      code: 'AI_SOVEREIGN',
      description: 'Đỉnh cao nhập vai điện ảnh, trí nhớ tinh tế và hóa thân trọn vẹn.',
      model: 'gemini-4-neon',
      speedTier: 'deep',
      speedLabel: '2.0–5.0s',
      gemsCost: 100,
      goldCost: 0,
      freeForVip: false,
      enabled: true,
      isDefault: false,
      apiKeySource: 'server_env',
      apiKeyPrefix: 'ENV',
      apiKeyLastFour: 'MINI',
      scopedKeyId: null,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    },
  ],
]);

function normalizeChatModuleCode(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

function clampModuleCost(val: unknown, max: number, min = 0): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n < min) return min;
  return Math.min(max, n);
}

function getThinkingLevelForModel(model: string, speedTier: ChatModuleSpeedTier): 'minimal' | 'low' {
  if (model === 'gemini-3.5-flash-lite') return 'minimal';
  if (model === 'gemini-helium') {
    return speedTier === 'instant' || speedTier === 'fast' ? 'minimal' : 'low';
  }
  // Cap reasoning at 'low' on gemini-4-neon / gemini-4-hydrogen to stay within 0.1s–5s response target
  return 'low';
}

function resolveEffectiveChatSpeed(
  requestedSpeed: unknown,
  moduleTier: ChatModuleSpeedTier,
  moduleModel: ChatModuleModel
): { speedTier: ChatModuleSpeedTier; model: ChatModuleModel; historyLimit: number } {
  if (requestedSpeed === 'ultra') {
    return { speedTier: 'instant', model: 'gemini-helium', historyLimit: 10 };
  }
  if (requestedSpeed === 'fast') {
    return { speedTier: 'fast', model: moduleModel, historyLimit: 14 };
  }
  if (requestedSpeed === 'max5s') {
    return { speedTier: moduleTier === 'instant' ? 'balanced' : moduleTier, model: moduleModel, historyLimit: 18 };
  }
  return {
    speedTier: moduleTier,
    model: moduleModel,
    historyLimit: moduleTier === 'instant' ? 12 : moduleTier === 'fast' ? 15 : 18,
  };
}

function toPublicChatModule(record: ChatModuleRecord) {
  const hasKey =
    record.apiKeySource === 'server_env'
      ? Boolean(process.env.GEMINI_API_KEY)
      : Boolean(record.scopedKeyId && scopedApiKeys.has(record.scopedKeyId));
  return {
    id: record.id,
    name: record.name,
    code: record.code,
    description: record.description,
    model: record.model,
    speedTier: record.speedTier,
    speedLabel: record.speedLabel,
    gemsCost: record.gemsCost,
    goldCost: record.goldCost,
    freeForVip: record.freeForVip,
    enabled: record.enabled,
    isDefault: record.isDefault,
    apiKeySource: record.apiKeySource,
    apiKeyPrefix: record.apiKeyPrefix,
    apiKeyLastFour: record.apiKeyLastFour,
    hasApiKey: hasKey,
    usageCount: record.usageCount,
    updatedAt: record.updatedAt,
  };
}

function findChatModule(moduleId?: unknown, moduleCode?: unknown): ChatModuleRecord | null {
  const idStr = typeof moduleId === 'string' ? moduleId.trim() : '';
  if (idStr && chatModules.has(idStr)) {
    return chatModules.get(idStr) || null;
  }
  const codeStr = typeof moduleCode === 'string' ? normalizeChatModuleCode(moduleCode) : '';
  if (codeStr) {
    for (const mod of chatModules.values()) {
      if (mod.code === codeStr) return mod;
    }
  }
  for (const mod of chatModules.values()) {
    if (mod.isDefault && mod.enabled) return mod;
  }
  for (const mod of chatModules.values()) {
    if (mod.enabled) return mod;
  }
  return null;
}

const GEMINI_FREE_FALLBACK_ORDER = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
const modelCooldownUntil = new Map<string, number>();

function extractAiErrorDetails(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: unknown; statusCode?: unknown; message?: unknown; error?: { code?: unknown; message?: unknown } } | null;
  const msg =
    typeof anyErr?.message === 'string'
      ? anyErr.message
      : typeof anyErr?.error?.message === 'string'
        ? anyErr.error.message
        : 'Lỗi kết nối Gemini API.';
  let status = Number(anyErr?.status ?? anyErr?.statusCode ?? anyErr?.error?.code ?? 0);
  if (!Number.isFinite(status) || status <= 0) {
    const m = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
    status = m ? Number(m[1]) : 0;
  }
  return { status, message: msg };
}

function isAiRateLimitError(status: number, message: string): boolean {
  if (status === 429) return true;
  const low = message.toLowerCase();
  return low.includes('rate limit') || low.includes('resource_exhausted') || low.includes('quota');
}

function isAiOverloadError(status: number, message: string): boolean {
  if (status === 503 || status === 502 || status === 504) return true;
  const low = message.toLowerCase();
  return low.includes('high demand') || low.includes('unavailable') || low.includes('temporarily');
}

function parseRetryDurationMs(message: string): number {
  const m = message.match(/retry\s+in\s+(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?/i);
  if (!m) return 10 * 60_000;
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const sec = Number(m[3] || 0);
  const totalMs = (h * 3600 + min * 60 + sec) * 1000;
  if (!Number.isFinite(totalMs) || totalMs <= 0) return 10 * 60_000;
  // Cap per-process cooldown to 20 minutes so recovery happens cleanly if quota/tier changes
  return Math.min(20 * 60_000, Math.max(15_000, totalMs));
}

function getModelFallbackChain(primary: string): string[] {
  const list =
    primary === 'gemini-4-neon'
      ? ['gemini-4-neon', ...GEMINI_FREE_FALLBACK_ORDER]
      : primary === 'gemini-3.5-flash-lite'
        ? ['gemini-3.5-flash-lite', 'gemini-helium', 'gemini-4-hydrogen']
        : primary === 'gemini-4-hydrogen'
          ? ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-helium']
          : [...GEMINI_FREE_FALLBACK_ORDER];
  return Array.from(new Set(list));
}

async function createInteractionWithFallback<T = { output_text?: string }>(
  primaryModel: string,
  buildParams: (model: string) => Parameters<typeof ai.interactions.create>[0],
  options?: { timeoutMs?: number }
): Promise<{ interaction: T; usedModel: string }> {
  const chain = getModelFallbackChain(primaryModel);
  const now = Date.now();
  const activeCandidates = chain.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  // If every model is in cooldown, probe only the fallback models once in case transient limits cleared
  const toTry = activeCandidates.length > 0 ? activeCandidates : [chain[chain.length - 1]];
  const timeoutMs = options?.timeoutMs && options.timeoutMs > 0 ? options.timeoutMs : 0;

  let lastError: unknown = null;
  for (const model of toTry) {
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const requestPromise = ai.interactions.create(buildParams(model)) as Promise<T>;
      const interaction =
        timeoutMs > 0
          ? await Promise.race([
              requestPromise,
              new Promise<never>((_, reject) => {
                timer = setTimeout(() => {
                  const timeoutErr = new Error('Máy chủ AI phản hồi quá 5 giây.') as Error & { status?: number };
                  timeoutErr.status = 504;
                  reject(timeoutErr);
                }, timeoutMs);
              }),
            ])
          : await requestPromise;
      if (timer) clearTimeout(timer);
      modelCooldownUntil.delete(model);
      return { interaction, usedModel: model };
    } catch (err) {
      if (timer) clearTimeout(timer);
      lastError = err;
      const { status, message } = extractAiErrorDetails(err);
      if (isAiRateLimitError(status, message)) {
        modelCooldownUntil.set(model, Date.now() + parseRetryDurationMs(message));
        continue;
      }
      if (isAiOverloadError(status, message)) {
        modelCooldownUntil.set(model, Date.now() + 45_000);
        continue;
      }
      // Paid-only / invalid model for current key -> try free fallback
      if (status === 400 || status === 403 || status === 404) {
        if (model !== toTry[toTry.length - 1]) continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function classifyAiHttpError(
  err: unknown,
  fallbackMsg: string
): { httpStatus: number; userMessage: string; isUpstreamLimit: boolean } {
  const { status, message } = extractAiErrorDetails(err);
  if (isAiRateLimitError(status, message)) {
    const retryMatch = message.match(/retry\s+in\s+([0-9hms.\s]+)/i);
    const retryHint = retryMatch?.[1]?.trim();
    return {
      httpStatus: 429,
      userMessage: retryHint
        ? `Hệ thống AI tạm thời chạm giới hạn lượt miễn phí trên máy chủ (thử lại sau ${retryHint} hoặc chọn mô-đun khác).`
        : 'Hệ thống AI tạm thời chạm giới hạn lượt miễn phí trên máy chủ. Vui lòng thử lại sau ít phút.',
      isUpstreamLimit: true,
    };
  }
  if (isAiOverloadError(status, message)) {
    return {
      httpStatus: 503,
      userMessage: 'Máy chủ AI đang quá tải tạm thời. Vui lòng gửi lại sau vài giây.',
      isUpstreamLimit: true,
    };
  }
  if (status === 401 || status === 403 || message.toLowerCase().includes('api_key_invalid')) {
    return {
      httpStatus: 503,
      userMessage: 'Khóa GEMINI_API_KEY trên máy chủ chưa hợp lệ hoặc cần kiểm tra lại trong Settings > Secrets.',
      isUpstreamLimit: false,
    };
  }
  return {
    httpStatus: 500,
    userMessage: isProduction ? fallbackMsg : message || fallbackMsg,
    isUpstreamLimit: false,
  };
}

function pushOtpLog(entry: OtpDispatchLogRecord) {
  otpDispatchLogs.unshift(entry);
  if (otpDispatchLogs.length > 60) {
    otpDispatchLogs.length = 60;
  }
}

const EMAIL_ADDRESS_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function extractHeaderEmail(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const angleMatch = trimmed.match(/<([^<>]+)>/);
  const candidate = (angleMatch ? angleMatch[1] : trimmed).trim();
  return EMAIL_ADDRESS_RE.test(candidate) ? candidate : '';
}

function getSmtpConfig() {
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const rawHost = process.env.SMTP_HOST?.trim() || '';
  const validUserEmail = EMAIL_ADDRESS_RE.test(user) ? user : '';
  const host = rawHost || (/@gmail\.com$/i.test(validUserEmail) ? 'smtp.gmail.com' : '');
  const port = Number(process.env.SMTP_PORT || '') || (host === 'smtp.gmail.com' ? 465 : 587);
  const secureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  const secure = secureEnv ? secureEnv === 'true' : port === 465;

  const rawFrom = process.env.SMTP_FROM?.trim() || '';
  const validExplicitFromEmail = extractHeaderEmail(rawFrom);
  const from = validExplicitFromEmail
    ? rawFrom
    : validUserEmail
      ? `Sublime OTP Bot <${validUserEmail}>`
      : '';

  const isGmailHost = host.toLowerCase() === 'smtp.gmail.com';
  const hasValidSender = Boolean(extractHeaderEmail(from));
  const hasValidGmailUser = !isGmailHost || Boolean(validUserEmail);
  const configured = Boolean(host && user && pass && hasValidSender && hasValidGmailUser);
  const configIssue =
    !host && !user && !pass
      ? 'missing_smtp'
      : (user || rawFrom) && (!hasValidSender || !hasValidGmailUser)
        ? 'invalid_smtp_sender'
        : !configured
          ? 'missing_smtp'
          : '';

  return { configured, configIssue, host, port, secure, user, pass, from };
}

function hasEmailProviderConfig(): boolean {
  return getSmtpConfig().configured || Boolean(process.env.RESEND_API_KEY?.trim());
}

function buildOtpEmailContent(otp: string, purpose: OtpPurpose, ttlMinutes: number) {
  const actionLabel =
    purpose === 'register'
      ? 'xác thực đăng ký tài khoản'
      : purpose === 'login'
        ? 'đăng nhập nhanh'
        : 'đặt lại mật khẩu';
  const subject = `[Sublime] Mã OTP ${actionLabel}: ${otp}`;
  const html = `
    <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #d5deec;border-radius:16px;background:#ffffff">
      <h2 style="color:#161f3f;margin:0 0 12px">Sublime · Bot OTP 24/24</h2>
      <p style="color:#334155;font-size:14px">Mã xác thực một lần (OTP) để ${actionLabel} của bạn là:</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#161f3f;background:#f3f4f7;padding:14px 18px;border-radius:12px;text-align:center;margin:16px 0">${otp}</div>
      <p style="color:#64748b;font-size:12px">Mã có hiệu lực trong ${ttlMinutes} phút. Không chia sẻ mã này cho bất kỳ ai.</p>
    </div>
  `;
  return { subject, html };
}

async function sendOtpEmailViaSmtp(
  toEmail: string,
  otp: string,
  purpose: OtpPurpose,
  ttlMinutes: number
): Promise<{ ok: boolean; status?: number; detail?: string }> {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      status: cfg.configIssue === 'invalid_smtp_sender' ? 422 : 503,
      detail: cfg.configIssue || 'missing_smtp',
    };
  }
  const { subject, html } = buildOtpEmailContent(otp, purpose, ttlMinutes);
  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 9000,
    });
    await transporter.sendMail({
      from: cfg.from,
      to: toEmail,
      subject,
      text: `Ma OTP Sublime cua ban la ${otp}. Hieu luc ${ttlMinutes} phut.`,
      html,
    });
    return { ok: true, status: 200 };
  } catch (err) {
    const code = typeof (err as { code?: unknown })?.code === 'string' ? (err as { code: string }).code : '';
    const msg = err instanceof Error ? err.message : 'smtp_error';
    const isAuthErr = /auth|535|534|credentials|username and password/i.test(msg) || code === 'EAUTH';
    const isSenderErr = /invalid sender|envelope|invalid address|bad sender/i.test(msg) || code === 'EENVELOPE';
    console.warn(
      `[OTP Email] SMTP dispatch failed (${isAuthErr ? 'EAUTH' : isSenderErr ? 'INVALID_SENDER' : code || 'SMTP_ERROR'})`
    );
    return {
      ok: false,
      status: isAuthErr ? 401 : isSenderErr ? 422 : 502,
      detail: isAuthErr ? 'smtp_auth' : isSenderErr ? 'invalid_smtp_sender' : 'smtp_error',
    };
  }
}

async function sendOtpEmailViaResend(
  toEmail: string,
  otp: string,
  purpose: OtpPurpose,
  ttlMinutes: number
): Promise<{ ok: boolean; status?: number; detail?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false, status: 503, detail: 'missing_key' };
  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'Sublime OTP Bot <onboarding@resend.dev>';
  const { subject, html } = buildOtpEmailContent(otp, purpose, ttlMinutes);
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [toEmail], subject, html }),
      signal: AbortSignal.timeout(7000),
    });
    if (resp.ok) return { ok: true, status: resp.status };
    let detail = '';
    try {
      const errBody = (await resp.json()) as { message?: string; name?: string };
      detail = typeof errBody?.message === 'string' ? errBody.message.slice(0, 180) : '';
    } catch {
      detail = '';
    }
    console.warn(`[OTP Email] Resend rejected request (HTTP ${resp.status})`);
    return { ok: false, status: resp.status, detail };
  } catch {
    return { ok: false, status: 502, detail: 'network_error' };
  }
}

async function dispatchOtpEmail(
  toEmail: string,
  otp: string,
  purpose: OtpPurpose,
  ttlMinutes: number
): Promise<{ ok: boolean; provider?: 'smtp' | 'resend'; status?: number; detail?: string }> {
  const smtpCfg = getSmtpConfig();
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  let lastFailure: { ok: boolean; status?: number; detail?: string } = {
    ok: false,
    status: 503,
    detail: 'missing_provider',
  };

  if (smtpCfg.configured) {
    const smtpRes = await sendOtpEmailViaSmtp(toEmail, otp, purpose, ttlMinutes);
    if (smtpRes.ok) return { ok: true, provider: 'smtp', status: 200 };
    lastFailure = smtpRes;
  } else if (smtpCfg.configIssue === 'invalid_smtp_sender') {
    lastFailure = { ok: false, status: 422, detail: 'invalid_smtp_sender' };
  }

  if (hasResend) {
    const resendRes = await sendOtpEmailViaResend(toEmail, otp, purpose, ttlMinutes);
    if (resendRes.ok) return { ok: true, provider: 'resend', status: resendRes.status };
    lastFailure = resendRes;
  }

  return lastFailure;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    if (reqOrigin && isCorsOriginAllowed(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '86400');
      if (req.method === 'OPTIONS') {
        return res.status(204).end();
      }
    }
    return next();
  });
  app.use(express.json({ limit: '12mb' }));

  const aiLimiter = createRateLimiter(30, 60_000);
  const mediaLimiter = createRateLimiter(25, 60_000);
  const authLimiter = createRateLimiter(45, 60_000);
  const apiLimiter = createRateLimiter(60, 60_000);

  app.get('/api/health', (_req, res) => {
    const otpBot = systemBots.find((b) => b.category === 'otp');
    res.json({
      ok: true,
      service: 'sublime',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      otpBotOnline: Boolean(otpBot?.enabled),
      botUptimeSec: Math.floor((Date.now() - botSystemStartedAt) / 1000),
      hasEmailProvider: hasEmailProviderConfig(),
      hasSmtpProvider: getSmtpConfig().configured,
      hasResendProvider: Boolean(process.env.RESEND_API_KEY?.trim()),
    });
  });

  app.get('/api/auth/firebase-config', (_req, res) => {
    if (!firebasePublicConfig.apiKey || !firebasePublicConfig.projectId) {
      return res.status(404).json({ error: 'Chưa cấu hình Firebase Web.' });
    }
    return res.json({
      apiKey: firebasePublicConfig.apiKey,
      authDomain: firebasePublicConfig.authDomain,
      projectId: firebasePublicConfig.projectId,
      appId: firebasePublicConfig.appId,
      firestoreDatabaseId: firebasePublicConfig.firestoreDatabaseId,
    });
  });

  // --- 24/24 OTP BOT & EMAIL/PASSWORD AUTH ROUTES ---
  app.post('/api/auth/otp/send', authLimiter, async (req, res) => {
    try {
      const { email, purpose, deviceProof } = (req.body || {}) as {
        email?: string;
        purpose?: string;
        deviceProof?: string;
      };
      const cleanEmail = sanitizeText(email, 200)?.toLowerCase() || '';
      const otpPurpose: OtpPurpose =
        purpose === 'reset' ? 'reset' : purpose === 'login' ? 'login' : 'register';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
      }

      const otpBot = systemBots.find((b) => b.category === 'otp');
      if (!otpBot || !otpBot.enabled) {
        return res.status(503).json({
          error: 'Bot OTP 24/24 hiện đang tạm dừng bởi quản trị viên. Vui lòng thử lại sau hoặc đăng nhập bằng Google.',
        });
      }

      let targetAccount: RegisteredAccount | null = null;
      if (otpPurpose === 'register') {
        if (cleanEmail === BOOTSTRAP_OWNER_EMAIL.toLowerCase() || serverAccounts.has(cleanEmail)) {
          return res.status(409).json({ error: 'Email này đã được sử dụng hoặc đăng ký.' });
        }
      } else {
        targetAccount = serverAccounts.get(cleanEmail) || null;
        if (!targetAccount) {
          return res.status(404).json({ error: 'Không tìm thấy tài khoản cho email này. Hãy chuyển sang Đăng ký OTP.' });
        }
        if (targetAccount.isBanned) {
          return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
        }
        if (otpPurpose === 'reset' && (!targetAccount.passwordHash || !targetAccount.passwordSalt)) {
          const providerLabel = targetAccount.authSource === 'facebook' ? 'Facebook' : 'Google';
          return res.status(400).json({
            error: `Tài khoản này đăng nhập bằng ${providerLabel} và chưa đặt mật khẩu riêng. Hãy đăng nhập bằng ${providerLabel}.`,
          });
        }
      }

      const storeKey = `${cleanEmail}:${otpPurpose}`;
      const existing = otpStore.get(storeKey);
      const now = Date.now();
      if (existing && now < existing.cooldownUntil) {
        const waitSec = Math.ceil((existing.cooldownUntil - now) / 1000);
        return res.status(429).json({ error: `Bot vừa gửi mã, vui lòng chờ ${waitSec}s để nhận mã mới.` });
      }

      const code = crypto.randomInt(100000, 1000000).toString();
      const ttlMinutes = Math.max(1, Math.min(30, otpBot.otpTtlMinutes || 5));
      const cooldownSec = Math.max(10, Math.min(120, otpBot.resendCooldownSec || 20));
      const maxAttempts = Math.max(3, Math.min(10, otpBot.maxAttempts || 5));
      const logId = `otp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

      const sendResult = await dispatchOtpEmail(cleanEmail, code, otpPurpose, ttlMinutes);
      let deliveryChannel: 'email' | 'bot_inbox' = 'email';
      let includeBotOtp = false;

      if (!sendResult.ok) {
        const isConfigOrSandboxIssue =
          sendResult.status === 503 ||
          sendResult.status === 401 ||
          sendResult.status === 403 ||
          sendResult.status === 422 ||
          sendResult.detail === 'missing_provider' ||
          sendResult.detail === 'missing_key';
        const fallbackAllowedByEnv = process.env.ALLOW_BOT_OTP_FALLBACK !== 'false';

        // Strict security boundary:
        // - Registration of a brand-new unowned non-owner email may use Bot OTP 24/24 fallback when email provider is unconfigured/invalid.
        // - Login / Reset on existing accounts NEVER exposes Bot OTP in HTTP responses for owner/staff or OAuth accounts,
        //   and for standard email accounts requires a valid HMAC-signed deviceOtpProof from that user's prior auth/registration on this browser.
        const canUseBotInbox =
          fallbackAllowedByEnv &&
          isConfigOrSandboxIssue &&
          cleanEmail !== BOOTSTRAP_OWNER_EMAIL.toLowerCase() &&
          (otpPurpose === 'register' ||
            (targetAccount !== null &&
              targetAccount.staffRole === 'none' &&
              targetAccount.authSource !== 'google' &&
              targetAccount.authSource !== 'facebook' &&
              verifyDeviceOtpProof(deviceProof, targetAccount.uid, cleanEmail)));

        if (!canUseBotInbox) {
          pushOtpLog({
            id: logId,
            botId: otpBot.id,
            botName: otpBot.name,
            recipientEmail: maskEmail(cleanEmail),
            purpose: otpPurpose,
            maskedCode: '••••••',
            deliveryChannel: 'email',
            status: 'failed',
            createdAt: new Date().toISOString(),
          });
          persistOtpState();

          if (sendResult.detail === 'invalid_smtp_sender') {
            return res.status(502).json({
              error:
                'Cấu hình địa chỉ email gửi (SMTP_USER / SMTP_FROM) chưa đúng định dạng email hợp lệ. Hãy dùng Đăng nhập bằng Mật khẩu / Google hoặc kiểm tra lại biến SMTP.',
            });
          }
          if (sendResult.status === 401) {
            return res.status(502).json({
              error:
                'Dịch vụ gửi email (RESEND_API_KEY / SMTP) chưa hợp lệ (HTTP 401). Hãy dùng Đăng nhập bằng Mật khẩu / Google hoặc cập nhật khóa gửi email.',
            });
          }
          if (sendResult.status === 403) {
            return res.status(502).json({
              error:
                'Dịch vụ gửi email từ chối người nhận này vì chưa xác minh tên miền gửi. Hãy dùng Đăng nhập bằng Mật khẩu / Google hoặc cấu hình SMTP.',
            });
          }
          if (sendResult.status === 429) {
            return res.status(429).json({
              error: 'Dịch vụ gửi email tạm đạt giới hạn lượt gửi (HTTP 429). Vui lòng thử lại sau ít phút.',
            });
          }
          return res.status(503).json({
            error:
              'Chưa cấu hình dịch vụ gửi Email hợp lệ để nhận OTP trên thiết bị mới. Hãy đăng nhập bằng Mật khẩu / Google hoặc cấu hình SMTP_USER / RESEND_API_KEY.',
          });
        }

        deliveryChannel = 'bot_inbox';
        includeBotOtp = true;
      }

      otpStore.set(storeKey, {
        digest: hashOtpDigest(cleanEmail, otpPurpose, code),
        expiresAt: now + ttlMinutes * 60_000,
        cooldownUntil: now + cooldownSec * 1000,
        attemptsLeft: maxAttempts,
        logId,
      });

      otpBot.totalProcessed += 1;
      otpBot.lastRunAt = new Date().toISOString();

      pushOtpLog({
        id: logId,
        botId: otpBot.id,
        botName: otpBot.name,
        recipientEmail: maskEmail(cleanEmail),
        purpose: otpPurpose,
        maskedCode: `${code.slice(0, 2)}••••`,
        deliveryChannel,
        status: 'sent',
        createdAt: otpBot.lastRunAt,
      });
      persistOtpState();

      return res.json({
        ok: true,
        botName: otpBot.name,
        deliveryChannel,
        ...(includeBotOtp ? { botOtp: code } : {}),
        expiresInSec: ttlMinutes * 60,
        cooldownSec,
        message:
          deliveryChannel === 'email'
            ? 'Mã OTP đã được gửi tới email của bạn.'
            : `${otpBot.name} đã cấp mã OTP 6 số trực tiếp (dùng ngay trong ${ttlMinutes} phút).`,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể gửi mã OTP lúc này.' });
    }
  });

  app.post('/api/auth/register', authLimiter, (req, res) => {
    try {
      const { name, email, password, confirmPassword, otp } = (req.body || {}) as {
        name?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
        otp?: string;
      };
      const cleanName = sanitizeText(name, 80) || '';
      const cleanEmail = sanitizeText(email, 200)?.toLowerCase() || '';
      const rawPassword = typeof password === 'string' ? password : '';
      const cleanOtp = typeof otp === 'string' ? otp.trim() : '';

      if (cleanName.length < 2) {
        return res.status(400).json({ error: 'Tên hiển thị phải có ít nhất 2 ký tự.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Email không hợp lệ.' });
      }
      if (rawPassword.length < 6 || rawPassword.length > 128) {
        return res.status(400).json({ error: 'Mật khẩu phải từ 6 đến 128 ký tự.' });
      }
      if (typeof confirmPassword === 'string' && confirmPassword !== rawPassword) {
        return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp.' });
      }
      if (!/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ error: 'Mã OTP phải gồm đúng 6 chữ số.' });
      }
      if (cleanEmail === BOOTSTRAP_OWNER_EMAIL.toLowerCase() || serverAccounts.has(cleanEmail)) {
        return res.status(409).json({ error: 'Email này đã được đăng ký trước đó.' });
      }

      const storeKey = `${cleanEmail}:register`;
      const entry = otpStore.get(storeKey);
      if (!entry) {
        return res.status(400).json({ error: 'Chưa có mã OTP hoặc mã đã được sử dụng. Vui lòng bấm Nhận mã OTP.' });
      }

      const logRow = otpDispatchLogs.find((l) => l.id === entry.logId);
      if (Date.now() > entry.expiresAt) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'expired';
        persistOtpState();
        return res.status(400).json({ error: 'Mã OTP đã hết hạn. Vui lòng yêu cầu Bot gửi lại mã mới.' });
      }
      if (entry.attemptsLeft <= 0) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'failed';
        return res.status(429).json({ error: 'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng lấy mã mới.' });
      }

      const candidateDigest = hashOtpDigest(cleanEmail, 'register', cleanOtp);
      if (!crypto.timingSafeEqual(candidateDigest, entry.digest)) {
        entry.attemptsLeft -= 1;
        if (entry.attemptsLeft <= 0) {
          otpStore.delete(storeKey);
          if (logRow) logRow.status = 'failed';
        }
        persistOtpState();
        return res.status(400).json({
          error: `Mã OTP không chính xác (còn ${Math.max(0, entry.attemptsLeft)} lần thử).`,
        });
      }

      otpStore.delete(storeKey);
      if (logRow) logRow.status = 'verified';
      persistOtpState();

      const { salt, hash } = hashPasswordScrypt(rawPassword);
      const uid = `user-otp-${crypto.randomBytes(8).toString('hex')}`;
      const nowIso = new Date().toISOString();
      const account = createDefaultAccount({
        uid,
        displayName: cleanName,
        email: cleanEmail,
        passwordSalt: salt,
        passwordHash: hash,
        staffRole: 'none',
        tier: 'user',
        creatorLevel: 'none',
        gems: 50,
        coins: 200,
        level: 1,
        xp: 0,
        authSource: 'otp_email',
        nowIso,
      });
      serverAccounts.set(cleanEmail, account);
      persistServerAccounts();

      const welcomeBot = systemBots.find((b) => b.category === 'welcome' && b.enabled);
      if (welcomeBot) {
        welcomeBot.totalProcessed += 1;
        welcomeBot.lastRunAt = nowIso;
      }

      const token = signSessionToken({ uid: account.uid, email: account.email, staffRole: account.staffRole });
      const deviceOtpProof = signDeviceOtpProof(account.uid, account.email);
      return res.status(201).json({
        token,
        deviceOtpProof,
        user: toPublicServerUser(account),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể hoàn tất đăng ký tài khoản.' });
    }
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    try {
      const { email, password } = (req.body || {}) as { email?: string; password?: string };
      const cleanEmail = sanitizeText(email, 200)?.toLowerCase() || '';
      const rawPassword = typeof password === 'string' ? password : '';
      if (!cleanEmail || !rawPassword) {
        return res.status(400).json({ error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' });
      }
      const account = serverAccounts.get(cleanEmail);
      if (!account || !account.passwordSalt || !account.passwordHash || !verifyPasswordScrypt(rawPassword, account.passwordSalt, account.passwordHash)) {
        return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng.' });
      }
      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      }
      const token = signSessionToken({ uid: account.uid, email: account.email, staffRole: account.staffRole });
      const deviceOtpProof =
        account.staffRole === 'none' && account.authSource !== 'google' && account.authSource !== 'facebook'
          ? signDeviceOtpProof(account.uid, account.email)
          : undefined;
      return res.json({
        token,
        ...(deviceOtpProof ? { deviceOtpProof } : {}),
        user: toPublicServerUser(account),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể đăng nhập lúc này.' });
    }
  });

  app.post('/api/auth/login-otp', authLimiter, (req, res) => {
    try {
      const { email, otp } = (req.body || {}) as { email?: string; otp?: string };
      const cleanEmail = sanitizeText(email, 200)?.toLowerCase() || '';
      const cleanOtp = typeof otp === 'string' ? otp.trim() : '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Email không hợp lệ.' });
      }
      if (!/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ error: 'Mã OTP phải gồm đúng 6 chữ số.' });
      }

      const account = serverAccounts.get(cleanEmail);
      if (!account) {
        return res.status(404).json({ error: 'Không tìm thấy tài khoản cho email này.' });
      }
      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      }

      const storeKey = `${cleanEmail}:login`;
      const entry = otpStore.get(storeKey);
      if (!entry) {
        return res.status(400).json({ error: 'Chưa có mã OTP hoặc mã đã được sử dụng. Vui lòng bấm Gửi mã OTP.' });
      }

      const logRow = otpDispatchLogs.find((l) => l.id === entry.logId);
      if (Date.now() > entry.expiresAt) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'expired';
        persistOtpState();
        return res.status(400).json({ error: 'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.' });
      }
      if (entry.attemptsLeft <= 0) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'failed';
        persistOtpState();
        return res.status(429).json({ error: 'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng lấy mã mới.' });
      }

      const candidateDigest = hashOtpDigest(cleanEmail, 'login', cleanOtp);
      if (!crypto.timingSafeEqual(candidateDigest, entry.digest)) {
        entry.attemptsLeft -= 1;
        if (entry.attemptsLeft <= 0) {
          otpStore.delete(storeKey);
          if (logRow) logRow.status = 'failed';
        }
        persistOtpState();
        return res.status(400).json({
          error: `Mã OTP không chính xác (còn ${Math.max(0, entry.attemptsLeft)} lần thử).`,
        });
      }

      otpStore.delete(storeKey);
      if (logRow) logRow.status = 'verified';
      persistOtpState();

      const token = signSessionToken({ uid: account.uid, email: account.email, staffRole: account.staffRole });
      const deviceOtpProof =
        account.staffRole === 'none' && account.authSource !== 'google' && account.authSource !== 'facebook'
          ? signDeviceOtpProof(account.uid, account.email)
          : undefined;
      return res.json({
        token,
        ...(deviceOtpProof ? { deviceOtpProof } : {}),
        user: toPublicServerUser(account),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể đăng nhập bằng OTP lúc này.' });
    }
  });

  app.post('/api/auth/google', authLimiter, async (req, res) => {
    try {
      const { idToken, displayName, avatarUrl } = (req.body || {}) as {
        idToken?: string;
        displayName?: string;
        avatarUrl?: string;
      };
      const cleanIdToken = typeof idToken === 'string' ? idToken.trim() : '';
      if (!cleanIdToken) {
        return res.status(400).json({ error: 'Thiếu Firebase ID token.' });
      }
      const fbClaims = await verifyFirebaseIdToken(cleanIdToken);
      if (!fbClaims || !fbClaims.email || !fbClaims.emailVerified) {
        return res.status(401).json({ error: 'Xác thực Google không hợp lệ hoặc email chưa được xác thực.' });
      }
      if (fbClaims.signInProvider && fbClaims.signInProvider !== 'google.com') {
        return res.status(401).json({ error: 'Token xác thực không đến từ nhà cung cấp Google.' });
      }
      const email = fbClaims.email.toLowerCase();
      const safeName = sanitizeText(displayName, 80);
      const safeAvatar = safeFirestoreAvatarUrl(typeof avatarUrl === 'string' ? avatarUrl : '');
      let account: RegisteredAccount | null = serverAccounts.get(email) || null;
      if (!account) {
        account = await syncAccountFromFirestore(fbClaims.uid, email, cleanIdToken, {
          displayName: safeName,
          avatarUrl: safeAvatar || undefined,
        });
      }
      if (!account) {
        const nowIso = new Date().toISOString();
        account = createDefaultAccount({
          uid: fbClaims.uid,
          displayName: safeName,
          email,
          avatarUrl: safeAvatar,
          authSource: 'google',
          nowIso,
        });
        serverAccounts.set(email, account);
        persistServerAccounts();
      } else {
        let dirty = false;
        if (!account.avatarUrl && safeAvatar) {
          account.avatarUrl = safeAvatar;
          dirty = true;
        }
        if ((!account.displayName || account.displayName === email.split('@')[0]) && safeName) {
          account.displayName = safeName;
          dirty = true;
        }
        if (dirty) persistServerAccounts();
      }
      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      }
      const isOwner = email === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
      if (isOwner && account.staffRole !== 'owner') {
        account.staffRole = 'owner';
        account.tier = 'vip_creator';
        account.creatorLevel = 'featured';
        persistServerAccounts();
      }
      const token = signSessionToken({ uid: account.uid, email: account.email, staffRole: account.staffRole });
      return res.json({
        token,
        user: toPublicServerUser(account),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể hoàn tất đăng nhập Google.' });
    }
  });

  app.post('/api/auth/facebook', authLimiter, async (req, res) => {
    try {
      const { idToken, displayName, avatarUrl } = (req.body || {}) as {
        idToken?: string;
        displayName?: string;
        avatarUrl?: string;
      };
      const cleanIdToken = typeof idToken === 'string' ? idToken.trim() : '';
      if (!cleanIdToken) {
        return res.status(400).json({ error: 'Thiếu Firebase ID token.' });
      }
      const fbClaims = await verifyFirebaseIdToken(cleanIdToken);
      if (!fbClaims || fbClaims.signInProvider !== 'facebook.com') {
        return res.status(401).json({ error: 'Xác thực Facebook không hợp lệ hoặc phiên đã hết hạn.' });
      }

      const safeUid = fbClaims.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48).toLowerCase() || crypto.randomBytes(8).toString('hex');
      const syntheticEmail = `fb-${safeUid}@facebook.local`;
      const hasVerifiedEmail = Boolean(fbClaims.email && fbClaims.emailVerified);
      const safeName = sanitizeText(displayName, 80);
      const safeAvatar = safeFirestoreAvatarUrl(typeof avatarUrl === 'string' ? avatarUrl : '');

      // 1) Always match returning Facebook account by Firebase UID first.
      let account: RegisteredAccount | null = findServerAccountByUid(fbClaims.uid);

      // 2) Only match/create by real email when Firebase confirms email_verified === true.
      //    Unverified Facebook emails use a synthetic key to prevent account takeover / owner spoofing.
      if (!account && hasVerifiedEmail) {
        const verifiedEmail = fbClaims.email.toLowerCase();
        account = serverAccounts.get(verifiedEmail) || null;
        if (!account) {
          account = await syncAccountFromFirestore(fbClaims.uid, verifiedEmail, cleanIdToken, {
            displayName: safeName,
            avatarUrl: safeAvatar || undefined,
          });
          if (account && account.authSource === 'google' && !serverAccounts.has(verifiedEmail)) {
            account.authSource = 'facebook';
          }
        }
      }

      // 3) Check synthetic Facebook email slot if not matched yet.
      if (!account) {
        account = serverAccounts.get(syntheticEmail) || null;
      }

      if (!account) {
        const accountEmail = hasVerifiedEmail ? fbClaims.email.toLowerCase() : syntheticEmail;
        const nowIso = new Date().toISOString();
        account = createDefaultAccount({
          uid: fbClaims.uid,
          displayName: safeName || 'Thành viên Facebook',
          email: accountEmail,
          avatarUrl: safeAvatar,
          authSource: 'facebook',
          staffRole: 'none',
          tier: 'user',
          creatorLevel: 'none',
          nowIso,
        });
        serverAccounts.set(accountEmail, account);
        persistServerAccounts();
      } else {
        let dirty = false;
        if (!account.avatarUrl && safeAvatar) {
          account.avatarUrl = safeAvatar;
          dirty = true;
        }
        if ((!account.displayName || account.displayName === account.email.split('@')[0]) && safeName) {
          account.displayName = safeName;
          dirty = true;
        }
        if (dirty) persistServerAccounts();
      }

      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      }

      // Never grant owner role unless email is strictly verified by Firebase.
      const isVerifiedOwner = hasVerifiedEmail && account.email.toLowerCase() === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
      if (isVerifiedOwner && account.staffRole !== 'owner') {
        account.staffRole = 'owner';
        account.tier = 'vip_creator';
        account.creatorLevel = 'featured';
        persistServerAccounts();
      }

      const token = signSessionToken({ uid: account.uid, email: account.email, staffRole: account.staffRole });
      return res.json({
        token,
        user: toPublicServerUser(account),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể hoàn tất đăng nhập Facebook.' });
    }
  });

  app.post('/api/auth/reset-password', authLimiter, (req, res) => {
    try {
      const { email, otp, newPassword, confirmPassword } = (req.body || {}) as {
        email?: string;
        otp?: string;
        newPassword?: string;
        confirmPassword?: string;
      };
      const cleanEmail = sanitizeText(email, 200)?.toLowerCase() || '';
      const cleanOtp = typeof otp === 'string' ? otp.trim() : '';
      const rawPass = typeof newPassword === 'string' ? newPassword : '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Email không hợp lệ.' });
      }
      if (!/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ error: 'Mã OTP phải gồm đúng 6 chữ số.' });
      }
      if (rawPass.length < 6 || rawPass.length > 128) {
        return res.status(400).json({ error: 'Mật khẩu mới phải từ 6 đến 128 ký tự.' });
      }
      if (typeof confirmPassword === 'string' && confirmPassword !== rawPass) {
        return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp.' });
      }

      const account = serverAccounts.get(cleanEmail);
      if (!account) {
        return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
      }
      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      }

      const storeKey = `${cleanEmail}:reset`;
      const entry = otpStore.get(storeKey);
      if (!entry) {
        return res.status(400).json({ error: 'Vui lòng bấm Nhận mã OTP trước khi đặt lại mật khẩu.' });
      }
      const logRow = otpDispatchLogs.find((l) => l.id === entry.logId);
      if (Date.now() > entry.expiresAt) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'expired';
        persistOtpState();
        return res.status(400).json({ error: 'Mã OTP đã hết hạn.' });
      }
      if (entry.attemptsLeft <= 0) {
        otpStore.delete(storeKey);
        if (logRow) logRow.status = 'failed';
        persistOtpState();
        return res.status(429).json({ error: 'Quá số lần nhập sai OTP. Vui lòng lấy mã mới.' });
      }

      const candidateDigest = hashOtpDigest(cleanEmail, 'reset', cleanOtp);
      if (!crypto.timingSafeEqual(candidateDigest, entry.digest)) {
        entry.attemptsLeft -= 1;
        if (entry.attemptsLeft <= 0) {
          otpStore.delete(storeKey);
          if (logRow) logRow.status = 'failed';
        }
        persistOtpState();
        return res.status(400).json({ error: `Mã OTP không đúng (còn ${Math.max(0, entry.attemptsLeft)} lần thử).` });
      }

      otpStore.delete(storeKey);
      if (logRow) logRow.status = 'verified';
      persistOtpState();

      const { salt, hash } = hashPasswordScrypt(rawPass);
      account.passwordSalt = salt;
      account.passwordHash = hash;
      account.updatedAt = new Date().toISOString();
      persistServerAccounts();
      const deviceOtpProof =
        account.staffRole === 'none' && account.authSource !== 'google' && account.authSource !== 'facebook'
          ? signDeviceOtpProof(account.uid, account.email)
          : undefined;
      return res.json({ ok: true, ...(deviceOtpProof ? { deviceOtpProof } : {}) });
    } catch {
      return res.status(500).json({ error: 'Không thể đặt lại mật khẩu.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = token ? verifySessionToken(token) : null;
    if (session?.jti) {
      revokedTokens.set(session.jti, session.exp);
    }
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Chưa đăng nhập.' });
      }
      if (caller.source === 'firebase' && caller.idToken) {
        const synced = await syncAccountFromFirestore(caller.uid, caller.email, caller.idToken);
        if (synced) {
          if (synced.isBanned) return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
          return res.json({ user: toPublicServerUser(synced) });
        }
      }
      const existing = serverAccounts.get(caller.email);
      if (!existing && caller.source === 'firebase') {
        const nowIso = new Date().toISOString();
        const created = createDefaultAccount({
          uid: caller.uid,
          displayName: '',
          email: caller.email,
          avatarUrl: '',
          bio: '',
          authSource: 'google',
          nowIso,
        });
        serverAccounts.set(caller.email, created);
        persistServerAccounts();
        return res.json({ user: toPublicServerUser(created) });
      }
      if (!existing) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
      if (existing.isBanned) return res.status(403).json({ error: 'Tài khoản này hiện đang bị khóa bởi quản trị viên.' });
      return res.json({
        user: toPublicServerUser(existing),
      });
    } catch {
      return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
    }
  });

  async function resolveAuthenticatedCaller(
    req: express.Request
  ): Promise<{ uid: string; email: string; source: 'local' | 'firebase'; emailVerified: boolean; idToken?: string } | null> {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return null;

    const localSession = verifySessionToken(token);
    if (localSession) {
      const acc = serverAccounts.get(localSession.email.toLowerCase());
      if (acc && acc.isBanned) return null;
      return {
        uid: localSession.uid,
        email: localSession.email.toLowerCase(),
        source: 'local',
        emailVerified: true,
      };
    }

    const fbClaims = await verifyFirebaseIdToken(token);
    if (fbClaims && fbClaims.email) {
      return {
        uid: fbClaims.uid,
        email: fbClaims.email.toLowerCase(),
        source: 'firebase',
        emailVerified: fbClaims.emailVerified,
        idToken: token,
      };
    }
    return null;
  }

  async function requireVerifiedAccountCaller(
    req: express.Request,
    res: express.Response
  ): Promise<{ caller: NonNullable<Awaited<ReturnType<typeof resolveAuthenticatedCaller>>>; account: RegisteredAccount } | null> {
    const caller = await resolveAuthenticatedCaller(req);
    if (!caller || !caller.emailVerified) {
      res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản đã xác thực để thực hiện thao tác này.' });
      return null;
    }
    let account = serverAccounts.get(caller.email) || null;
    if (!account && caller.source === 'firebase' && caller.idToken) {
      account = await syncAccountFromFirestore(caller.uid, caller.email, caller.idToken);
    }
    if (!account && caller.source === 'firebase') {
      account = createDefaultAccount({
        uid: caller.uid,
        email: caller.email,
        authSource: 'google',
      });
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
    }
    if (!account) {
      res.status(404).json({ error: 'Không tìm thấy hồ sơ tài khoản.' });
      return null;
    }
    if (account.isBanned) {
      res.status(403).json({ error: 'Tài khoản hiện đang bị khóa.' });
      return null;
    }
    return { caller, account };
  }

  app.post('/api/auth/sync-profile', authLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản đã xác thực.' });
      }
      const body = (req.body || {}) as {
        displayName?: unknown;
        avatarUrl?: unknown;
        bio?: unknown;
        baseUpdatedAt?: unknown;
        forceOverwrite?: unknown;
        opId?: unknown;
      };
      const opId = sanitizeText(body.opId, 120);
      const opKey = opId ? `${caller.uid}:profile:${opId}` : '';
      if (opKey && processedSyncOps.has(opKey)) {
        const cached = processedSyncOps.get(opKey)!.result as Record<string, unknown>;
        return res.json({ ...cached, deduplicated: true });
      }
      const cleanName = sanitizeText(body.displayName, 80);
      const safeAvatar =
        typeof body.avatarUrl === 'string' && /^https?:\/\/|^\/assets\/|^\/src\/assets\//i.test(body.avatarUrl.trim())
          ? body.avatarUrl.trim().slice(0, 500)
          : undefined;
      const hasBioField = typeof body.bio === 'string';
      const cleanBio = hasBioField ? String(body.bio).replace(/\s+/g, ' ').trim().slice(0, 500) : undefined;
      const baseUpdatedAt = typeof body.baseUpdatedAt === 'string' ? body.baseUpdatedAt.trim() : '';
      const forceOverwrite = Boolean(body.forceOverwrite);
      const isOwner = caller.email === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
      const nowIso = new Date().toISOString();

      let existing = serverAccounts.get(caller.email);
      if (caller.source === 'firebase' && caller.idToken) {
        const syncedFs = await syncAccountFromFirestore(caller.uid, caller.email, caller.idToken, {
          displayName: cleanName,
          avatarUrl: safeAvatar,
        });
        if (syncedFs) existing = syncedFs;
      }

      if (existing) {
        if (!forceOverwrite && baseUpdatedAt && hasConflictTimestamp(existing.updatedAt, baseUpdatedAt)) {
          const nameDiffers = Boolean(cleanName && cleanName !== existing.displayName);
          const bioDiffers = cleanBio !== undefined && cleanBio !== (existing.bio || '');
          const avDiffers = safeAvatar !== undefined && safeAvatar !== (existing.avatarUrl || '');
          if (nameDiffers || bioDiffers || avDiffers) {
            return res.status(409).json({
              error: 'Hồ sơ đã được cập nhật từ thiết bị khác.',
              conflict: true,
              entityType: 'profile',
              entityId: existing.uid,
              serverData: {
                displayName: existing.displayName,
                bio: existing.bio || '',
                avatarUrl: existing.avatarUrl || '',
                updatedAt: existing.updatedAt,
              },
              serverUpdatedAt: existing.updatedAt,
            });
          }
        }
        const prevMs = Date.parse(existing.updatedAt || '');
        const monotonicIso = new Date(Math.max(Date.now(), Number.isFinite(prevMs) ? prevMs + 1 : 0)).toISOString();
        existing.uid = caller.uid;
        if (cleanName) existing.displayName = cleanName;
        if (safeAvatar !== undefined) existing.avatarUrl = safeAvatar;
        if (cleanBio !== undefined) existing.bio = cleanBio;
        if (isOwner) {
          existing.staffRole = 'owner';
          existing.tier = 'vip_creator';
          existing.creatorLevel = 'featured';
        }
        existing.updatedAt = monotonicIso;
        serverAccounts.set(caller.email, existing);
        persistServerAccounts();

        if (caller.source === 'firebase' && caller.idToken) {
          const updateFields: Record<string, unknown> = {};
          const updateMask: string[] = [];
          if (cleanName) {
            updateFields.displayName = existing.displayName;
            updateMask.push('displayName');
          }
          if (cleanBio !== undefined) {
            updateFields.bio = existing.bio || '';
            updateMask.push('bio');
          }
          if (safeAvatar !== undefined) {
            updateFields.avatarUrl = safeFirestoreAvatarUrl(existing.avatarUrl);
            updateMask.push('avatarUrl');
          }
          if (updateMask.length > 0) {
            await firestoreCommitWrite(`userProfiles/${caller.uid}`, updateFields, caller.idToken, {
              updateMask,
              exists: true,
              touchUpdatedAt: true,
            });
          }
        }
        const payloadRes = { user: toPublicServerUser(existing) };
        if (opKey) {
          processedSyncOps.set(opKey, { result: payloadRes, createdAt: Date.now() });
          persistSyncState();
        }
        return res.json(payloadRes);
      }

      const created = createDefaultAccount({
        uid: caller.uid,
        displayName: cleanName,
        email: caller.email,
        avatarUrl: safeAvatar || '',
        bio: cleanBio || '',
        authSource: caller.source === 'firebase' ? 'google' : 'otp_email',
        nowIso,
      });
      serverAccounts.set(caller.email, created);
      persistServerAccounts();
      const createdRes = { user: toPublicServerUser(created) };
      if (opKey) {
        processedSyncOps.set(opKey, { result: createdRes, createdAt: Date.now() });
        persistSyncState();
      }
      return res.status(201).json(createdRes);
    } catch {
      return res.status(500).json({ error: 'Không thể đồng bộ hồ sơ người dùng.' });
    }
  });

  app.get('/api/auth/password-status', authLimiter, async (req, res) => {
    const caller = await resolveAuthenticatedCaller(req);
    if (!caller) {
      return res.status(401).json({ error: 'Vui lòng đăng nhập để kiểm tra trạng thái mật khẩu.' });
    }
    const existing = serverAccounts.get(caller.email);
    return res.json({
      email: caller.email,
      hasPassword: Boolean(existing?.passwordHash),
      source: caller.source,
    });
  });

  app.post('/api/auth/set-password', authLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập bằng tài khoản đã xác thực để thiết lập mật khẩu.' });
      }

      const { currentPassword, newPassword, confirmPassword, displayName } = (req.body || {}) as {
        currentPassword?: string;
        newPassword?: string;
        confirmPassword?: string;
        displayName?: string;
      };
      const rawNew = typeof newPassword === 'string' ? newPassword : '';
      if (rawNew.length < 6 || rawNew.length > 128) {
        return res.status(400).json({ error: 'Mật khẩu mới phải từ 6 đến 128 ký tự.' });
      }
      if (typeof confirmPassword === 'string' && confirmPassword !== rawNew) {
        return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp.' });
      }

      const existing = serverAccounts.get(caller.email);
      if (existing && existing.passwordHash && existing.passwordSalt) {
        const rawCur = typeof currentPassword === 'string' ? currentPassword : '';
        if (!rawCur || !verifyPasswordScrypt(rawCur, existing.passwordSalt, existing.passwordHash)) {
          return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng.' });
        }
        const { salt, hash } = hashPasswordScrypt(rawNew);
        existing.passwordSalt = salt;
        existing.passwordHash = hash;
        existing.updatedAt = new Date().toISOString();
        persistServerAccounts();
        return res.json({ ok: true, hasPassword: true, message: 'Đã cập nhật mật khẩu thành công.' });
      }

      // First-time password creation for an authenticated Google / Facebook account
      const isOwner = caller.email === BOOTSTRAP_OWNER_EMAIL.toLowerCase();
      const { salt, hash } = hashPasswordScrypt(rawNew);
      const cleanDisplay =
        sanitizeText(displayName, 80) || existing?.displayName || caller.email.split('@')[0] || 'Thành viên Sublime';
      const nowIso = new Date().toISOString();
      if (existing) {
        existing.passwordSalt = salt;
        existing.passwordHash = hash;
        if (!existing.displayName && cleanDisplay) existing.displayName = cleanDisplay;
        if (isOwner) {
          existing.staffRole = 'owner';
          existing.tier = 'vip_creator';
          existing.creatorLevel = 'featured';
        }
        existing.updatedAt = nowIso;
        serverAccounts.set(caller.email, existing);
      } else {
        serverAccounts.set(
          caller.email,
          createDefaultAccount({
            uid: caller.uid,
            displayName: cleanDisplay,
            email: caller.email,
            passwordSalt: salt,
            passwordHash: hash,
            staffRole: isOwner ? 'owner' : 'none',
            tier: isOwner ? 'vip_creator' : 'user',
            creatorLevel: isOwner ? 'featured' : 'none',
            authSource: 'google',
            nowIso,
          })
        );
      }
      persistServerAccounts();
      return res.status(201).json({
        ok: true,
        hasPassword: true,
        message: 'Đã thêm mật khẩu cho tài khoản! Bạn có thể đăng nhập bằng Email & Mật khẩu.',
      });
    } catch {
      return res.status(500).json({ error: 'Không thể cập nhật mật khẩu lúc này.' });
    }
  });

  // --- ADMIN USER DIRECTORY ROUTES ---
  app.get('/api/admin/users', apiLimiter, requireAdminCaller, async (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    if (caller.idToken) {
      const fsProfiles = await firestoreListUserProfiles(caller.idToken);
      for (const prof of fsProfiles) {
        const uid = typeof prof.uid === 'string' ? prof.uid : '';
        if (!uid) continue;
        let existing = findServerAccountByUid(uid);
        const fsPriv = await firestoreGetDoc(`users/${uid}/private/info`, caller.idToken);
        const fsEmail =
          typeof fsPriv?.email === 'string' && fsPriv.email
            ? fsPriv.email.trim().toLowerCase()
            : existing?.email || `${uid}@firebase.sublime.local`;
        if (!existing) existing = serverAccounts.get(fsEmail) || null;

        const staffRole =
          typeof prof.staffRole === 'string' && ['none', 'moderator', 'admin', 'super_admin', 'owner'].includes(prof.staffRole)
            ? (prof.staffRole as RegisteredAccount['staffRole'])
            : existing?.staffRole || 'none';
        const tier =
          typeof prof.tier === 'string' && ['user', 'vip', 'creator', 'vip_creator'].includes(prof.tier)
            ? (prof.tier as RegisteredAccount['tier'])
            : existing?.tier || 'user';
        const creatorLevel =
          typeof prof.creatorLevel === 'string' && ['none', 'new', 'official', 'featured'].includes(prof.creatorLevel)
            ? (prof.creatorLevel as RegisteredAccount['creatorLevel'])
            : existing?.creatorLevel || 'none';

        const merged = createDefaultAccount({
          uid,
          email: fsEmail,
          displayName: (typeof prof.displayName === 'string' && prof.displayName) || existing?.displayName || fsEmail.split('@')[0],
          avatarUrl: typeof prof.avatarUrl === 'string' ? prof.avatarUrl : existing?.avatarUrl || '',
          bio: typeof prof.bio === 'string' ? prof.bio : existing?.bio || '',
          staffRole,
          tier,
          creatorLevel,
          gems: typeof prof.gems === 'number' ? Math.max(0, Math.floor(prof.gems)) : existing?.gems ?? 50,
          coins: typeof prof.coins === 'number' ? Math.max(0, Math.floor(prof.coins)) : existing?.coins ?? 200,
          level: typeof prof.level === 'number' ? clampLevel(prof.level) : existing?.level ?? 1,
          xp: typeof prof.xp === 'number' ? clampXp(prof.xp) : existing?.xp ?? 0,
          claimedLevelRewards: Array.isArray(prof.claimedLevelRewards)
            ? normalizeClaimedLevels(prof.claimedLevelRewards)
            : existing?.claimedLevelRewards || [],
          isBanned: typeof prof.isBanned === 'boolean' ? prof.isBanned : Boolean(existing?.isBanned),
          passwordSalt: existing?.passwordSalt,
          passwordHash: existing?.passwordHash,
          authSource: existing?.authSource || 'google',
          joinedAt: typeof prof.createdAt === 'string' ? prof.createdAt.slice(0, 10) : existing?.joinedAt,
          nowIso: typeof prof.updatedAt === 'string' ? prof.updatedAt : existing?.updatedAt,
        });
        if (Array.isArray(prof.badges)) merged.badges = prof.badges.filter((b): b is string => typeof b === 'string');
        else if (existing?.badges) merged.badges = existing.badges;
        if (typeof prof.vipExpiresAt === 'string') merged.vipExpiresAt = prof.vipExpiresAt;
        if (typeof prof.inviteCode === 'string') merged.inviteCode = prof.inviteCode;
        if (typeof prof.invitedByCode === 'string') merged.invitedByCode = prof.invitedByCode;
        if (typeof prof.invitedCount === 'number') merged.invitedCount = prof.invitedCount;
        if (existing?.checkin) merged.checkin = existing.checkin;
        if (existing?.claimedMissions) merged.claimedMissions = existing.claimedMissions;
        if (existing?.claimedEvents) merged.claimedEvents = existing.claimedEvents;
        if (existing?.unlockedChars) merged.unlockedChars = existing.unlockedChars;
        if (existing?.inventory) merged.inventory = existing.inventory;
        if (typeof existing?.xpBoostCharges === 'number') merged.xpBoostCharges = existing.xpBoostCharges;
        serverAccounts.set(fsEmail.toLowerCase(), merged);
      }
      persistServerAccounts();
    }

    const list = Array.from(serverAccounts.values())
      .sort((a, b) => (b.updatedAt || b.joinedAt).localeCompare(a.updatedAt || a.joinedAt))
      .map(toPublicServerUser);
    return res.json({ users: list, syncedAt: new Date().toISOString() });
  });

  app.post('/api/admin/users', apiLimiter, requireAdminCaller, (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    const body = (req.body || {}) as {
      uid?: unknown;
      displayName?: unknown;
      email?: unknown;
      staffRole?: unknown;
      tier?: unknown;
      gems?: unknown;
      coins?: unknown;
    };
    const cleanName = sanitizeText(body.displayName, 80);
    const cleanEmail = sanitizeText(body.email, 200)?.toLowerCase() || '';
    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên và email hợp lệ.' });
    }
    if (serverAccounts.has(cleanEmail)) {
      return res.status(409).json({ error: 'Email này đã tồn tại trong danh sách người dùng.' });
    }

    const allowedRoles: RegisteredAccount['staffRole'][] = ['none', 'moderator', 'admin', 'super_admin', 'owner'];
    const allowedTiers: RegisteredAccount['tier'][] = ['user', 'vip', 'creator', 'vip_creator'];
    const requestedRole: RegisteredAccount['staffRole'] =
      typeof body.staffRole === 'string' && allowedRoles.includes(body.staffRole as RegisteredAccount['staffRole'])
        ? (body.staffRole as RegisteredAccount['staffRole'])
        : 'none';
    const canAssignStaff = SERVER_STAFF_RANK[caller.staffRole] >= SERVER_STAFF_RANK.super_admin;
    const staffRole: RegisteredAccount['staffRole'] =
      canAssignStaff && SERVER_STAFF_RANK[requestedRole] <= SERVER_STAFF_RANK[caller.staffRole]
        ? requestedRole
        : 'none';
    const tier: RegisteredAccount['tier'] =
      typeof body.tier === 'string' && allowedTiers.includes(body.tier as RegisteredAccount['tier'])
        ? (body.tier as RegisteredAccount['tier'])
        : 'user';
    const gems = clampCurrency(body.gems, 0);
    const coins = clampCurrency(body.coins, 0);
    const nowIso = new Date().toISOString();
    const rawUid = typeof body.uid === 'string' && /^[a-zA-Z0-9_-]{4,128}$/.test(body.uid.trim())
      ? body.uid.trim()
      : `user-admin-${Date.now()}`;

    const created = createDefaultAccount({
      uid: rawUid,
      displayName: cleanName,
      email: cleanEmail,
      staffRole,
      tier,
      gems,
      coins,
      level: 1,
      xp: 0,
      authSource: 'admin',
      nowIso,
    });
    serverAccounts.set(cleanEmail, created);
    persistServerAccounts();
    return res.status(201).json({ user: toPublicServerUser(created) });
  });

  app.patch('/api/admin/users/:uid', apiLimiter, requireAdminCaller, async (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    const targetUid = String(req.params.uid || '').trim();
    const body = (req.body || {}) as {
      displayName?: unknown;
      email?: unknown;
      staffRole?: unknown;
      tier?: unknown;
      creatorLevel?: unknown;
      gems?: unknown;
      coins?: unknown;
      level?: unknown;
      isBanned?: unknown;
    };

    const allowedRoles: RegisteredAccount['staffRole'][] = ['none', 'moderator', 'admin', 'super_admin', 'owner'];
    const allowedTiers: RegisteredAccount['tier'][] = ['user', 'vip', 'creator', 'vip_creator'];
    const allowedCreatorLevels = ['none', 'new', 'official', 'featured'] as const;

    let target = findServerAccountByUid(targetUid);
    const oldEmailKey = target?.email.toLowerCase() || '';

    if (!target) {
      const fallbackName = sanitizeText(body.displayName, 80);
      const fallbackEmail = sanitizeText(body.email, 200)?.toLowerCase() || '';
      if (!fallbackName || !fallbackEmail) {
        return res.status(404).json({ error: 'Không tìm thấy người dùng để cập nhật.' });
      }
      const nowIso = new Date().toISOString();
      target = createDefaultAccount({
        uid: targetUid,
        displayName: fallbackName,
        email: fallbackEmail,
        staffRole: 'none',
        tier: 'user',
        creatorLevel: 'none',
        gems: 50,
        coins: 200,
        authSource: 'admin',
        joinedAt: nowIso.slice(0, 10),
        nowIso,
      });
    }

    if (SERVER_STAFF_RANK[target.staffRole] > SERVER_STAFF_RANK[caller.staffRole]) {
      return res.status(403).json({ error: 'Không thể chỉnh sửa tài khoản có cấp bậc cao hơn.' });
    }

    if (typeof body.displayName === 'string') {
      const cleanName = sanitizeText(body.displayName, 80);
      if (cleanName) target.displayName = cleanName;
    }
    if (typeof body.email === 'string') {
      const cleanEmail = sanitizeText(body.email, 200)?.toLowerCase();
      if (cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        const collision = serverAccounts.get(cleanEmail);
        if (collision && collision.uid !== target.uid) {
          return res.status(409).json({ error: 'Email đã được tài khoản khác sử dụng.' });
        }
        target.email = cleanEmail;
      }
    }
    let roleChanged = false;
    if (typeof body.staffRole === 'string' && allowedRoles.includes(body.staffRole as RegisteredAccount['staffRole'])) {
      const nextRole = body.staffRole as RegisteredAccount['staffRole'];
      const canAssignStaff = SERVER_STAFF_RANK[caller.staffRole] >= SERVER_STAFF_RANK.super_admin;
      if (
        canAssignStaff &&
        target.uid !== caller.uid &&
        SERVER_STAFF_RANK[nextRole] <= SERVER_STAFF_RANK[caller.staffRole] &&
        nextRole !== target.staffRole
      ) {
        target.staffRole = nextRole;
        roleChanged = true;
      }
    }
    if (typeof body.tier === 'string' && allowedTiers.includes(body.tier as RegisteredAccount['tier'])) {
      target.tier = body.tier as RegisteredAccount['tier'];
      if ((target.tier === 'creator' || target.tier === 'vip_creator') && (!target.creatorLevel || target.creatorLevel === 'none')) {
        target.creatorLevel = 'new';
      } else if (target.tier === 'user' || target.tier === 'vip') {
        target.creatorLevel = 'none';
      }
    }
    if (typeof body.creatorLevel === 'string' && (allowedCreatorLevels as readonly string[]).includes(body.creatorLevel)) {
      target.creatorLevel = body.creatorLevel as RegisteredAccount['creatorLevel'];
    }
    if (body.gems !== undefined && Number.isFinite(Number(body.gems))) {
      target.gems = clampCurrency(body.gems, target.gems);
    }
    if (body.coins !== undefined && Number.isFinite(Number(body.coins))) {
      target.coins = clampCurrency(body.coins, target.coins);
    }
    if (body.level !== undefined && Number.isFinite(Number(body.level))) {
      const nextLevel = clampLevel(Number(body.level));
      target.level = nextLevel;
      const minXpForLevel = getTotalXpForLevel(nextLevel);
      const currentXp = clampXp(target.xp ?? 0);
      if (nextLevel >= MAX_LEVEL) {
        target.xp = MAX_LEVEL_XP;
      } else {
        const nextLevelXp = getTotalXpForLevel(nextLevel + 1);
        target.xp = currentXp >= minXpForLevel && currentXp < nextLevelXp ? currentXp : minXpForLevel;
      }
      target.claimedLevelRewards = normalizeClaimedLevels(target.claimedLevelRewards, nextLevel);
    }
    if (typeof body.isBanned === 'boolean' && target.uid !== caller.uid) {
      target.isBanned = body.isBanned;
    }

    target.updatedAt = new Date().toISOString();
    if (oldEmailKey && oldEmailKey !== target.email.toLowerCase()) {
      serverAccounts.delete(oldEmailKey);
    }
    serverAccounts.set(target.email.toLowerCase(), target);
    persistServerAccounts();

    if (caller.idToken) {
      const existingFs = await firestoreGetDoc(`userProfiles/${target.uid}`, caller.idToken);
      if (existingFs) {
        const fsFields: Record<string, unknown> = {
          displayName: target.displayName.slice(0, 80),
          staffRole: target.staffRole,
          tier: target.tier,
          creatorLevel: target.creatorLevel || 'none',
          gems: target.gems,
          coins: target.coins,
          level: target.level || 1,
          xp: target.xp || 0,
          isBanned: Boolean(target.isBanned),
        };
        await firestoreCommitWrite(`userProfiles/${target.uid}`, fsFields, caller.idToken, {
          updateMask: Object.keys(fsFields),
          exists: true,
          touchUpdatedAt: true,
        });
      }
      if (roleChanged && SERVER_STAFF_RANK[caller.staffRole] >= SERVER_STAFF_RANK.super_admin) {
        if (target.staffRole === 'none') {
          await firestoreDeleteDoc(`admins/${target.uid}`, caller.idToken);
        } else {
          const existingAdmin = await firestoreGetDoc(`admins/${target.uid}`, caller.idToken);
          if (existingAdmin) {
            await firestoreCommitWrite(
              `admins/${target.uid}`,
              { uid: target.uid, role: target.staffRole, assignedBy: caller.uid },
              caller.idToken,
              { updateMask: ['role', 'assignedBy'], exists: true }
            );
          } else {
            await firestoreCommitWrite(
              `admins/${target.uid}`,
              { uid: target.uid, role: target.staffRole, assignedBy: caller.uid },
              caller.idToken,
              { exists: false, touchCreatedAt: true }
            );
          }
        }
      }
    }

    return res.json({ user: toPublicServerUser(target) });
  });

  app.delete('/api/admin/users/:uid', apiLimiter, requireAdminCaller, async (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    const targetUid = String(req.params.uid || '').trim();
    if (targetUid === caller.uid) {
      return res.status(400).json({ error: 'Không thể tự xóa tài khoản đang đăng nhập.' });
    }
    const target = findServerAccountByUid(targetUid);
    if (!target) {
      if (caller.idToken && SERVER_STAFF_RANK[caller.staffRole] >= SERVER_STAFF_RANK.super_admin) {
        await firestoreDeleteDoc(`admins/${targetUid}`, caller.idToken);
        await firestoreDeleteDoc(`userProfiles/${targetUid}`, caller.idToken);
      }
      return res.json({ ok: true });
    }
    if (SERVER_STAFF_RANK[target.staffRole] > SERVER_STAFF_RANK[caller.staffRole]) {
      return res.status(403).json({ error: 'Không thể xóa tài khoản có cấp bậc cao hơn.' });
    }
    serverAccounts.delete(target.email.toLowerCase());
    persistServerAccounts();
    if (caller.idToken && SERVER_STAFF_RANK[caller.staffRole] >= SERVER_STAFF_RANK.super_admin) {
      await firestoreDeleteDoc(`admins/${targetUid}`, caller.idToken);
      await firestoreDeleteDoc(`userProfiles/${targetUid}`, caller.idToken);
    }
    return res.json({ ok: true });
  });

  // --- VIP VND (₫) REAL-MONEY ORDER ROUTES ---
  app.get('/api/vip/plans', (_req, res) => {
    const qrCfg = getVietQrConfig();
    return res.json({
      currency: 'VND',
      plans: VIP_PLANS,
      payment: {
        configured: qrCfg.configured,
        bankBin: qrCfg.configured ? qrCfg.bankBin : '',
        accountNo: qrCfg.configured ? qrCfg.accountNo : '',
        accountName: qrCfg.configured ? qrCfg.accountName : '',
      },
    });
  });

  app.post('/api/vip/orders', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản đã xác thực để tạo đơn VIP.' });
      }
      const body = (req.body || {}) as { planId?: unknown; buyerNote?: unknown };
      const planId = typeof body.planId === 'string' ? body.planId.trim() : '';
      const plan = VIP_PLANS.find((p) => p.id === planId);
      if (!plan) {
        return res.status(400).json({ error: 'Gói VIP không hợp lệ.' });
      }
      const pendingCount = vipOrders.filter(
        (o) => o.buyerEmail === caller.email && o.status === 'pending'
      ).length;
      if (pendingCount >= 5) {
        return res.status(429).json({
          error: 'Bạn đang có quá nhiều đơn VIP chờ duyệt (tối đa 5 đơn). Vui lòng chờ Admin xác nhận.',
        });
      }

      const acc = serverAccounts.get(caller.email);
      const buyerNote = sanitizeText(body.buyerNote, 200) || '';
      const shortCode = crypto.randomBytes(3).toString('hex').toUpperCase();
      const orderId = `vip-${Date.now()}-${shortCode.toLowerCase()}`;
      const transferMemo = `SUBLIME ${shortCode}`;
      const nowIso = new Date().toISOString();

      const order: VipOrderRecord = {
        id: orderId,
        planId: plan.id,
        planName: plan.name,
        amountVnd: plan.priceVnd,
        bonusGems: plan.bonusGems,
        durationDays: plan.durationDays,
        grantTier: plan.grantTier,
        badge: plan.badge,
        buyerUid: caller.uid,
        buyerEmail: caller.email,
        buyerName: acc?.displayName || caller.email.split('@')[0] || 'Thành viên',
        transferMemo,
        buyerNote,
        status: 'pending',
        createdAt: nowIso,
      };
      vipOrders.unshift(order);
      if (vipOrders.length > 500) vipOrders.length = 500;
      persistVipOrders();

      const qrCfg = getVietQrConfig();
      return res.status(201).json({
        order,
        payment: {
          configured: qrCfg.configured,
          bankBin: qrCfg.configured ? qrCfg.bankBin : '',
          accountNo: qrCfg.configured ? qrCfg.accountNo : '',
          accountName: qrCfg.configured ? qrCfg.accountName : '',
          qrUrl: qrCfg.configured ? buildVietQrImageUrl(order.amountVnd, order.transferMemo) : '',
        },
      });
    } catch {
      return res.status(500).json({ error: 'Không thể tạo đơn VIP lúc này.' });
    }
  });

  app.get('/api/vip/orders/my', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để xem đơn VIP của bạn.' });
      }
      const qrCfg = getVietQrConfig();
      const mine = vipOrders
        .filter((o) => o.buyerEmail === caller.email || o.buyerUid === caller.uid)
        .slice(0, 20)
        .map((o) => ({
          ...o,
          qrUrl: o.status === 'pending' && qrCfg.configured ? buildVietQrImageUrl(o.amountVnd, o.transferMemo) : '',
        }));
      return res.json({
        orders: mine,
        payment: {
          configured: qrCfg.configured,
          bankBin: qrCfg.configured ? qrCfg.bankBin : '',
          accountNo: qrCfg.configured ? qrCfg.accountNo : '',
          accountName: qrCfg.configured ? qrCfg.accountName : '',
        },
      });
    } catch {
      return res.status(500).json({ error: 'Không thể tải danh sách đơn VIP.' });
    }
  });

  app.get('/api/admin/vip-orders', apiLimiter, requireAdminCaller, (_req, res) => {
    const qrCfg = getVietQrConfig();
    return res.json({
      orders: vipOrders,
      paymentConfigured: qrCfg.configured,
    });
  });

  app.post('/api/admin/vip-orders/:id/approve', apiLimiter, requireAdminCaller, async (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    const orderId = String(req.params.id || '').trim();
    const order = vipOrders.find((o) => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: 'Không tìm thấy đơn VIP.' });
    }
    if (order.status !== 'pending') {
      return res.status(409).json({ error: 'Đơn này đã được xử lý trước đó.' });
    }
    const now = new Date();
    const nowIso = now.toISOString();
    let target = serverAccounts.get(order.buyerEmail.toLowerCase());
    if (!target) {
      target = createDefaultAccount({
        uid: order.buyerUid,
        displayName: order.buyerName,
        email: order.buyerEmail,
        authSource: 'otp_email',
        nowIso,
      });
    }
    const nextTier: RegisteredAccount['tier'] =
      target.tier === 'vip_creator' || order.grantTier === 'vip_creator'
        ? 'vip_creator'
        : target.tier === 'creator'
          ? 'vip_creator'
          : 'vip';
    target.tier = nextTier;
    if (nextTier === 'vip_creator' && (!target.creatorLevel || target.creatorLevel === 'none')) {
      target.creatorLevel = 'new';
    }
    const prevExpiryMs = target.vipExpiresAt ? Date.parse(target.vipExpiresAt) : 0;
    const baseMs = Number.isFinite(prevExpiryMs) && prevExpiryMs > now.getTime() ? prevExpiryMs : now.getTime();
    target.vipExpiresAt = new Date(baseMs + order.durationDays * 86_400_000).toISOString();
    const nextBadges = Array.isArray(target.badges) ? target.badges.slice() : ['Thành viên mới'];
    if (order.badge && !nextBadges.includes(order.badge)) nextBadges.push(order.badge);
    target.badges = nextBadges;
    const bonusGems = Math.max(0, Math.floor(Number(order.bonusGems || 0)));
    if (bonusGems > 0) {
      target.gems = Math.max(0, Math.floor(Number(target.gems || 0))) + bonusGems;
    }
    target.updatedAt = nowIso;

    serverAccounts.set(target.email.toLowerCase(), target);
    persistServerAccounts();

    if (caller.idToken) {
      const existingFs = await firestoreGetDoc(`userProfiles/${target.uid}`, caller.idToken);
      if (existingFs) {
        const fsFields: Record<string, unknown> = {
          tier: target.tier,
          creatorLevel: target.creatorLevel || 'none',
          gems: target.gems,
          badges: target.badges.slice(0, 30),
          vipExpiresAt: target.vipExpiresAt,
        };
        await firestoreCommitWrite(`userProfiles/${target.uid}`, fsFields, caller.idToken, {
          updateMask: Object.keys(fsFields),
          exists: true,
          touchUpdatedAt: true,
        });
      }
    }

    const body = (req.body || {}) as { adminNote?: unknown };
    order.status = 'approved';
    order.adminNote = sanitizeText(body.adminNote, 240) || '';
    order.reviewedAt = nowIso;
    order.reviewedBy = caller.email;
    persistVipOrders();

    return res.json({ order, user: toPublicServerUser(target) });
  });

  app.post('/api/admin/vip-orders/:id/reject', apiLimiter, requireAdminCaller, (req, res) => {
    const caller = (req as AdminAuthedRequest).adminCaller!;
    const orderId = String(req.params.id || '').trim();
    const order = vipOrders.find((o) => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: 'Không tìm thấy đơn VIP.' });
    }
    if (order.status !== 'pending') {
      return res.status(409).json({ error: 'Đơn này đã được xử lý trước đó.' });
    }
    const body = (req.body || {}) as { adminNote?: unknown };
    order.status = 'rejected';
    order.adminNote = sanitizeText(body.adminNote, 240) || 'Chưa nhận được chuyển khoản hợp lệ.';
    order.reviewedAt = new Date().toISOString();
    order.reviewedBy = caller.email;
    persistVipOrders();

    return res.json({ order });
  });

  // --- LEVEL 1-100 XP & REWARD ROUTES ---
  app.post('/api/levels/award-xp', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để tích lũy XP.' });
      }
      const body = (req.body || {}) as { amount?: unknown };
      const rawAmount = Math.floor(Number(body.amount));
      if (!Number.isFinite(rawAmount) || rawAmount < 1 || rawAmount > MAX_XP_PER_AWARD) {
        return res.status(400).json({ error: `Lượng XP không hợp lệ (1–${MAX_XP_PER_AWARD}).` });
      }

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const todayKey = nowIso.slice(0, 10);
      const quota = xpAwardQuota.get(caller.email) || {
        minuteStart: nowMs,
        minuteXp: 0,
        dayKey: todayKey,
        dayXp: 0,
      };
      if (nowMs - quota.minuteStart >= 60_000) {
        quota.minuteStart = nowMs;
        quota.minuteXp = 0;
      }
      if (quota.dayKey !== todayKey) {
        quota.dayKey = todayKey;
        quota.dayXp = 0;
      }
      if (quota.minuteXp + rawAmount > MAX_XP_PER_MINUTE) {
        return res.status(429).json({
          error: `Bạn tích lũy XP quá nhanh (tối đa ${MAX_XP_PER_MINUTE} XP/phút). Vui lòng thử lại sau ít giây.`,
        });
      }
      if (quota.dayXp + rawAmount > MAX_DAILY_XP) {
        return res.status(429).json({
          error: `Bạn đã đạt giới hạn tích lũy ${MAX_DAILY_XP} XP hôm nay. Hãy quay lại vào ngày mai!`,
        });
      }
      quota.minuteXp += rawAmount;
      quota.dayXp += rawAmount;
      xpAwardQuota.set(caller.email, quota);

      let account = serverAccounts.get(caller.email);
      if (!account) {
        account = createDefaultAccount({
          uid: caller.uid,
          email: caller.email,
          authSource: caller.source === 'firebase' ? 'google' : 'otp_email',
          nowIso,
        });
      }

      const current = reconcileLevelAndXp(account.level, account.xp);
      const nextXp = clampXp(current.xp + rawAmount);
      const nextLevel = getLevelFromXp(nextXp);
      account.xp = nextXp;
      account.level = Math.max(current.level, nextLevel);
      account.updatedAt = nowIso;
      serverAccounts.set(caller.email, account);
      persistServerAccounts();

      return res.json({
        user: toPublicServerUser(account),
        leveledUp: account.level > current.level,
        previousLevel: current.level,
        newLevel: account.level,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể cập nhật XP lúc này.' });
    }
  });

  app.post('/api/levels/claim', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để nhận thưởng cấp độ.' });
      }
      const account = serverAccounts.get(caller.email);
      if (!account) {
        return res.status(404).json({ error: 'Không tìm thấy hồ sơ tài khoản.' });
      }

      const reconciled = reconcileLevelAndXp(account.level, account.xp);
      account.level = reconciled.level;
      account.xp = reconciled.xp;
      const alreadyClaimed = new Set(normalizeClaimedLevels(account.claimedLevelRewards, reconciled.level));

      const body = (req.body || {}) as { level?: unknown; claimAll?: unknown };
      const targetLevels: number[] = [];

      if (body.claimAll === true) {
        for (let lv = MIN_LEVEL; lv <= reconciled.level; lv++) {
          if (!alreadyClaimed.has(lv)) targetLevels.push(lv);
        }
      } else {
        const reqLevel = Math.floor(Number(body.level));
        if (!Number.isFinite(reqLevel) || reqLevel < MIN_LEVEL || reqLevel > MAX_LEVEL) {
          return res.status(400).json({ error: 'Cấp độ không hợp lệ (1–100).' });
        }
        if (reqLevel > reconciled.level) {
          return res.status(400).json({ error: `Bạn cần đạt Cấp độ ${reqLevel} trước khi nhận thưởng mốc này.` });
        }
        if (alreadyClaimed.has(reqLevel)) {
          return res.status(409).json({ error: `Bạn đã nhận thưởng Cấp độ ${reqLevel} rồi.` });
        }
        targetLevels.push(reqLevel);
      }

      if (targetLevels.length === 0) {
        return res.status(400).json({ error: 'Không có mốc cấp độ nào chưa nhận.' });
      }

      let gemsAdded = 0;
      let coinsAdded = 0;
      const unlockedBadges: string[] = [];
      for (const lv of targetLevels) {
        const reward = getLevelReward(lv);
        gemsAdded += reward.gems;
        coinsAdded += reward.coins;
        if (reward.badge) unlockedBadges.push(reward.badge);
        alreadyClaimed.add(lv);
      }

      account.gems += gemsAdded;
      account.coins += coinsAdded;
      account.claimedLevelRewards = Array.from(alreadyClaimed).sort((a, b) => a - b);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();

      return res.json({
        user: toPublicServerUser(account),
        claimedLevels: targetLevels,
        gemsAdded,
        coinsAdded,
        unlockedBadges,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể nhận thưởng cấp độ lúc này.' });
    }
  });

  // --- FRIEND REFERRAL / INVITE CODE ROUTES ---
  app.get('/api/referrals/me', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để xem mã mời bạn bè.' });
      }
      const account = serverAccounts.get(caller.email);
      if (!account) {
        return res.status(404).json({ error: 'Không tìm thấy hồ sơ tài khoản.' });
      }
      const { code, changed } = ensureAccountInviteCode(account);
      if (changed) {
        account.updatedAt = new Date().toISOString();
        serverAccounts.set(caller.email, account);
        persistServerAccounts();
      }
      return res.json({
        inviteCode: code,
        invitedByCode: account.invitedByCode || '',
        invitedCount: Number(account.invitedCount) || 0,
        inviteRewardsEarned: {
          gems: Number(account.inviteRewardsEarned?.gems) || 0,
          coins: Number(account.inviteRewardsEarned?.coins) || 0,
        },
        rewards: {
          referrer: INVITE_REFERRER_REWARD,
          referee: INVITE_REFEREE_REWARD,
        },
        maxRewardedInvites: MAX_INVITE_REWARDS_PER_USER,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể tải thông tin mã mời lúc này.' });
    }
  });

  app.post('/api/referrals/redeem', apiLimiter, async (req, res) => {
    try {
      const caller = await resolveAuthenticatedCaller(req);
      if (!caller || !caller.emailVerified) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để nhập mã mời bạn bè.' });
      }
      const account = serverAccounts.get(caller.email);
      if (!account) {
        return res.status(404).json({ error: 'Không tìm thấy hồ sơ tài khoản.' });
      }
      if (account.isBanned) {
        return res.status(403).json({ error: 'Tài khoản đang bị tạm khóa.' });
      }
      if (account.invitedByCode) {
        return res.status(409).json({ error: `Bạn đã nhập mã mời ${account.invitedByCode} trước đó rồi.` });
      }

      const rawCode = String((req.body || {}).code || '').trim().toUpperCase();
      if (!rawCode || !/^[A-Z0-9-]{4,24}$/.test(rawCode)) {
        return res.status(400).json({ error: 'Mã mời bạn bè không hợp lệ (ví dụ: SUB-AB12CD).' });
      }

      ensureAccountInviteCode(account);
      if (account.inviteCode === rawCode) {
        return res.status(400).json({ error: 'Bạn không thể tự nhập mã mời của chính mình.' });
      }

      const inviter = findServerAccountByInviteCode(rawCode);
      if (!inviter) {
        return res.status(404).json({ error: 'Không tìm thấy mã mời này. Hãy kiểm tra lại hoặc nhờ bạn gửi đúng mã.' });
      }
      if (inviter.uid === account.uid || inviter.email.trim().toLowerCase() === account.email.trim().toLowerCase()) {
        return res.status(400).json({ error: 'Bạn không thể tự nhập mã mời của chính mình.' });
      }

      const nowIso = new Date().toISOString();
      account.invitedByCode = inviter.inviteCode;
      account.invitedByUid = inviter.uid;
      account.gems = (Number(account.gems) || 0) + INVITE_REFEREE_REWARD.gems;
      account.coins = (Number(account.coins) || 0) + INVITE_REFEREE_REWARD.coins;
      const callerProg = reconcileLevelAndXp(account.level, (Number(account.xp) || 0) + INVITE_REFEREE_REWARD.xp);
      account.level = callerProg.level;
      account.xp = callerProg.xp;
      account.updatedAt = nowIso;

      const prevCount = Number(inviter.invitedCount) || 0;
      const inviterRewarded = prevCount < MAX_INVITE_REWARDS_PER_USER;
      inviter.invitedCount = prevCount + 1;
      if (inviterRewarded) {
        inviter.gems = (Number(inviter.gems) || 0) + INVITE_REFERRER_REWARD.gems;
        inviter.coins = (Number(inviter.coins) || 0) + INVITE_REFERRER_REWARD.coins;
        const inviterProg = reconcileLevelAndXp(inviter.level, (Number(inviter.xp) || 0) + INVITE_REFERRER_REWARD.xp);
        inviter.level = inviterProg.level;
        inviter.xp = inviterProg.xp;
        inviter.inviteRewardsEarned = {
          gems: (Number(inviter.inviteRewardsEarned?.gems) || 0) + INVITE_REFERRER_REWARD.gems,
          coins: (Number(inviter.inviteRewardsEarned?.coins) || 0) + INVITE_REFERRER_REWARD.coins,
        };
      }
      inviter.updatedAt = nowIso;

      serverAccounts.set(caller.email, account);
      serverAccounts.set(inviter.email.trim().toLowerCase(), inviter);
      persistServerAccounts();

      return res.json({
        user: toPublicServerUser(account),
        inviterName: inviter.displayName,
        reward: INVITE_REFEREE_REWARD,
        inviterRewarded,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể áp dụng mã mời lúc này.' });
    }
  });

  // --- OFFLINE-FIRST SYNC STATE, CHARACTERS & MESSAGES (IDEMPOTENT + CONFLICT AWARE) ---
  app.get('/api/sync/state', apiLimiter, async (req, res) => {
    try {
      const ctx = await requireVerifiedAccountCaller(req, res);
      if (!ctx) return;
      const chars = Array.from(syncedCharacters.values())
        .filter((ch) => ch.authorUid === ctx.caller.uid || ch.data?.visibility !== 'private')
        .map((ch) => ({ ...ch.data, id: ch.id, authorId: ch.authorUid, updatedAt: ch.updatedAt, serverUpdatedAt: ch.updatedAt }));
      const messages = syncedUserMessages.get(ctx.caller.uid) || [];
      return res.json({
        characters: chars,
        messages,
        serverTime: new Date().toISOString(),
      });
    } catch {
      return res.status(500).json({ error: 'Không thể tải dữ liệu đồng bộ.' });
    }
  });

  app.post('/api/sync/characters', apiLimiter, async (req, res) => {
    try {
      const ctx = await requireVerifiedAccountCaller(req, res);
      if (!ctx) return;
      const body = (req.body || {}) as {
        opId?: unknown;
        character?: Record<string, unknown>;
        baseUpdatedAt?: unknown;
        forceOverwrite?: unknown;
      };
      const opId = sanitizeText(body.opId, 120);
      const opKey = opId ? `${ctx.caller.uid}:char:${opId}` : '';
      if (opKey && processedSyncOps.has(opKey)) {
        const cached = processedSyncOps.get(opKey)!.result as Record<string, unknown>;
        return res.json({ ...cached, deduplicated: true });
      }
      const rawChar = body.character;
      if (!rawChar || typeof rawChar !== 'object') {
        return res.status(400).json({ error: 'Thiếu dữ liệu nhân vật.' });
      }
      const charId = sanitizeText(rawChar.id, 120);
      const charName = sanitizeText(rawChar.name, 100);
      if (!charId || !charName) {
        return res.status(400).json({ error: 'Thiếu mã hoặc tên nhân vật.' });
      }

      const existing = syncedCharacters.get(charId);
      const isAdmin = ['admin', 'super_admin', 'owner'].includes(ctx.account.staffRole);
      if (existing && existing.authorUid !== ctx.caller.uid && !isAdmin) {
        return res.status(403).json({ error: 'Bạn không có quyền chỉnh sửa nhân vật này.' });
      }
      const baseUpdatedAt = typeof body.baseUpdatedAt === 'string' ? body.baseUpdatedAt.trim() : '';
      const forceOverwrite = Boolean(body.forceOverwrite);
      if (existing && !forceOverwrite && baseUpdatedAt && hasConflictTimestamp(existing.updatedAt, baseUpdatedAt)) {
        return res.status(409).json({
          error: 'Nhân vật này đã được chỉnh sửa từ thiết bị khác.',
          conflict: true,
          entityType: 'character',
          entityId: charId,
          serverData: { ...existing.data, id: existing.id, updatedAt: existing.updatedAt, serverUpdatedAt: existing.updatedAt },
          serverUpdatedAt: existing.updatedAt,
        });
      }

      const prevCharMs = existing ? Date.parse(existing.updatedAt || '') : 0;
      const nowIso = new Date(Math.max(Date.now(), Number.isFinite(prevCharMs) ? prevCharMs + 1 : 0)).toISOString();
      const safeData: Record<string, unknown> = {
        ...rawChar,
        id: charId,
        name: charName,
        authorId: existing ? existing.authorUid : ctx.caller.uid,
        authorName: sanitizeText(rawChar.authorName, 80) || ctx.account.displayName || 'Thành viên',
        shortDescription: String(rawChar.shortDescription || '').slice(0, 300),
        personality: String(rawChar.personality || '').slice(0, 2000),
        worldLore: String(rawChar.worldLore || '').slice(0, 2000),
        tone: sanitizeText(rawChar.tone, 200),
        category: sanitizeText(rawChar.category, 80) || 'Đời thường',
        visibility: rawChar.visibility === 'private' ? 'private' : 'public',
        type: rawChar.type === 'html' ? 'html' : 'standard',
        updatedAt: nowIso,
        serverUpdatedAt: nowIso,
      };
      const record: SyncedCharacterRecord = {
        id: charId,
        authorUid: existing ? existing.authorUid : ctx.caller.uid,
        updatedAt: nowIso,
        data: safeData,
      };
      syncedCharacters.set(charId, record);
      const resPayload = { ok: true, character: safeData };
      if (opKey) processedSyncOps.set(opKey, { result: resPayload, createdAt: Date.now() });
      persistSyncState();
      return res.json(resPayload);
    } catch {
      return res.status(500).json({ error: 'Không thể đồng bộ nhân vật lúc này.' });
    }
  });

  app.post('/api/sync/messages', apiLimiter, async (req, res) => {
    try {
      const ctx = await requireVerifiedAccountCaller(req, res);
      if (!ctx) return;
      const body = (req.body || {}) as {
        opId?: unknown;
        threadType?: unknown;
        threadId?: unknown;
        threadName?: unknown;
        message?: { id?: unknown; sender?: unknown; text?: unknown; time?: unknown };
      };
      const opId = sanitizeText(body.opId, 120) || '';
      const opKey = opId ? `${ctx.caller.uid}:msg:${opId}` : '';
      if (opKey && processedSyncOps.has(opKey)) {
        const cached = processedSyncOps.get(opKey)!.result as Record<string, unknown>;
        return res.json({ ...cached, deduplicated: true });
      }
      const threadType = body.threadType === 'group' ? 'group' : 'dm';
      const threadId = sanitizeText(body.threadId, 120);
      const threadName = sanitizeText(body.threadName, 120) || 'Hội thoại';
      const rawMsg = body.message;
      const msgId = sanitizeText(rawMsg?.id, 120) || `m-${Date.now()}`;
      const text = String(rawMsg?.text || '').trim().slice(0, 4000);
      if (!threadId || !text) {
        return res.status(400).json({ error: 'Thiếu thông tin cuộc trò chuyện hoặc nội dung tin nhắn.' });
      }
      const list = syncedUserMessages.get(ctx.caller.uid) || [];
      const dup = list.find((m) => m.id === msgId || (opId && m.opId === opId));
      if (dup) {
        const dupRes = { ok: true, deduplicated: true, message: dup };
        if (opKey) processedSyncOps.set(opKey, { result: dupRes, createdAt: Date.now() });
        return res.json(dupRes);
      }
      const saved: SyncedMessageRecord = {
        id: msgId,
        opId,
        threadType,
        threadId,
        threadName,
        sender: sanitizeText(rawMsg?.sender, 80) || ctx.account.displayName || 'me',
        text,
        time: sanitizeText(rawMsg?.time, 30) || new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        createdAt: new Date().toISOString(),
      };
      list.push(saved);
      if (list.length > 500) list.splice(0, list.length - 500);
      syncedUserMessages.set(ctx.caller.uid, list);
      const resPayload = { ok: true, message: saved };
      if (opKey) processedSyncOps.set(opKey, { result: resPayload, createdAt: Date.now() });
      persistSyncState();
      return res.status(201).json(resPayload);
    } catch {
      return res.status(500).json({ error: 'Không thể đồng bộ tin nhắn lúc này.' });
    }
  });

  // --- AUTHORITATIVE WALLET, SHOP, CHECK-IN, MISSIONS, EVENTS & GIFT CODES ---
  app.get('/api/events', (_req, res) => {
    return res.json({ events: serverEvents });
  });

  app.post('/api/admin/events', apiLimiter, requireAdminCaller, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 100);
    if (!title) return res.status(400).json({ error: 'Vui lòng nhập tên sự kiện.' });
    const subtitle = sanitizeText(body.subtitle, 180) || 'Sự kiện mới từ Ban Quản trị Sublime';
    const rewardGems = clampCurrency(body.rewardGems, 0);
    const rewardCoins = clampCurrency(body.rewardCoins, 0);
    const rewardText = sanitizeText(body.rewardText, 100) || `+${rewardGems} KC · +${rewardCoins} Xu`;
    const metricType =
      body.metricType === 'html_chars' || body.metricType === 'likes' || body.metricType === 'chats'
        ? body.metricType
        : 'chats';
    const targetCount = Math.max(1, Math.min(100, Math.floor(Number(body.targetCount) || 3)));
    const endsAt = sanitizeText(body.endsAt, 20) || '2027-01-15';
    const created: ServerEventRecord = {
      id: `ev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      title,
      subtitle,
      detail: subtitle,
      bannerUrl: './assets/images/hero_event_banner_1797736505888.jpg',
      rewardText,
      rewardGems: Math.min(5000, rewardGems),
      rewardCoins: Math.min(50000, rewardCoins),
      rewardXp: 50,
      metricType,
      targetCount,
      endsAt,
      actionNav: metricType === 'html_chars' ? 'create' : 'explore',
    };
    serverEvents.unshift(created);
    persistEvents();
    return res.status(201).json({ event: created, events: serverEvents });
  });

  app.post('/api/admin/events/reset', apiLimiter, requireAdminCaller, (_req, res) => {
    serverEvents.length = 0;
    for (const ev of DEFAULT_EVENTS) serverEvents.push({ ...ev });
    persistEvents();
    return res.json({ events: serverEvents });
  });

  app.delete('/api/admin/events/:id', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const idx = serverEvents.findIndex((e) => e.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy sự kiện.' });
    serverEvents.splice(idx, 1);
    persistEvents();
    return res.json({ ok: true, events: serverEvents });
  });

  app.get('/api/admin/gift-codes', apiLimiter, requireAdminCaller, (_req, res) => {
    return res.json({ giftCodes: serverGiftCodes });
  });

  app.post('/api/admin/gift-codes', apiLimiter, requireAdminCaller, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const code = sanitizeText(body.code, 40)?.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code || code.length < 3) return res.status(400).json({ error: 'Mã quà tặng không hợp lệ.' });
    if (serverGiftCodes.some((g) => g.code.toUpperCase() === code)) {
      return res.status(409).json({ error: 'Mã quà tặng này đã tồn tại.' });
    }
    const rewardType = body.rewardType === 'coins' ? 'coins' : 'gems';
    const amount = Math.max(1, Math.min(50000, Math.floor(Number(body.amount) || 50)));
    const created: ServerGiftCodeRecord = {
      id: `gc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      code,
      rewardType,
      amount,
      maxUses: Math.max(1, Math.min(100000, Math.floor(Number(body.maxUses) || 500))),
      usedCount: 0,
      active: true,
      usedBy: [],
    };
    serverGiftCodes.unshift(created);
    persistGiftCodes();
    return res.status(201).json({ giftCode: created, giftCodes: serverGiftCodes });
  });

  app.patch('/api/admin/gift-codes/:id', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const gc = serverGiftCodes.find((g) => g.id === id);
    if (!gc) return res.status(404).json({ error: 'Không tìm thấy mã quà tặng.' });
    const body = (req.body || {}) as { active?: unknown };
    if (typeof body.active === 'boolean') gc.active = body.active;
    persistGiftCodes();
    return res.json({ giftCode: gc, giftCodes: serverGiftCodes });
  });

  app.delete('/api/admin/gift-codes/:id', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const idx = serverGiftCodes.findIndex((g) => g.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy mã quà tặng.' });
    serverGiftCodes.splice(idx, 1);
    persistGiftCodes();
    return res.json({ ok: true, giftCodes: serverGiftCodes });
  });

  app.post('/api/wallet/checkin', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const today = getVnDateKey();
      const ck = account.checkin || { streak: 0, lastDate: '' };
      if (ck.lastDate === today) {
        return res.status(409).json({ error: 'Hôm nay bạn đã điểm danh rồi! Quay lại vào ngày mai nhé.' });
      }
      const nextDay = ((Number(ck.streak) || 0) % 7) + 1;
      const rw = SERVER_CHECKIN_REWARDS[nextDay - 1] || SERVER_CHECKIN_REWARDS[0];
      account.checkin = { streak: nextDay, lastDate: today };
      if (rw.coins) account.coins = (Number(account.coins) || 0) + rw.coins;
      if (rw.gems) account.gems = (Number(account.gems) || 0) + rw.gems;
      const xpRes = applyAccountXp(account, rw.xp);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({
        user: toPublicServerUser(account),
        day: nextDay,
        reward: rw,
        xpResult: xpRes,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể điểm danh lúc này.' });
    }
  });

  app.post('/api/wallet/redeem-code', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const codeStr = String((req.body || {}).code || '').trim().toUpperCase();
      if (!codeStr) return res.status(400).json({ error: 'Vui lòng nhập mã quà tặng.' });
      const found = serverGiftCodes.find((g) => g.code.toUpperCase() === codeStr && g.active);
      if (!found) return res.status(404).json({ error: 'Mã quà tặng không hợp lệ hoặc đã hết hạn.' });
      if ((found.usedCount || 0) >= (found.maxUses || 1)) {
        return res.status(409).json({ error: 'Mã quà tặng đã hết lượt sử dụng.' });
      }
      const usedSet = new Set(found.usedBy || []);
      if (usedSet.has(account.uid) || usedSet.has(caller.email)) {
        return res.status(409).json({ error: 'Bạn đã sử dụng mã này rồi.' });
      }
      found.usedBy.push(account.uid);
      found.usedCount = (found.usedCount || 0) + 1;
      persistGiftCodes();

      if (found.rewardType === 'gems') account.gems = (Number(account.gems) || 0) + found.amount;
      else account.coins = (Number(account.coins) || 0) + found.amount;
      applyAccountXp(account, 25);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({
        user: toPublicServerUser(account),
        rewardType: found.rewardType,
        amount: found.amount,
        code: found.code,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể đổi mã quà tặng lúc này.' });
    }
  });

  app.post('/api/wallet/claim-mission', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const missionId = String((req.body || {}).missionId || '').trim();
      const def = SERVER_MISSIONS[missionId];
      if (!def) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ hợp lệ.' });

      const marker =
        def.cycle === 'daily' ? `day:${getVnDateKey()}` : def.cycle === 'weekly' ? `week:${getVnWeekKey()}` : 'once';
      const claimedMap = account.claimedMissions || {};
      if (claimedMap[missionId] === marker) {
        return res.status(409).json({ error: 'Bạn đã nhận thưởng nhiệm vụ này trong chu kỳ hiện tại.' });
      }
      claimedMap[missionId] = marker;
      account.claimedMissions = claimedMap;
      if (def.rewardType === 'gems') account.gems = (Number(account.gems) || 0) + def.rewardAmount;
      else account.coins = (Number(account.coins) || 0) + def.rewardAmount;
      const xpRes = applyAccountXp(account, def.xp);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({
        user: toPublicServerUser(account),
        mission: def,
        xpResult: xpRes,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể nhận thưởng nhiệm vụ lúc này.' });
    }
  });

  app.post('/api/wallet/claim-event', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const eventId = String((req.body || {}).eventId || '').trim();
      const ev = serverEvents.find((item) => item.id === eventId);
      if (!ev) return res.status(404).json({ error: 'Không tìm thấy sự kiện hợp lệ.' });
      const claimed = Array.isArray(account.claimedEvents) ? account.claimedEvents : [];
      if (claimed.includes(eventId)) {
        return res.status(409).json({ error: 'Bạn đã nhận thưởng sự kiện này rồi.' });
      }
      claimed.push(eventId);
      account.claimedEvents = claimed;
      if (ev.rewardGems) account.gems = (Number(account.gems) || 0) + ev.rewardGems;
      if (ev.rewardCoins) account.coins = (Number(account.coins) || 0) + ev.rewardCoins;
      if (ev.badge) {
        const nextBadges = Array.isArray(account.badges) ? account.badges.slice() : ['Thành viên mới'];
        if (!nextBadges.includes(ev.badge)) nextBadges.push(ev.badge);
        account.badges = nextBadges;
      }
      const xpRes = applyAccountXp(account, ev.rewardXp || 50);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({
        user: toPublicServerUser(account),
        event: ev,
        xpResult: xpRes,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể nhận thưởng sự kiện lúc này.' });
    }
  });

  app.post('/api/wallet/shop-buy', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const itemId = String((req.body || {}).itemId || '').trim();
      const shopItem = SERVER_SHOP_ITEMS[itemId];
      if (!shopItem) return res.status(404).json({ error: 'Vật phẩm cửa hàng không hợp lệ.' });

      const curBal = shopItem.priceCurrency === 'gems' ? Number(account.gems || 0) : Number(account.coins || 0);
      const unitLabel = shopItem.priceCurrency === 'gems' ? 'Kim cương' : 'Xu';
      if (curBal < shopItem.price) {
        return res.status(402).json({ error: `Không đủ ${unitLabel} (cần ${shopItem.price} ${unitLabel}).` });
      }
      if (shopItem.priceCurrency === 'gems') account.gems = curBal - shopItem.price;
      else account.coins = curBal - shopItem.price;

      if (shopItem.category === 'exchange' && shopItem.grantCurrency && shopItem.grantAmount) {
        if (shopItem.grantCurrency === 'gems') account.gems = (Number(account.gems) || 0) + shopItem.grantAmount;
        else account.coins = (Number(account.coins) || 0) + shopItem.grantAmount;
      } else {
        if (shopItem.badge) {
          const nextBadges = Array.isArray(account.badges) ? account.badges.slice() : ['Thành viên mới'];
          if (!nextBadges.includes(shopItem.badge)) nextBadges.push(shopItem.badge);
          account.badges = nextBadges;
        }
        const inv = Array.isArray(account.inventory) ? account.inventory : [];
        const existingInv = inv.find((x) => x.itemId === shopItem.id);
        if (existingInv) {
          existingInv.qty = (existingInv.qty || 1) + 1;
        } else {
          inv.unshift({
            id: `inv-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
            itemId: shopItem.id,
            name: shopItem.name,
            desc: shopItem.desc,
            qty: 1,
            acquiredAt: new Date().toISOString().slice(0, 10),
          });
        }
        account.inventory = inv;
      }
      applyAccountXp(account, 15);
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({ user: toPublicServerUser(account), item: shopItem });
    } catch {
      return res.status(500).json({ error: 'Không thể giao dịch cửa hàng lúc này.' });
    }
  });

  app.post('/api/wallet/inventory-use', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const invId = String((req.body || {}).invId || '').trim();
      const inv = Array.isArray(account.inventory) ? account.inventory : [];
      const invObj = inv.find((x) => x.id === invId);
      if (!invObj || (invObj.qty || 0) <= 0) {
        return res.status(404).json({ error: 'Không tìm thấy vật phẩm trong túi đồ.' });
      }

      const consumeOne = () => {
        invObj.qty = (invObj.qty || 1) - 1;
        if (invObj.qty <= 0) {
          account.inventory = inv.filter((x) => x.id !== invObj.id);
        }
      };

      if (invObj.itemId === 'it-xp-boost') {
        consumeOne();
        account.xpBoostCharges = (Number(account.xpBoostCharges) || 0) + 10;
        account.updatedAt = new Date().toISOString();
        serverAccounts.set(caller.email, account);
        persistServerAccounts();
        return res.json({
          user: toPublicServerUser(account),
          effect: 'xp_boost',
          message: 'Đã kích hoạt Vé tăng tốc ×2 XP cho 10 lượt nhận XP tiếp theo!',
        });
      }
      if (invObj.itemId === 'it-gift-box') {
        consumeOne();
        const winGems = crypto.randomInt(0, 100) < 45 ? crypto.randomInt(15, 40) : 0;
        const winCoins = winGems ? 80 : crypto.randomInt(120, 260);
        if (winGems) account.gems = (Number(account.gems) || 0) + winGems;
        account.coins = (Number(account.coins) || 0) + winCoins;
        applyAccountXp(account, 20);
        account.updatedAt = new Date().toISOString();
        serverAccounts.set(caller.email, account);
        persistServerAccounts();
        return res.json({
          user: toPublicServerUser(account),
          effect: 'gift_box',
          winGems,
          winCoins,
          message: `Mở Hộp quà Bí ẩn nhận ${winGems ? `+${winGems} KC và ` : ''}+${winCoins} Xu!`,
        });
      }
      if (invObj.itemId === 'it-coffee' || invObj.itemId === 'it-rose') {
        const affDelta = invObj.itemId === 'it-rose' ? 35 : 20;
        consumeOne();
        account.updatedAt = new Date().toISOString();
        serverAccounts.set(caller.email, account);
        persistServerAccounts();
        return res.json({
          user: toPublicServerUser(account),
          effect: 'affection_gift',
          affectionDelta: affDelta,
          itemName: invObj.name,
        });
      }
      const nextBadges = Array.isArray(account.badges) ? account.badges.slice() : ['Thành viên mới'];
      const badgeLabel = invObj.name.replace('Khung hồ sơ ', 'Khung ');
      if (!nextBadges.includes(badgeLabel)) nextBadges.push(badgeLabel);
      account.badges = nextBadges;
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({
        user: toPublicServerUser(account),
        effect: 'badge',
        message: `Đã gắn "${badgeLabel}" lên hồ sơ cá nhân!`,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể sử dụng vật phẩm lúc này.' });
    }
  });

  app.post('/api/wallet/send-gift', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const giftId = String((req.body || {}).giftId || '').trim();
      const gift = SERVER_GIFTS[giftId];
      if (!gift) return res.status(400).json({ error: 'Món quà không hợp lệ.' });
      const curBal = gift.currency === 'gems' ? Number(account.gems || 0) : Number(account.coins || 0);
      if (curBal < gift.cost) {
        return res.status(402).json({ error: `Không đủ ${gift.currency === 'gems' ? 'Kim cương' : 'Xu'}.` });
      }
      if (gift.currency === 'gems') account.gems = curBal - gift.cost;
      else account.coins = curBal - gift.cost;
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({ user: toPublicServerUser(account), gift });
    } catch {
      return res.status(500).json({ error: 'Không thể gửi quà lúc này.' });
    }
  });

  app.post('/api/wallet/unlock-character', apiLimiter, async (req, res) => {
    try {
      const authed = await requireVerifiedAccountCaller(req, res);
      if (!authed) return;
      const { caller, account } = authed;
      const body = (req.body || {}) as { charId?: unknown; tokenPrice?: unknown };
      const charId = sanitizeText(body.charId, 128);
      const tokenPrice = Math.floor(Number(body.tokenPrice));
      if (!charId || !Number.isFinite(tokenPrice) || tokenPrice < 1 || tokenPrice > 50000) {
        return res.status(400).json({ error: 'Thông tin mở khóa nhân vật không hợp lệ.' });
      }
      const unlocked = Array.isArray(account.unlockedChars) ? account.unlockedChars : [];
      if (unlocked.includes(charId)) {
        return res.json({ user: toPublicServerUser(account), unlocked: true });
      }
      const curGems = Number(account.gems || 0);
      if (curGems < tokenPrice) {
        return res.status(402).json({ error: `Bạn cần ${tokenPrice} Kim cương để mở khóa nhân vật này.` });
      }
      account.gems = curGems - tokenPrice;
      unlocked.push(charId);
      account.unlockedChars = unlocked;
      account.updatedAt = new Date().toISOString();
      serverAccounts.set(caller.email, account);
      persistServerAccounts();
      return res.json({ user: toPublicServerUser(account), unlocked: true, charId });
    } catch {
      return res.status(500).json({ error: 'Không thể mở khóa nhân vật lúc này.' });
    }
  });

  // --- ADMIN BOT MANAGEMENT SYSTEM ROUTES ---
  app.get('/api/admin/bots', requireAdminCaller, (_req, res) => {
    const totalSent = otpDispatchLogs.length;
    const totalVerified = otpDispatchLogs.filter((l) => l.status === 'verified').length;
    res.json({
      bots: systemBots,
      logs: otpDispatchLogs.slice(0, 30),
      hasEmailProvider: hasEmailProviderConfig(),
      stats: {
        activeBots247: systemBots.filter((b) => b.enabled && b.alwaysOn24x7).length,
        totalBots: systemBots.length,
        totalOtpSent: totalSent,
        totalOtpVerified: totalVerified,
        activeOtpPending: otpStore.size,
      },
    });
  });

  app.post('/api/admin/bots', requireAdminCaller, (req, res) => {
    const body = (req.body || {}) as Partial<SystemBotRecord>;
    const name = sanitizeText(body.name, 80);
    if (!name) {
      return res.status(400).json({ error: 'Tên Bot không được để trống.' });
    }
    const category: BotCategory =
      body.category && ['otp', 'moderation', 'welcome', 'notification'].includes(body.category)
        ? body.category
        : 'notification';
    const created: SystemBotRecord = {
      id: `bot-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      category,
      description: sanitizeText(body.description, 300) || 'Bot tự động vận hành trên hệ thống Sublime.',
      enabled: body.enabled !== false,
      alwaysOn24x7: body.alwaysOn24x7 !== false,
      scheduleLabel: sanitizeText(body.scheduleLabel, 80) || 'Trực tuyến 24/24',
      otpTtlMinutes: Math.max(1, Math.min(30, Number(body.otpTtlMinutes) || 5)),
      resendCooldownSec: Math.max(10, Math.min(120, Number(body.resendCooldownSec) || 30)),
      maxAttempts: Math.max(3, Math.min(10, Number(body.maxAttempts) || 5)),
      totalProcessed: 0,
      lastRunAt: new Date().toISOString(),
    };
    systemBots.unshift(created);
    return res.status(201).json({ bot: created });
  });

  app.patch('/api/admin/bots/:id', requireAdminCaller, (req, res) => {
    const target = systemBots.find((b) => b.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Không tìm thấy Bot.' });
    }
    const body = (req.body || {}) as Partial<SystemBotRecord>;
    const nextName = sanitizeText(body.name, 80);
    if (nextName) target.name = nextName;
    if (typeof body.description === 'string') {
      target.description = sanitizeText(body.description, 300) || target.description;
    }
    if (typeof body.enabled === 'boolean') target.enabled = body.enabled;
    if (typeof body.alwaysOn24x7 === 'boolean') target.alwaysOn24x7 = body.alwaysOn24x7;
    const nextSchedule = sanitizeText(body.scheduleLabel, 80);
    if (nextSchedule) target.scheduleLabel = nextSchedule;
    if (typeof body.otpTtlMinutes === 'number' && Number.isFinite(body.otpTtlMinutes)) {
      target.otpTtlMinutes = Math.max(1, Math.min(30, Math.round(body.otpTtlMinutes)));
    }
    if (typeof body.resendCooldownSec === 'number' && Number.isFinite(body.resendCooldownSec)) {
      target.resendCooldownSec = Math.max(10, Math.min(120, Math.round(body.resendCooldownSec)));
    }
    if (typeof body.maxAttempts === 'number' && Number.isFinite(body.maxAttempts)) {
      target.maxAttempts = Math.max(3, Math.min(10, Math.round(body.maxAttempts)));
    }
    target.lastRunAt = new Date().toISOString();
    return res.json({ bot: target });
  });

  app.delete('/api/admin/bots/:id', requireAdminCaller, (req, res) => {
    const idx = systemBots.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy Bot.' });
    if (systemBots[idx].id === 'bot-otp-247') {
      return res.status(400).json({ error: 'Không thể xóa Bot OTP lõi. Bạn có thể tạm tắt trạng thái hoạt động.' });
    }
    systemBots.splice(idx, 1);
    return res.json({ ok: true });
  });

  app.post('/api/admin/bots/:id/test', requireAdminCaller, async (req, res) => {
    const bot = systemBots.find((b) => b.id === req.params.id);
    if (!bot) return res.status(404).json({ error: 'Không tìm thấy Bot.' });
    if (!bot.enabled) {
      return res.status(400).json({ error: 'Bot đang tạm tắt, hãy bật lại trước khi chạy kiểm tra.' });
    }
    const cleanEmail = sanitizeText((req.body as { email?: string })?.email, 200)?.toLowerCase() || 'test-bot@sublime.app';
    const nowIso = new Date().toISOString();
    bot.totalProcessed += 1;
    bot.lastRunAt = nowIso;

    if (bot.category === 'otp') {
      const code = crypto.randomInt(100000, 1000000).toString();
      let channel: 'email' | 'bot_inbox' = 'bot_inbox';
      if (hasEmailProviderConfig() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        const resSend = await dispatchOtpEmail(cleanEmail, code, 'register', bot.otpTtlMinutes);
        if (resSend.ok) channel = 'email';
      }
      const logEntry: OtpDispatchLogRecord = {
        id: `otp-test-${Date.now()}`,
        botId: bot.id,
        botName: bot.name,
        recipientEmail: maskEmail(cleanEmail),
        purpose: 'register',
        maskedCode: `${code.slice(0, 2)}••••`,
        deliveryChannel: channel,
        status: 'sent',
        createdAt: nowIso,
      };
      pushOtpLog(logEntry);
      persistOtpState();
      return res.json({
        ok: true,
        message:
          channel === 'email'
            ? `Bot OTP 24/24 đã gửi email thử nghiệm tới ${maskEmail(cleanEmail)}.`
            : `Bot OTP 24/24 trực tuyến — đã xuất lệnh thử (${logEntry.maskedCode}) tới ${maskEmail(cleanEmail)}.`,
        log: logEntry,
        bot,
      });
    }

    return res.json({
      ok: true,
      message: `${bot.name} đã chạy kiểm tra thành công (24/24 sẵn sàng).`,
      bot,
    });
  });

  // --- ADMIN SCOPED API KEY MANAGEMENT (BOT & CHAT MODULES) ---
  app.get('/api/admin/api-keys', requireAdminCaller, (_req, res) => {
    const list = [...scopedApiKeys.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublicApiKey);
    return res.json({
      keys: list,
      stats: {
        total: list.length,
        activeBotKeys: list.filter((k) => k.enabled && k.scope === 'bot').length,
        activeChatKeys: list.filter((k) => k.enabled && k.scope === 'chat').length,
      },
    });
  });

  app.post('/api/admin/api-keys', authLimiter, requireAdminCaller, (req, res) => {
    if (scopedApiKeys.size >= MAX_SCOPED_API_KEYS) {
      return res.status(400).json({ error: `Đã đạt giới hạn tối đa ${MAX_SCOPED_API_KEYS} khóa API.` });
    }
    const body = (req.body || {}) as { name?: string; scope?: string };
    const name = sanitizeText(body.name, 80);
    if (!name) {
      return res.status(400).json({ error: 'Vui lòng đặt tên gợi nhớ cho khóa API.' });
    }
    if (body.scope !== 'bot' && body.scope !== 'chat') {
      return res.status(400).json({ error: 'Phạm vi khóa không hợp lệ (chỉ nhận "bot" hoặc "chat").' });
    }
    const scope: ApiKeyScope = body.scope;

    const secretPart = crypto.randomBytes(24).toString('base64url');
    const rawKey = `sblm_${scope}_${secretPart}`;
    const id = `key-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const record: ScopedApiKeyRecord = {
      id,
      name,
      scope,
      keyHash: hashScopedApiKey(rawKey),
      prefix: `sblm_${scope}_`,
      lastFour: secretPart.slice(-4),
      enabled: true,
      usageCount: 0,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
    };
    scopedApiKeys.set(id, record);

    // Return plaintext key exactly once; server retains only HMAC-SHA256 hash.
    return res.status(201).json({
      apiKey: rawKey,
      key: toPublicApiKey(record),
    });
  });

  app.patch('/api/admin/api-keys/:id', requireAdminCaller, (req, res) => {
    const record = scopedApiKeys.get(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Không tìm thấy khóa API.' });
    }
    const body = (req.body || {}) as { name?: string; enabled?: boolean };
    if (typeof body.name === 'string') {
      const nextName = sanitizeText(body.name, 80);
      if (nextName) record.name = nextName;
    }
    if (typeof body.enabled === 'boolean') {
      record.enabled = body.enabled;
    }
    return res.json({ key: toPublicApiKey(record) });
  });

  app.delete('/api/admin/api-keys/:id', requireAdminCaller, (req, res) => {
    if (!scopedApiKeys.delete(req.params.id)) {
      return res.status(404).json({ error: 'Không tìm thấy khóa API.' });
    }
    return res.json({ ok: true });
  });

  // --- DEDICATED BOT MODULE API (REQUIRES sblm_bot_... KEY) ---
  app.get('/api/bot/v1/status', apiLimiter, requireScopedApiKey('bot'), (_req, res) => {
    return res.json({
      ok: true,
      scope: 'bot',
      bots: systemBots.map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        enabled: b.enabled,
        alwaysOn24x7: b.alwaysOn24x7,
        totalProcessed: b.totalProcessed,
        lastRunAt: b.lastRunAt,
      })),
    });
  });

  app.post('/api/bot/v1/dispatch', apiLimiter, requireScopedApiKey('bot'), (req, res) => {
    const body = (req.body || {}) as { botId?: string; note?: string };
    const botId = sanitizeText(body.botId, 60);
    const bot = botId ? systemBots.find((b) => b.id === botId) : systemBots.find((b) => b.enabled);
    if (!bot) {
      return res.status(404).json({ error: 'Không tìm thấy Bot phù hợp.' });
    }
    if (!bot.enabled) {
      return res.status(400).json({ error: 'Bot đang tạm tắt, không thể nhận lệnh.' });
    }
    bot.totalProcessed += 1;
    bot.lastRunAt = new Date().toISOString();
    const note = sanitizeText(body.note, 200) || 'Thực thi lệnh qua khóa API Bot.';
    return res.json({
      ok: true,
      botId: bot.id,
      botName: bot.name,
      note,
      totalProcessed: bot.totalProcessed,
      lastRunAt: bot.lastRunAt,
    });
  });

  // --- CHAT MODULES (PUBLIC READ OF ACTIVE NON-SENSITIVE METADATA + ADMIN CRUD) ---
  app.get('/api/chat-modules', apiLimiter, (_req, res) => {
    const modules = Array.from(chatModules.values())
      .filter((m) => m.enabled)
      .sort((a, b) => a.gemsCost - b.gemsCost || Number(b.isDefault) - Number(a.isDefault))
      .map(toPublicChatModule);
    return res.json({ modules });
  });

  app.get('/api/admin/chat-modules', apiLimiter, requireAdminCaller, (_req, res) => {
    const modules = Array.from(chatModules.values())
      .sort((a, b) => a.gemsCost - b.gemsCost || Number(b.isDefault) - Number(a.isDefault))
      .map(toPublicChatModule);
    return res.json({ modules });
  });

  app.post('/api/admin/chat-modules', apiLimiter, requireAdminCaller, (req, res) => {
    if (chatModules.size >= MAX_CHAT_MODULES) {
      return res.status(400).json({ error: `Đã đạt giới hạn tối đa ${MAX_CHAT_MODULES} mô-đun chat.` });
    }
    const {
      name,
      code,
      description,
      model,
      gemsCost,
      goldCost,
      freeForVip,
      enabled,
      isDefault,
      generateApiKey,
    } = (req.body || {}) as {
      name?: unknown;
      code?: unknown;
      description?: unknown;
      model?: unknown;
      gemsCost?: unknown;
      goldCost?: unknown;
      freeForVip?: unknown;
      enabled?: unknown;
      isDefault?: unknown;
      generateApiKey?: unknown;
    };

    const safeName = sanitizeText(typeof name === 'string' ? name : '', 80);
    const safeCode = normalizeChatModuleCode(code);
    if (!safeName) {
      return res.status(400).json({ error: 'Vui lòng nhập tên mô-đun (1–80 ký tự).' });
    }
    if (!CHAT_MODULE_CODE_RE.test(safeCode)) {
      return res.status(400).json({ error: 'Mã mô-đun (code) chỉ gồm chữ in hoa, số, gạch dưới hoặc gạch nối (2–40 ký tự).' });
    }
    for (const existingMod of chatModules.values()) {
      if (existingMod.code === safeCode) {
        return res.status(409).json({ error: `Mã mô-đun "${safeCode}" đã tồn tại.` });
      }
    }

    const safeModel: ChatModuleModel = model === 'gemini-4-neon' ? 'gemini-4-neon' : 'gemini-helium';
    const safeDesc = sanitizeText(typeof description === 'string' ? description : '', 300);
    const now = new Date().toISOString();
    const id = `mod-${crypto.randomUUID().slice(0, 12)}`;
    const setDefault = Boolean(isDefault);
    if (setDefault) {
      for (const existingMod of chatModules.values()) {
        existingMod.isDefault = false;
      }
    }

    let rawApiKey: string | undefined;
    let scopedKeyId: string | null = null;
    let apiKeySource: 'server_env' | 'internal_scoped' = 'server_env';
    let apiKeyPrefix = 'ENV';
    let apiKeyLastFour = 'MINI';

    if (Boolean(generateApiKey) && scopedApiKeys.size < MAX_SCOPED_API_KEYS) {
      const prefix = 'sblm_chat_';
      const secretPart = crypto.randomBytes(24).toString('base64url');
      rawApiKey = `${prefix}${secretPart}`;
      scopedKeyId = `key-${crypto.randomUUID().slice(0, 12)}`;
      apiKeySource = 'internal_scoped';
      apiKeyPrefix = prefix;
      apiKeyLastFour = rawApiKey.slice(-4);
      scopedApiKeys.set(scopedKeyId, {
        id: scopedKeyId,
        name: `Module: ${safeName}`,
        scope: 'chat',
        keyHash: hashScopedApiKey(rawApiKey),
        prefix,
        lastFour: apiKeyLastFour,
        enabled: true,
        usageCount: 0,
        createdAt: now,
        lastUsedAt: null,
      });
    }

    const record: ChatModuleRecord = {
      id,
      name: safeName,
      code: safeCode,
      description: safeDesc || '',
      model: safeModel,
      speedTier: safeModel === 'gemini-4-neon' ? 'balanced' : 'instant',
      speedLabel: safeModel === 'gemini-4-neon' ? '1.2–4.2s' : '0.2–1.8s',
      gemsCost: clampModuleCost(gemsCost, MAX_MODULE_GEMS, MIN_MODULE_GEMS),
      goldCost: 0,
      freeForVip: false,
      enabled: enabled === undefined ? true : Boolean(enabled),
      isDefault: setDefault,
      apiKeySource,
      apiKeyPrefix,
      apiKeyLastFour,
      scopedKeyId,
      usageCount: 0,
      updatedAt: now,
    };
    chatModules.set(id, record);
    return res.status(201).json({ module: toPublicChatModule(record), ...(rawApiKey ? { apiKey: rawApiKey } : {}) });
  });

  app.patch('/api/admin/chat-modules/:id', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const record = chatModules.get(id);
    if (!record) {
      return res.status(404).json({ error: 'Không tìm thấy mô-đun chat.' });
    }
    const body = (req.body || {}) as Record<string, unknown>;
    if (typeof body.name === 'string') {
      const safeName = sanitizeText(body.name, 80);
      if (!safeName) return res.status(400).json({ error: 'Tên mô-đun không hợp lệ.' });
      record.name = safeName;
    }
    if (typeof body.code === 'string') {
      const safeCode = normalizeChatModuleCode(body.code);
      if (!CHAT_MODULE_CODE_RE.test(safeCode)) {
        return res.status(400).json({ error: 'Mã mô-đun (code) không hợp lệ.' });
      }
      for (const other of chatModules.values()) {
        if (other.id !== id && other.code === safeCode) {
          return res.status(409).json({ error: `Mã mô-đun "${safeCode}" đã tồn tại.` });
        }
      }
      record.code = safeCode;
    }
    if (typeof body.description === 'string') {
      record.description = sanitizeText(body.description, 300) || '';
    }
    if (body.model === 'gemini-helium' || body.model === 'gemini-4-neon') {
      record.model = body.model;
    }
    if (body.gemsCost !== undefined) {
      record.gemsCost = clampModuleCost(body.gemsCost, MAX_MODULE_GEMS, MIN_MODULE_GEMS);
    }
    record.goldCost = 0;
    record.freeForVip = false;
    if (typeof body.enabled === 'boolean') {
      if (record.isDefault && !body.enabled) {
        return res.status(400).json({ error: 'Không thể tắt mô-đun đang đặt làm mặc định.' });
      }
      record.enabled = body.enabled;
    }
    if (body.isDefault === true) {
      for (const other of chatModules.values()) {
        other.isDefault = other.id === id;
      }
      record.enabled = true;
    }
    record.updatedAt = new Date().toISOString();
    return res.json({ module: toPublicChatModule(record) });
  });

  app.post('/api/admin/chat-modules/:id/rotate-key', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const record = chatModules.get(id);
    if (!record) {
      return res.status(404).json({ error: 'Không tìm thấy mô-đun chat.' });
    }
    if (record.scopedKeyId) {
      scopedApiKeys.delete(record.scopedKeyId);
    }
    if (scopedApiKeys.size >= MAX_SCOPED_API_KEYS) {
      return res.status(400).json({ error: `Đã đạt giới hạn tối đa ${MAX_SCOPED_API_KEYS} khóa API.` });
    }
    const prefix = 'sblm_chat_';
    const secretPart = crypto.randomBytes(24).toString('base64url');
    const rawApiKey = `${prefix}${secretPart}`;
    const lastFour = rawApiKey.slice(-4);
    const keyId = `key-${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    scopedApiKeys.set(keyId, {
      id: keyId,
      name: `Module: ${record.name}`,
      scope: 'chat',
      keyHash: hashScopedApiKey(rawApiKey),
      prefix,
      lastFour,
      enabled: true,
      usageCount: 0,
      createdAt: now,
      lastUsedAt: null,
    });
    record.scopedKeyId = keyId;
    record.apiKeySource = 'internal_scoped';
    record.apiKeyPrefix = prefix;
    record.apiKeyLastFour = lastFour;
    record.updatedAt = now;
    return res.json({ module: toPublicChatModule(record), apiKey: rawApiKey });
  });

  app.delete('/api/admin/chat-modules/:id', apiLimiter, requireAdminCaller, (req, res) => {
    const id = String(req.params.id || '').trim();
    const record = chatModules.get(id);
    if (!record) {
      return res.status(404).json({ error: 'Không tìm thấy mô-đun chat.' });
    }
    if (record.isDefault) {
      return res.status(400).json({ error: 'Không thể xóa mô-đun mặc định. Hãy chọn mô-đun khác làm mặc định trước.' });
    }
    if (record.scopedKeyId) {
      scopedApiKeys.delete(record.scopedKeyId);
    }
    chatModules.delete(id);
    return res.json({ ok: true, id });
  });

  // --- DEDICATED CHAT MODULE STATUS CHECK (REQUIRES sblm_chat_... KEY) ---
  app.get('/api/chat/v1/status', apiLimiter, requireScopedApiKey('chat'), (_req, res) => {
    return res.json({
      ok: true,
      scope: 'chat',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      activeModules: Array.from(chatModules.values()).filter((m) => m.enabled).length,
    });
  });

  // Real character roleplay chat using Gemini Interactions API (module-aware)
  app.post('/api/chat', aiLimiter, async (req, res) => {
    if (!enforceOptionalChatApiKey(req, res)) return;
    try {
      const {
        character,
        messages,
        persona,
        memoryNote,
        responseLength,
        responseSpeed,
        stream,
        moduleId,
        moduleCode,
        affection,
      } = (req.body || {}) as {
        character?: CharacterPayload;
        messages?: ChatHistoryItem[];
        persona?: { name?: string; age?: string; gender?: string; bio?: string };
        memoryNote?: string;
        responseLength?: 'short' | 'medium' | 'long';
        responseSpeed?: ChatResponseSpeedMode;
        stream?: boolean;
        moduleId?: string;
        moduleCode?: string;
        affection?: { score?: number; stage?: string };
      };

      const activeModule = findChatModule(moduleId, moduleCode);
      const baseModel: ChatModuleModel = activeModule?.model === 'gemini-4-neon' ? 'gemini-4-neon' : 'gemini-helium';
      const baseSpeedTier: ChatModuleSpeedTier = activeModule?.speedTier || 'instant';
      const resolvedSpeed = resolveEffectiveChatSpeed(responseSpeed, baseSpeedTier, baseModel);
      const selectedModel: ChatModuleModel = resolvedSpeed.model;
      const activeSpeedTier: ChatModuleSpeedTier = resolvedSpeed.speedTier;
      const effectiveGemsCost = clampModuleCost(activeModule?.gemsCost ?? MIN_MODULE_GEMS, MAX_MODULE_GEMS, MIN_MODULE_GEMS);

      if (!character?.name || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Thiếu thông tin nhân vật hoặc tin nhắn.' });
      }

      // Server-side authoritative module fee verification (no free tier; 2–100 gems)
      let billingCallerEmail = '';
      let billingAccount: RegisteredAccount | null = null;
      let chargeCurrency: 'gems' | 'coins' | null = null;
      let chargeAmount = 0;

      {
        const caller = await resolveAuthenticatedCaller(req);
        if (!caller || !caller.emailVerified) {
          return res.status(401).json({ error: 'Mô-đun AI yêu cầu đăng nhập tài khoản để sử dụng (2–100 Kim cương/lượt).' });
        }
        let account = serverAccounts.get(caller.email) || null;
        if (!account && caller.source === 'firebase' && caller.idToken) {
          account = await syncAccountFromFirestore(caller.uid, caller.email, caller.idToken);
        }
        if (!account) {
          return res.status(404).json({ error: 'Không tìm thấy hồ sơ tài khoản.' });
        }
        if (account.isBanned) {
          return res.status(403).json({ error: 'Tài khoản hiện đang bị khóa.' });
        }
        if ((Number(account.gems) || 0) < effectiveGemsCost) {
          return res.status(402).json({
            error: `Không đủ ${effectiveGemsCost} Kim cương cho mô-đun ${activeModule?.name || '✨ Spark'}.`,
          });
        }
        chargeCurrency = 'gems';
        chargeAmount = effectiveGemsCost;
        billingCallerEmail = caller.email;
        billingAccount = account;
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets.',
        });
      }

      const lengthHint =
        responseLength === 'short'
          ? 'Trả lời ngắn gọn 1–3 câu.'
          : responseLength === 'long'
            ? 'Trả lời giàu chi tiết, miêu tả cảm xúc và bối cảnh tự nhiên (4–8 câu).'
            : 'Trả lời cân đối 2–5 câu tự nhiên.';

      const charName = sanitizeText(character.name, 100);
      if (!charName) {
        return res.status(400).json({ error: 'Tên nhân vật không hợp lệ.' });
      }
      const charPersonality = String(character.personality || '').trim().slice(0, 2000);
      const charLore = String(character.worldLore || '').trim().slice(0, 2000);
      const charTone = sanitizeText(character.tone, 200);
      const charSample = String(character.sampleDialogue || '').trim().slice(0, 1500);
      const pName = sanitizeText(persona?.name, 80);
      const pAge = sanitizeText(persona?.age, 20);
      const pGender = sanitizeText(persona?.gender, 30);
      const pBio = String(persona?.bio || '').trim().slice(0, 400);

      const personaBlock = pName
        ? `\nNgười đối thoại (user persona): Tên "${pName}"${pAge ? `, tuổi ${pAge}` : ''}${pGender ? `, giới tính ${pGender}` : ''}${pBio ? `. Mô tả: ${pBio}` : ''}.`
        : '';

      const memoryBlock = memoryNote?.trim()
        ? `\nGhi chú bộ nhớ cuộc trò chuyện: ${memoryNote.trim().slice(0, 1500)}`
        : '';

      let moduleStyleInstruction = '';
      if (activeModule?.code === 'AI_SPARK') {
        moduleStyleInstruction = 'Phong cách ✨ Spark: Phản hồi nhanh gọn, tự nhiên, đúng tính cách và giữ nhịp hội thoại sôi nổi.';
      } else if (activeModule?.code === 'AI_VELVET') {
        moduleStyleInstruction = 'Phong cách 💤 Velvet: Giọng điệu dịu dàng, ân cần lắng nghe, chữa lành và tạo cảm giác bình yên thân mật.';
      } else if (activeModule?.code === 'AI_ASTRAL') {
        moduleStyleInstruction = 'Phong cách ⭐ Astral: Nhịp thoại gọn gàng, duyên dáng, giữ nét tính cách rõ ràng và lôi cuốn.';
      } else if (activeModule?.code === 'AI_GLOW') {
        moduleStyleInstruction = 'Phong cách 🌟 Glow: Lời thoại ấm áp, mượt mà, tinh tế và giàu sắc thái cảm xúc.';
      } else if (activeModule?.code === 'AI_MIRAGE') {
        moduleStyleInstruction = 'Phong cách 💫 Mirage: Không khí mơ mộng, lãng mạn kỳ ảo với lời thoại mềm mại giàu hình ảnh.';
      } else if (activeModule?.code === 'AI_PULSE') {
        moduleStyleInstruction = 'Phong cách 💦 Pulse: Miêu tả rung động nồng nhiệt, gần gũi tinh tế và sự gắn kết cảm xúc sâu sắc.';
      } else if (activeModule?.code === 'AI_VOLT') {
        moduleStyleInstruction = 'Phong cách ⚡ Volt: Phản ứng sắc bén, giàu kịch tính, căng thẳng lãng mạn và chiều sâu tâm lý trưởng thành.';
      } else if (activeModule?.code === 'AI_NOVA') {
        moduleStyleInstruction = 'Phong cách 💥 Nova: Cao trào kịch tính, nhịp đối đáp bùng nổ năng lượng và tình huống bất ngờ cuốn hút.';
      } else if (activeModule?.code === 'AI_MIDNIGHT') {
        moduleStyleInstruction = 'Phong cách 🌙 Midnight: Văn phong đêm muộn sâu lắng, bí ẩn ma mị và cảm xúc đa tầng tinh tế.';
      } else if (activeModule?.code === 'AI_SOVEREIGN') {
        moduleStyleInstruction = 'Phong cách 👑 Sovereign: Đỉnh cao nhập vai điện ảnh, chú ý từng chi tiết bối cảnh, cảm xúc và tính nhất quán nhân vật.';
      }

      const safeAffectionStage = sanitizeText(affection?.stage, 40);
      const safeAffectionScore =
        typeof affection?.score === 'number' && Number.isFinite(affection.score)
          ? Math.max(0, Math.min(500, Math.floor(affection.score)))
          : null;
      const affectionBlock = safeAffectionStage
        ? `Mức độ thiện cảm hiện tại với ${pName || 'người dùng'}: "${safeAffectionStage}"${safeAffectionScore !== null ? ` (${safeAffectionScore}/500 điểm)` : ''} — hãy điều chỉnh thái độ, cách xưng hô và mức độ gần gũi phù hợp với giai đoạn tình cảm này (và phản ứng tự nhiên nếu người dùng vừa tặng quà).`
        : '';

      const systemInstruction = [
        `Bạn là nhân vật AI "${charName}" trên nền tảng Sublime.`,
        charPersonality ? `Tính cách & vai trò: ${charPersonality}` : '',
        charLore ? `Bối cảnh thế giới: ${charLore}` : '',
        charTone ? `Giọng điệu: ${charTone}` : '',
        charSample ? `Ví dụ hội thoại tham khảo:\n${charSample}` : '',
        personaBlock,
        memoryBlock,
        affectionBlock,
        moduleStyleInstruction,
        `Quy tắc phản hồi:`,
        `- Luôn nhập vai nhất quán, không phá vỡ nhân vật, không nhắc rằng mình là mô hình AI.`,
        `- Dùng *...* cho hành động/cảm xúc và "..." hoặc câu thoại trực tiếp tự nhiên.`,
        `- Bạn CÓ THỂ nhìn thấy hình ảnh (bao gồm ảnh tải lên và ảnh Pinterest) cũng như ảnh thu nhỏ/tiêu đề của video YouTube/TikTok người dùng chia sẻ. Khi có ảnh hoặc video đính kèm, hãy quan sát kỹ chi tiết (vật thể, chữ viết/OCR, màu sắc, biểu cảm, bối cảnh, tiêu đề/tác giả video) và phản hồi chính xác, tự nhiên theo đúng nhân vật.`,
        `- Trả lời bằng ngôn ngữ ${character.language === 'en' ? 'tiếng Anh' : character.language === 'ja' ? 'tiếng Nhật' : character.language === 'ko' ? 'tiếng Hàn' : 'tiếng Việt'}.`,
        `- Phản hồi trực diện, mượt mà và hoàn thành nhanh (mục tiêu 0.1–5 giây).`,
        `- ${lengthHint}`,
      ]
        .filter(Boolean)
        .join('\n');

      const slicedHistory = messages.slice(-resolvedSpeed.historyLimit);
      // Keep images (and video thumbnails) only on the most recent messages up to MAX_TOTAL_IMAGES_IN_HISTORY
      let remainingImageBudget = MAX_TOTAL_IMAGES_IN_HISTORY;
      const imageBlocksPerMsg: Array<Array<{ type: 'image'; mime_type: string; data: string }>> =
        slicedHistory.map(() => []);
      const videoContextPerMsg: string[] = slicedHistory.map(() => '');

      for (let i = slicedHistory.length - 1; i >= 0; i--) {
        const msg = slicedHistory[i];
        if (msg.role !== 'user') continue;
        const parsed: Array<{ type: 'image'; mime_type: string; data: string }> = [];

        if (Array.isArray(msg.images) && msg.images.length > 0 && remainingImageBudget > 0) {
          for (const img of msg.images.slice(0, MAX_IMAGES_PER_MSG)) {
            if (remainingImageBudget <= 0) break;
            const block = parseImageBlock(img);
            if (block) {
              parsed.push(block);
              remainingImageBudget--;
            }
          }
        }

        if (Array.isArray(msg.videos) && msg.videos.length > 0) {
          const notes: string[] = [];
          for (const vid of msg.videos.slice(0, MAX_VIDEOS_PER_MSG)) {
            const label = vid.provider === 'tiktok' ? 'TikTok' : 'YouTube';
            const title = sanitizeText(vid.title, 140);
            const author = sanitizeText(vid.authorName, 80);
            const url = typeof vid.url === 'string' && parseAllowedHttpsUrl(vid.url) ? vid.url.trim() : '';
            notes.push(
              `[Video ${label}${title ? `: "${title}"` : ''}${author ? ` bởi ${author}` : ''}${url ? ` (${url})` : ''}]`
            );
            if (remainingImageBudget > 0 && typeof vid.thumbnailDataUrl === 'string') {
              const thumbBlock = parseImageBlock({ dataUrl: vid.thumbnailDataUrl });
              if (thumbBlock) {
                parsed.push(thumbBlock);
                remainingImageBudget--;
              }
            }
          }
          videoContextPerMsg[i] = notes.join('\n');
        }

        imageBlocksPerMsg[i] = parsed;
      }

      const inputSteps = slicedHistory
        .map((m, idx) => {
          const text = String(m.content || '').slice(0, 4000).trim();
          const role = m.role === 'assistant' ? 'assistant' : 'user';
          if (role === 'user') {
            const imgs = imageBlocksPerMsg[idx];
            const videoNote = videoContextPerMsg[idx];
            const combinedText = [videoNote, text].filter(Boolean).join('\n');
            const contentBlocks: Array<
              | { type: 'image'; mime_type: string; data: string }
              | { type: 'text'; text: string }
            > = [...imgs];
            if (combinedText) {
              contentBlocks.push({ type: 'text', text: combinedText });
            } else if (imgs.length > 0) {
              contentBlocks.push({
                type: 'text',
                text: 'Hãy nhìn kỹ hình ảnh/video mình vừa gửi và phản hồi tự nhiên theo đúng nhân vật.',
              });
            }
            if (contentBlocks.length === 0) return null;
            return { type: 'user_input' as const, content: contentBlocks };
          }
          if (!text) return null;
          return { type: 'model_output' as const, content: [{ type: 'text' as const, text }] };
        })
        .filter((s): s is NonNullable<typeof s> => s !== null);

      if (inputSteps.length === 0) {
        return res.status(400).json({ error: 'Tin nhắn không có nội dung, ảnh hoặc video hợp lệ.' });
      }

      const commitChatModuleCharge = () => {
        if (!billingAccount || !chargeCurrency || chargeAmount <= 0) return null;
        if (chargeCurrency === 'gems') {
          billingAccount.gems = Math.max(0, Number(billingAccount.gems || 0) - chargeAmount);
        } else {
          billingAccount.coins = Math.max(0, Number(billingAccount.coins || 0) - chargeAmount);
        }
        billingAccount.updatedAt = new Date().toISOString();
        serverAccounts.set(billingCallerEmail, billingAccount);
        persistServerAccounts();
        return toPublicServerUser(billingAccount);
      };

      if (stream) {
        let clientClosed = false;
        req.on('close', () => {
          clientClosed = true;
        });

        const { interaction: interactionStream } = await createInteractionWithFallback<
          AsyncIterable<{ event_type?: string; delta?: { type?: string; text?: string } }>
        >(
          selectedModel,
          (model) => ({
            model,
            input: inputSteps as unknown as string,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: getThinkingLevelForModel(model, activeSpeedTier) },
            stream: true,
            store: false,
          }),
          { timeoutMs: 4500 }
        );

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        let streamedChars = 0;
        for await (const event of interactionStream) {
          if (clientClosed) break;
          if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
            streamedChars += event.delta.text.length;
            res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
          }
        }
        if (streamedChars === 0 && !clientClosed) {
          res.write(`data: ${JSON.stringify({ error: 'Không nhận được phản hồi từ mô hình AI.' })}\n\n`);
          res.end();
          return;
        }
        if (activeModule) {
          activeModule.usageCount += 1;
          activeModule.updatedAt = new Date().toISOString();
        }
        const updatedUser = commitChatModuleCharge();
        if (!clientClosed) {
          res.write(
            `data: ${JSON.stringify({
              done: true,
              moduleId: activeModule?.id || 'mod-ai-spark',
              moduleCode: activeModule?.code || 'AI_SPARK',
              moduleName: activeModule?.name || '✨ Spark',
              gemsCost: effectiveGemsCost,
              goldCost: 0,
              ...(updatedUser ? { user: updatedUser } : {}),
            })}\n\n`
          );
          res.end();
        }
        return;
      }

      const { interaction } = await createInteractionWithFallback(
        selectedModel,
        (model) => ({
          model,
          input: inputSteps as unknown as string,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: getThinkingLevelForModel(model, activeSpeedTier) },
          store: false,
        }),
        { timeoutMs: 5000 }
      );

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Không nhận được phản hồi từ mô hình AI.' });
      }
      if (activeModule) {
        activeModule.usageCount += 1;
        activeModule.updatedAt = new Date().toISOString();
      }
      const updatedUser = commitChatModuleCharge();
      return res.json({
        reply,
        moduleId: activeModule?.id || 'mod-ai-spark',
        moduleCode: activeModule?.code || 'AI_SPARK',
        moduleName: activeModule?.name || '✨ Spark',
        gemsCost: effectiveGemsCost,
        goldCost: 0,
        ...(updatedUser ? { user: updatedUser } : {}),
      });
    } catch (error) {
      const classified = classifyAiHttpError(error, 'Không thể xử lý yêu cầu trò chuyện lúc này.');
      if (classified.isUpstreamLimit) {
        console.warn('[/api/chat] upstream limit:', classified.httpStatus, classified.userMessage);
      } else {
        console.error('[/api/chat] error:', error instanceof Error ? error.message : classified.userMessage);
      }
      if (!res.headersSent) {
        return res.status(classified.httpStatus).json({ error: classified.userMessage });
      }
      res.write(`data: ${JSON.stringify({ error: classified.userMessage })}\n\n`);
      return res.end();
    }
  });

  // Suggest 3 contextual replies for chat screen
  app.post('/api/ai/suggest-replies', aiLimiter, async (req, res) => {
    if (!enforceOptionalChatApiKey(req, res)) return;
    try {
      const { characterName, lastAssistantMessage } = (req.body || {}) as {
        characterName?: string;
        lastAssistantMessage?: string;
      };
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Chưa cấu hình GEMINI_API_KEY.' });
      }
      if (!String(lastAssistantMessage || '').trim()) {
        return res.status(400).json({ error: 'Chưa có tin nhắn gần nhất để tạo gợi ý.' });
      }
      const safeCharName = sanitizeText(characterName, 100) || 'AI';
      const { interaction } = await createInteractionWithFallback('gemini-3.5-flash-lite', (model) => ({
        model,
        input: `Dựa vào câu nói gần nhất của nhân vật "${safeCharName}": "${String(lastAssistantMessage || '').slice(0, 800)}", hãy gợi ý đúng 3 câu trả lời tiếng Việt ngắn gọn, tự nhiên cho người dùng (có thể kèm *hành động*).`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestions: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['suggestions'],
          },
        },
      }));
      const parsed = JSON.parse(interaction.output_text?.trim() || '{"suggestions":[]}');
      return res.json({ suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [] });
    } catch (error) {
      const classified = classifyAiHttpError(error, 'Không thể tạo gợi ý lúc này.');
      if (classified.isUpstreamLimit) {
        console.warn('[/api/ai/suggest-replies] upstream limit:', classified.httpStatus);
      } else {
        console.error('[/api/ai/suggest-replies] error:', error instanceof Error ? error.message : classified.userMessage);
      }
      return res.status(classified.httpStatus).json({ error: classified.userMessage });
    }
  });

  // AI writing assistant for Character Creator
  app.post('/api/ai/assist', aiLimiter, async (req, res) => {
    if (!enforceOptionalChatApiKey(req, res)) return;
    try {
      const { field, name, category, context } = (req.body || {}) as {
        field?: string;
        name?: string;
        category?: string;
        context?: string;
      };
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Chưa cấu hình GEMINI_API_KEY.' });
      }
      const safeField = sanitizeText(field, 40) || 'shortDescription';
      const safeName = sanitizeText(name, 100) || 'Nhân vật mới';
      const safeCategory = sanitizeText(category, 60) || 'Đời thường';
      const { interaction } = await createInteractionWithFallback('gemini-3.5-flash-lite', (model) => ({
        model,
        input: `Bạn là biên tập viên sáng tạo nhân vật AI bằng tiếng Việt. Hãy viết nội dung chất lượng cao cho trường "${safeField}" của nhân vật tên "${safeName}" thuộc thể loại "${safeCategory}". Bối cảnh thêm: ${String(context || '').slice(0, 600)}. Chỉ trả về nội dung thuần túy, không kèm lời giải thích.`,
        store: false,
      }));
      return res.json({ text: interaction.output_text?.trim() || '' });
    } catch (error) {
      const classified = classifyAiHttpError(error, 'Không thể gợi ý nội dung lúc này.');
      if (classified.isUpstreamLimit) {
        console.warn('[/api/ai/assist] upstream limit:', classified.httpStatus);
      } else {
        console.error('[/api/ai/assist] error:', error instanceof Error ? error.message : classified.userMessage);
      }
      return res.status(classified.httpStatus).json({ error: classified.userMessage });
    }
  });

  // 1-line AI Quick Character Builder
  app.post('/api/ai/quick-character', aiLimiter, async (req, res) => {
    if (!enforceOptionalChatApiKey(req, res)) return;
    try {
      const { prompt } = (req.body || {}) as { prompt?: string };
      const cleanPrompt = String(prompt || '').trim().slice(0, 400);
      if (!cleanPrompt) {
        return res.status(400).json({ error: 'Vui lòng nhập ý tưởng nhân vật.' });
      }
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Chưa cấu hình GEMINI_API_KEY.' });
      }
      const allowedCategories = [
        'Đời thường',
        'Khoa học viễn tưởng',
        'Kỳ ảo',
        'Lãng mạn',
        'Trinh thám',
        'Cố vấn học tập',
        'Nghệ thuật & Thiết kế',
      ];
      const { interaction } = await createInteractionWithFallback('gemini-3.5-flash-lite', (model) => ({
        model,
        input: `Từ ý tưởng ngắn: "${cleanPrompt}", hãy thiết kế hồ sơ nhân vật AI nhập vai bằng tiếng Việt thật sống động, tự nhiên.
Chọn category là đúng 1 giá trị trong danh sách: ${allowedCategories.join(', ')}.
greeting có thể kèm *hành động* ngắn gọn mở đầu cuộc trò chuyện.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              category: { type: 'string' },
              shortDescription: { type: 'string' },
              greeting: { type: 'string' },
              personality: { type: 'string' },
              worldLore: { type: 'string' },
              tone: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
            },
            required: ['name', 'category', 'shortDescription', 'greeting', 'personality', 'worldLore', 'tone', 'tags'],
          },
        },
      }));
      const raw = JSON.parse(interaction.output_text?.trim() || '{}');
      const pickedCategory = allowedCategories.includes(raw.category) ? raw.category : 'Đời thường';
      return res.json({
        character: {
          name: sanitizeText(raw.name, 80) || cleanPrompt.slice(0, 48),
          category: pickedCategory,
          shortDescription: sanitizeText(raw.shortDescription, 220) || cleanPrompt,
          greeting: String(raw.greeting || '').trim().slice(0, 600),
          personality: String(raw.personality || '').trim().slice(0, 1000),
          worldLore: String(raw.worldLore || '').trim().slice(0, 1000),
          tone: sanitizeText(raw.tone, 80) || 'Tự nhiên, cuốn hút',
          tags: Array.isArray(raw.tags) ? raw.tags.map((t: unknown) => sanitizeText(t, 24)).filter(Boolean).slice(0, 4) : [],
        },
      });
    } catch (error) {
      const classified = classifyAiHttpError(error, 'Không thể tạo nhanh nhân vật lúc này.');
      if (classified.isUpstreamLimit) {
        console.warn('[/api/ai/quick-character] upstream limit:', classified.httpStatus);
      } else {
        console.error('[/api/ai/quick-character] error:', error instanceof Error ? error.message : classified.userMessage);
      }
      return res.status(classified.httpStatus).json({ error: classified.userMessage });
    }
  });

  // Generate authentic in-universe smartphone contents belonging to {{char}}
  app.post('/api/ai/character-phone', aiLimiter, async (req, res) => {
    if (!enforceOptionalChatApiKey(req, res)) return;
    try {
      const { character, userName, recentMessages } = (req.body || {}) as {
        character?: {
          name?: string;
          personality?: string;
          worldLore?: string;
          category?: string;
          tone?: string;
          shortDescription?: string;
        };
        userName?: string;
        recentMessages?: Array<{ role?: string; content?: string }>;
      };
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Chưa cấu hình GEMINI_API_KEY.' });
      }
      const safeName = sanitizeText(character?.name, 100) || 'Nhân vật';
      const safeUser = sanitizeText(userName, 60) || 'Bạn';
      const safePersonality = sanitizeText(character?.personality, 800) || '';
      const safeLore = sanitizeText(character?.worldLore, 800) || '';
      const safeCategory = sanitizeText(character?.category, 60) || 'Đời thường';
      const safeTone = sanitizeText(character?.tone, 120) || '';
      const safeDesc = sanitizeText(character?.shortDescription, 240) || '';
      const chatSnippet = Array.isArray(recentMessages)
        ? recentMessages
            .slice(-6)
            .map((m) => `${m.role === 'user' ? safeUser : safeName}: ${String(m.content || '').slice(0, 160)}`)
            .join('\n')
        : '';

      const prompt = [
        `Hãy nhập vai sáng tạo nội dung BÊN TRONG CHIẾC ĐIỆN THOẠI CÁ NHÂN CỦA NHÂN VẬT "${safeName}" (chủ nhân chiếc điện thoại là ${safeName}, KHÔNG phải của người dùng ${safeUser}).`,
        `Thông tin nhân vật: Thể loại ${safeCategory}. Giọng điệu: ${safeTone}. Mô tả: ${safeDesc}. Tính cách: ${safePersonality}. Bối cảnh: ${safeLore}.`,
        chatSnippet ? `Diễn biến chat gần đây với ${safeUser}:\n${chatSnippet}` : '',
        `Yêu cầu viết tự nhiên bằng tiếng Việt, đúng tính cách nhân vật, có chiều sâu roleplay và chi tiết đời thường thú vị:`,
        `1. userNickname: Biệt danh ${safeName} lưu cho ${safeUser} trong danh bạ.`,
        `2. userNote: Ghi chú riêng ${safeName} viết về ${safeUser} trong danh bạ.`,
        `3. npcContacts: Đúng 2 liên hệ khác trong thế giới của ${safeName} (bạn bè/đồng nghiệp/người thân) gồm name, phone (số 09xx/03xx), role, và 2-3 tin nhắn SMS gần đây giữa ${safeName} (fromChar=true) và người đó (fromChar=false).`,
        `4. smsWithUser: 3 tin nhắn SMS gần đây giữa ${safeName} (fromChar=true) và ${safeUser} (fromChar=false).`,
        `5. notes: Đúng 3 ghi chú riêng trên máy ${safeName} (gồm 1 suy nghĩ thầm kín liên quan đến ${safeUser} hoặc tình huống hiện tại, 1 việc cần làm, 1 ghi chú đời sống).`,
        `6. searches: 4 từ khóa tìm kiếm gần đây trong trình duyệt của ${safeName}.`,
        `7. events: 2 lịch hẹn sắp tới của ${safeName} (title ngắn gọn).`,
        `8. diaryEntry: 1 trang nhật ký bí mật ngắn (title + content 2-4 câu) viết dưới góc nhìn ngôi thứ nhất của ${safeName}.`,
      ]
        .filter(Boolean)
        .join('\n');

      const { interaction } = await createInteractionWithFallback('gemini-3.5-flash-lite', (model) => ({
        model,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              userNickname: { type: 'string' },
              userNote: { type: 'string' },
              npcContacts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    phone: { type: 'string' },
                    role: { type: 'string' },
                    messages: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          fromChar: { type: 'boolean' },
                          text: { type: 'string' },
                        },
                        required: ['fromChar', 'text'],
                      },
                    },
                  },
                  required: ['name', 'phone', 'role', 'messages'],
                },
              },
              smsWithUser: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    fromChar: { type: 'boolean' },
                    text: { type: 'string' },
                  },
                  required: ['fromChar', 'text'],
                },
              },
              notes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    body: { type: 'string' },
                  },
                  required: ['title', 'body'],
                },
              },
              searches: {
                type: 'array',
                items: { type: 'string' },
              },
              events: {
                type: 'array',
                items: { type: 'string' },
              },
              diaryEntry: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' },
                },
                required: ['title', 'content'],
              },
            },
            required: ['userNickname', 'userNote', 'npcContacts', 'smsWithUser', 'notes', 'searches', 'events', 'diaryEntry'],
          },
        },
      }));

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      return res.json({ phoneData: parsed });
    } catch (error) {
      const classified = classifyAiHttpError(error, 'Không thể tạo dữ liệu điện thoại nhân vật lúc này.');
      if (classified.isUpstreamLimit) {
        console.warn('[/api/ai/character-phone] upstream limit:', classified.httpStatus);
      } else {
        console.error('[/api/ai/character-phone] error:', error instanceof Error ? error.message : classified.userMessage);
      }
      return res.status(classified.httpStatus).json({ error: classified.userMessage });
    }
  });

  // Safe allowlisted media resolver for Pinterest images and YouTube/TikTok videos
  app.post('/api/media/resolve', mediaLimiter, async (req, res) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!rawUrl || rawUrl.length > 1000) {
        return res.status(400).json({ error: 'Vui lòng dán đường dẫn hợp lệ.' });
      }

      const parsedUrl = parseAllowedHttpsUrl(rawUrl);
      if (!parsedUrl) {
        return res.status(400).json({
          error:
            'Chỉ hỗ trợ liên kết HTTPS từ pinterest.com (hoặc pin.it, i.pinimg.com), youtube.com (youtu.be) và tiktok.com.',
        });
      }

      const provider = detectProvider(parsedUrl.hostname);
      if (!provider) {
        return res.status(400).json({ error: 'Tên miền liên kết chưa được hỗ trợ.' });
      }

      // ---- PINTEREST IMAGE ----
      if (provider === 'pinterest') {
        const host = parsedUrl.hostname.toLowerCase();
        // Direct image link on i.pinimg.com
        if (host === 'i.pinimg.com' || host.endsWith('.pinimg.com')) {
          const img = await fetchImageAsDataUrl(parsedUrl.toString(), 'Ảnh từ Pinterest');
          if (!img) {
            return res.status(502).json({
              error: 'Không thể tải ảnh từ địa chỉ i.pinimg.com này. Hãy thử sao chép lại link ảnh trực tiếp.',
            });
          }
          return res.json({
            kind: 'image',
            image: { ...img, sourceUrl: parsedUrl.toString() },
          });
        }

        // Pin page or pin.it short link
        const { response, finalUrl } = await safeFetch(
          parsedUrl.toString(),
          'text/html,application/xhtml+xml'
        );
        let pinTitle = 'Ảnh từ Pinterest';
        let imageUrl: string | null = null;

        if (response.ok) {
          const ctype = (response.headers.get('content-type') || '').toLowerCase();
          if (ctype.includes('image/')) {
            const img = await fetchImageAsDataUrl(finalUrl.toString(), pinTitle);
            if (img) {
              return res.json({
                kind: 'image',
                image: { ...img, sourceUrl: finalUrl.toString() },
              });
            }
          } else {
            const html = await readHtmlPrefix(response, MAX_FETCH_HTML_BYTES);
            pinTitle =
              sanitizeText(
                extractMetaContent(html, ['og:title', 'twitter:title']) || pinTitle,
                100
              ) || pinTitle;
            const metaImg = extractMetaContent(html, ['og:image', 'og:image:secure_url', 'twitter:image']);
            if (metaImg) {
              const imgParsed = parseAllowedHttpsUrl(metaImg);
              if (imgParsed && detectProvider(imgParsed.hostname) === 'pinterest') {
                imageUrl = imgParsed.toString();
              }
            }
            if (!imageUrl) {
              const pinimgMatch = html.match(/https:\/\/i\.pinimg\.com\/(?:originals|\d+x)\/[A-Za-z0-9/_-]+\.(?:jpg|jpeg|png|webp|gif)/i);
              if (pinimgMatch?.[0]) {
                const candidate = parseAllowedHttpsUrl(pinimgMatch[0]);
                if (candidate) imageUrl = candidate.toString();
              }
            }
          }
        }

        if (!imageUrl) {
          return res.status(422).json({
            error:
              'Không trích xuất được ảnh trực tiếp từ trang Pinterest này (Pinterest có thể chặn đọc tự động). Bạn hãy nhấn chuột phải vào ảnh → "Sao chép địa chỉ hình ảnh" (dạng i.pinimg.com) rồi dán lại, hoặc tải ảnh lên nhé.',
          });
        }

        const img = await fetchImageAsDataUrl(imageUrl, pinTitle);
        if (!img) {
          return res.status(502).json({
            error: 'Không tải được tệp ảnh từ Pinterest. Hãy thử dùng link i.pinimg.com hoặc tải ảnh trực tiếp.',
          });
        }
        return res.json({
          kind: 'image',
          image: { ...img, sourceUrl: finalUrl.toString() },
        });
      }

      // ---- YOUTUBE VIDEO ----
      if (provider === 'youtube') {
        const videoId = extractYouTubeId(parsedUrl);
        if (!videoId) {
          return res.status(400).json({
            error: 'Không tìm thấy mã video YouTube hợp lệ (hỗ trợ watch?v=, youtu.be/, shorts/, live/).',
          });
        }

        const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const embedUrl = `https://www.youtube.com/embed/${videoId}`;
        const hqThumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
        const mqThumb = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

        let title: string | undefined;
        let authorName: string | undefined;

        try {
          const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`;
          const { response } = await safeFetch(oembedUrl, 'application/json');
          if (response.ok) {
            const buf = await readBoundedBytes(response, MAX_FETCH_HTML_BYTES);
            const meta = JSON.parse(buf.toString('utf8')) as {
              title?: string;
              author_name?: string;
            };
            title = sanitizeText(meta.title, 140);
            authorName = sanitizeText(meta.author_name, 80);
          }
        } catch {
          // Non-fatal: still return embed + thumbnail
        }

        const thumb =
          (await fetchImageAsDataUrl(hqThumb, title || 'Thumbnail YouTube')) ||
          (await fetchImageAsDataUrl(mqThumb, title || 'Thumbnail YouTube'));

        return res.json({
          kind: 'video',
          video: {
            id: `yt-${videoId}-${Date.now()}`,
            provider: 'youtube',
            videoId,
            url: canonicalUrl,
            embedUrl,
            title: title || 'Video YouTube',
            authorName,
            thumbnailUrl: hqThumb,
            thumbnailDataUrl: thumb?.dataUrl,
          },
        });
      }

      // ---- TIKTOK VIDEO ----
      let canonicalUrl = parsedUrl.toString();
      let videoId = extractTikTokIdFromUrl(parsedUrl);

      if (!videoId && (parsedUrl.hostname === 'vm.tiktok.com' || parsedUrl.hostname === 'vt.tiktok.com')) {
        try {
          const { finalUrl } = await safeFetch(parsedUrl.toString(), 'text/html');
          canonicalUrl = finalUrl.toString();
          videoId = extractTikTokIdFromUrl(finalUrl);
        } catch {
          // Keep original URL for oEmbed attempt below
        }
      }

      let title: string | undefined;
      let authorName: string | undefined;
      let thumbnailUrl: string | undefined;
      let thumbnailDataUrl: string | undefined;

      try {
        const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(canonicalUrl)}`;
        const { response } = await safeFetch(oembedUrl, 'application/json');
        if (response.ok) {
          const buf = await readBoundedBytes(response, MAX_FETCH_HTML_BYTES);
          const meta = JSON.parse(buf.toString('utf8')) as {
            title?: string;
            author_name?: string;
            thumbnail_url?: string;
            embed_product_id?: string;
          };
          title = sanitizeText(meta.title, 140);
          authorName = sanitizeText(meta.author_name, 80);
          if (!videoId && typeof meta.embed_product_id === 'string' && /^\d{8,25}$/.test(meta.embed_product_id)) {
            videoId = meta.embed_product_id;
          }
          if (typeof meta.thumbnail_url === 'string') {
            const parsedThumb = parseAllowedHttpsUrl(meta.thumbnail_url);
            if (parsedThumb && detectProvider(parsedThumb.hostname) === 'tiktok') {
              thumbnailUrl = parsedThumb.toString();
              const thumb = await fetchImageAsDataUrl(thumbnailUrl, title || 'Thumbnail TikTok');
              thumbnailDataUrl = thumb?.dataUrl;
            }
          }
        }
      } catch {
        // Non-fatal if we already have videoId
      }

      if (!videoId || !/^\d{8,25}$/.test(videoId)) {
        return res.status(400).json({
          error:
            'Không lấy được mã video TikTok từ liên kết này. Hãy dán link video đầy đủ dạng https://www.tiktok.com/@user/video/... nhé.',
        });
      }

      return res.json({
        kind: 'video',
        video: {
          id: `tt-${videoId}-${Date.now()}`,
          provider: 'tiktok',
          videoId,
          url: canonicalUrl,
          embedUrl: `https://www.tiktok.com/player/v1/${videoId}?embed_from=oembed&music_info=1&description=1`,
          title: title || 'Video TikTok',
          authorName,
          thumbnailUrl,
          thumbnailDataUrl,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể xử lý liên kết media.';
      return res.status(502).json({ error: message });
    }
  });

  // Return JSON 404 for unknown API endpoints instead of falling through to SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Không tìm thấy endpoint API.' });
  });

  // Vite middleware in dev, static serving in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname);
    const indexHtml = fs.existsSync(path.join(distPath, 'index.html'))
      ? path.join(distPath, 'index.html')
      : path.resolve(process.cwd(), 'dist', 'index.html');
    const staticRoot = path.dirname(indexHtml);
    app.use(express.static(staticRoot));
    app.get('*', (_req, res) => {
      res.sendFile(indexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sublime server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Sublime server:', err);
  process.exit(1);
});
