// Crawl a site at three widths: a layout dump (text, images, video, links,
// boxes with their rects and computed styles) and a full-page screenshot.
// Usage: node tools/crawl.mjs <base-url> <out-dir> [path ...]
// Paths default to every <loc> in <base-url>/sitemap.xml.
import { launch, connect } from './cdp.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const [base, outDir, ...given] = process.argv.slice(2);
if (!base || !outDir) { console.error('usage: crawl.mjs <base> <out> [paths]'); process.exit(1); }
const WIDTHS = (process.env.WIDTHS || '1440,1000,390').split(',').map(Number);
mkdirSync(outDir, { recursive: true });

let paths = given;
if (!paths.length) {
  const xml = await (await fetch(new URL('/sitemap.xml', base))).text();
  paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

const DUMP = `(() => {
  const out = []; const sy = scrollY;
  const big = (img) => { const ss = img.getAttribute('srcset'); if (!ss) return img.currentSrc || img.src;
    const c = ss.split(',').map((s) => s.trim().split(/\\s+/)); c.sort((a, b) => parseInt(b[1]) - parseInt(a[1])); return c[0][0]; };
  const walk = (el) => {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    const R = [Math.round(r.x), Math.round(r.y + sy), Math.round(r.width), Math.round(r.height)];
    if (r.width < 2 || r.height < 2) { if (el.children.length && cs.overflow === 'visible') for (const c of el.children) walk(c); return; }
    if (el.tagName === 'IMG') { out.push({ k: 'img', R, src: big(el), fit: cs.objectFit, pos: cs.objectPosition, rad: cs.borderRadius, alt: el.alt, op: cs.opacity }); return; }
    if (el.tagName === 'VIDEO') { out.push({ k: 'video', R, src: el.currentSrc || el.src, poster: el.poster, fit: cs.objectFit, rad: cs.borderRadius, loop: el.loop, muted: el.muted, autoplay: el.autoplay }); return; }
    if (el.tagName === 'IFRAME') { out.push({ k: 'iframe', R, src: el.src }); return; }
    if (el.tagName === 'svg') { out.push({ k: 'svg', R, html: el.outerHTML.slice(0, 3000), color: cs.color }); return; }
    if (el.tagName === 'A') out.push({ k: 'a', R, href: el.getAttribute('href') });
    if (/^(INPUT|TEXTAREA|BUTTON)$/.test(el.tagName)) out.push({ k: el.tagName.toLowerCase(), R, name: el.name, type: el.type, ph: el.placeholder, bg: cs.backgroundColor, rad: cs.borderRadius, fs: cs.fontSize, color: cs.color });
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
    if (own) out.push({ k: 't', R, tag: el.tagName, text: el.innerText?.length < 3000 && el.children.length === 0 ? el.innerText : own,
      ff: cs.fontFamily.split(',')[0].replace(/"/g, ''), fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing,
      color: cs.color, tt: cs.textTransform, ta: cs.textAlign, op: cs.opacity });
    const bg = cs.backgroundColor; const bt = cs.borderTopStyle !== 'none' && cs.borderTopWidth !== '0px';
    const bb = cs.borderBottomStyle !== 'none' && cs.borderBottomWidth !== '0px';
    if ((bg !== 'rgba(0, 0, 0, 0)') || bt || bb || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' || cs.backdropFilter !== 'none')
      out.push({ k: 'box', R, bg, rad: cs.borderRadius, border: bt ? cs.borderTop : '', borderB: bb ? cs.borderBottom : '', bgi: cs.backgroundImage.slice(0, 300), shadow: cs.boxShadow, bdf: cs.backdropFilter, op: cs.opacity, pos: cs.position });
    for (const c of el.children) walk(c);
  };
  walk(document.body);
  return { url: location.href, title: document.title, w: innerWidth, h: document.documentElement.scrollHeight,
    meta: { desc: document.querySelector('meta[name=description]')?.content, og: document.querySelector('meta[property="og:image"]')?.content,
      icon: [...document.querySelectorAll('link[rel*=icon]')].map((l) => l.href) }, out };
})()`;

const { child, wsUrl } = await launch(undefined, +(process.env.CDP_PORT || 9341));
const cdp = await connect(wsUrl);
await cdp.send('Page.enable');
try {
  for (const p of paths) {
    const name = p === '/' ? 'home' : p.replace(/^\//, '').replace(/[()]/g, '').replace(/\//g, '__');
    for (const w of WIDTHS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 810 });
      await cdp.send('Page.navigate', { url: new URL(p, base).href });
      await sleep(3500);
      // Walk down the page so scroll-triggered appear effects and lazy images settle.
      let h = await cdp.evaluate('document.documentElement.scrollHeight');
      for (let y = 0; y < h; y += 600) { await cdp.evaluate(`scrollTo(0, ${y})`); await sleep(180); h = await cdp.evaluate('document.documentElement.scrollHeight'); }
      await sleep(1200);
      await cdp.evaluate('scrollTo(0, 0)'); await sleep(600);
      const dump = await cdp.evaluate(DUMP);
      writeFileSync(join(outDir, `${name}-${w}.json`), JSON.stringify(dump));
      // Screenshots one viewport at a time: a tall viewport would stretch
      // anything sized in vh, so the picture would not be the page.
      if (!process.env.NOSHOTS) {
        const shotDir = join(outDir, 'shots'); mkdirSync(shotDir, { recursive: true });
        for (let i = 0, y = 0; y < dump.h && i < 30; i++, y += 900) {
          await cdp.evaluate(`scrollTo(0, ${y})`); await sleep(700);
          const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
          writeFileSync(join(shotDir, `${name}-${w}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
        }
      }
      console.log(name, w, dump.out.length, 'items', dump.h, 'px');
    }
  }
} finally { cdp.close(); child.kill(); }
