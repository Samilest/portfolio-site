// Sample each project's colours from its own images (headless Chrome + canvas),
// for the swatch strip in the v2 design: from the cover image the swatches sit
// next to. Writes content/palettes.json.
// Usage: node tools/palettes.mjs slug [slug ...]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { launch, connect } from './cdp.mjs';

const manifest = JSON.parse(readFileSync('assets/manifest.json'));
const idOf = (src) => new URL(src).pathname.split('/').pop();
const out = existsSync('content/palettes.json') ? JSON.parse(readFileSync('content/palettes.json')) : {};

const PORT = 8767;
const server = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
const { child, wsUrl } = await launch(undefined, 9354);
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await sleep(150); } }
  const cdp = await connect(wsUrl);
  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/robots.txt` });
  await sleep(500);
  for (const slug of process.argv.slice(2)) {
    const j = JSON.parse(readFileSync(`content/works/${slug}.json`));
    const works = JSON.parse(readFileSync('content/works.json'));
    const cover = manifest.images[works.find((w) => w.slug === slug).cover];
    const urls = [`/assets/img/${cover.base}-640.webp`];
    const res = await cdp.evaluate(`(async () => {
      const urls = ${JSON.stringify([...new Set(urls)])};
      const counts = new Map();
      for (const u of urls) {
        const im = new Image(); im.src = u; try { await im.decode(); } catch { continue; }
        const c = document.createElement('canvas'); c.width = 160; c.height = Math.round(160 * im.height / im.width);
        const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3);
          const e = counts.get(k) || [0, 0, 0, 0]; e[0] += d[i]; e[1] += d[i + 1]; e[2] += d[i + 2]; e[3]++; counts.set(k, e);
        }
      }
      const cols = [...counts.values()].map(([r, g, b, n]) => ({ r: r / n, g: g / n, b: b / n, n }));
      const sat = (c) => { const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx < 1 ? 0 : (mx - mn) / mx; };
      const dist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
      const pick = (list, k, min) => { const got = []; for (const c of list.sort((a, b) => b.n - a.n)) { if (got.every((g) => dist(g, c) > min)) got.push(c); if (got.length === k) break; } return got; };
      const chroma = pick(cols.filter((c) => sat(c) > 0.3 && Math.max(c.r, c.g, c.b) > 60 && c.n > 2), 3, 60);
      const neutral = pick(cols.filter((c) => sat(c) <= 0.35), 5 - chroma.length, 60);
      const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
      const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      return [...neutral.sort((a, b) => lum(a) - lum(b)), ...chroma].map(hex);
    })()`);
    out[slug] = res;
    console.log(slug, urls.length, 'images', res.join(' '));
  }
  writeFileSync('content/palettes.json', JSON.stringify(out, null, 2) + '\n');
  cdp.close();
} finally { child.kill(); server.kill(); }
