import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const isPagesBuild = process.env.GITHUB_PAGES === 'true';
  const rawCandidate = String(process.env.VITE_API_BASE || '').trim().replace(/\/+$/, '');
  let rawApiBase = '';
  if (rawCandidate) {
    try {
      const parsed = new URL(rawCandidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        rawApiBase = parsed.origin + parsed.pathname.replace(/\/+$/, '');
      }
    } catch {
      rawApiBase = '';
    }
  }
  const apiBase = rawApiBase || (isPagesBuild ? 'https://kittenchat.onrender.com' : '');
  return {
    base: './',
    plugins: [
      {
        name: 'inject-sublime-runtime',
        transformIndexHtml(html: string): string {
          const cfg = {
            hasBackend: !isPagesBuild || Boolean(apiBase),
            assetBase: './assets/images/',
            ...(apiBase ? { apiBase } : {}),
          };
          const runtimeScript = `<script>window.__SUBLIME_RUNTIME__=${JSON.stringify(cfg)};</script>`;
          return html.includes('<!--SUBLIME_RUNTIME-->')
            ? html.replace('<!--SUBLIME_RUNTIME-->', runtimeScript)
            : html.replace('</head>', `  ${runtimeScript}\n  </head>`);
        },
      },
      {
        name: 'copy-three-file-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          const rootAppJs = path.resolve(import.meta.dirname, 'app.js');
          if (fs.existsSync(rootAppJs)) {
            fs.copyFileSync(rootAppJs, path.resolve(distDir, 'app.js'));
          }
          const rootLib3amJs = path.resolve(import.meta.dirname, 'library3am.js');
          if (fs.existsSync(rootLib3amJs)) {
            fs.copyFileSync(rootLib3amJs, path.resolve(distDir, 'library3am.js'));
          }
          const rootStylesCss = path.resolve(import.meta.dirname, 'styles.css');
          if (fs.existsSync(rootStylesCss)) {
            fs.copyFileSync(rootStylesCss, path.resolve(distDir, 'styles.css'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 1000,
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
