// Download every image and video the crawled pages use into assets/,
// as resized WebP copies (Framer's image CDN does the resizing), and write
// assets/manifest.json: id -> { w, h, ext, widths, alpha }.
// Safe to re-run: files already on disk are skipped.
// Usage: node tools/fetch-assets.mjs raw/live
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] || 'raw/live';
const IMG = 'assets/img', VID = 'assets/video';
mkdirSync(IMG, { recursive: true }); mkdirSync(VID, { recursive: true });
const manifestPath = 'assets/manifest.json';
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath)) : { images: {}, videos: {} };

const images = new Map(); const videos = new Set();
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(dir, f)));
  for (const o of d.out) {
    if (o.k === 'img' && o.src.includes('framerusercontent.com/images/')) {
      const u = new URL(o.src); const id = u.pathname.split('/').pop();
      const w = +u.searchParams.get('width') || 0, h = +u.searchParams.get('height') || 0;
      const prev = images.get(id); if (!prev || w > prev.w) images.set(id, { w, h });
    }
    if (o.k === 'video' && o.src) videos.add(o.src);
  }
  for (const i of [d.meta.og, ...(d.meta.icon || [])]) if (i?.includes('framerusercontent.com/images/')) {
    const id = new URL(i).pathname.split('/').pop(); if (!images.has(id)) images.set(id, { w: 0, h: 0, raw: true });
  }
}

async function get(url, out) {
  if (existsSync(out)) return true;
  const r = await fetch(url); if (!r.ok) { console.error('FAIL', r.status, url); return false; }
  writeFileSync(out, Buffer.from(await r.arrayBuffer())); return true;
}
function webpSize(b) {
  const s = b.toString('ascii', 12, 16);
  if (s === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (s === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
}

const TARGETS = [640, 1280, 2048];
for (const [id, info] of images) {
  const base = id.replace(/\.[a-z]+$/i, ''); const ext = id.split('.').pop().toLowerCase();
  const src = `https://framerusercontent.com/images/${id}`;
  if (ext === 'gif' || ext === 'svg' || info.raw) {
    // Animated GIFs, SVGs, favicons and the share image are kept as they are.
    const out = join(IMG, id); await get(src, out);
    manifest.images[id] = { file: id, w: info.w, h: info.h, raw: true }; continue;
  }
  if (!info.w) { console.error('no size for', id); continue; }
  const widths = [];
  for (const t of TARGETS) {
    const tw = Math.min(t, info.w);
    if (widths.length && tw <= widths[widths.length - 1]) break;
    const n = Math.round(tw * Math.max(info.w, info.h) / info.w);
    const out = join(IMG, `${base}-${tw}.webp`);
    if (await get(`${src}?scale-down-to=${n}&format=webp`, out)) {
      const [rw] = webpSize(readFileSync(out)); widths.push(tw);
      if (Math.abs(rw - tw) > 2) console.error('width drift', id, tw, rw);
    }
    if (tw === info.w) break;
  }
  manifest.images[id] = { base, w: info.w, h: info.h, widths, alpha: ext === 'png' };
  console.log('img', id, info.w, 'x', info.h, widths.join(','));
}
for (const v of videos) {
  const name = v.includes('pexels.com') ? 'hero-pexels-4990317.mp4' : new URL(v).pathname.split('/').pop();
  const out = join(VID, name);
  if (await get(v, out)) { manifest.videos[v] = name; console.log('video', name); }
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
console.log(Object.keys(manifest.images).length, 'images,', Object.keys(manifest.videos).length, 'videos');
