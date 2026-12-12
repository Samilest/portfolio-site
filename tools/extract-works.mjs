// Read each live project and case-study page (desktop width) and write its
// content to content/works/<slug>.json: description (as clean HTML), links,
// info rows and the gallery (images and videos with their box sizes).
// Usage: node tools/extract-works.mjs https://www.samannooraie.com
import { launch, connect } from './cdp.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const base = process.argv[2] || 'https://www.samannooraie.com';
const works = JSON.parse(readFileSync('content/works.json'));
mkdirSync('content/works', { recursive: true });

const READ = `(() => {
  const N = (n, r = document) => [...r.querySelectorAll('[data-framer-name="' + n + '"]')].filter((e) => e.getBoundingClientRect().height > 0);
  const clean = (el) => {
    const keep = { P: 'p', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', UL: 'ul', OL: 'ol', LI: 'li', BR: 'br', H2: 'h3', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4', A: 'a' };
    const out = (n) => {
      if (n.nodeType === 3) return n.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (n.nodeType !== 1) return '';
      const inner = [...n.childNodes].map(out).join('');
      const t = keep[n.tagName];
      if (!t) return inner;
      if (t === 'br') return '<br>';
      if (t === 'a') return '<a href="' + n.getAttribute('href') + '" target="_blank" rel="noopener">' + inner + '</a>';
      if (t === 'p' && !inner.trim()) return '';
      return '<' + t + '>' + inner + '</' + t + '>';
    };
    return out(el).trim();
  };
  const main = document.querySelector('main');
  const left = N('Left Col')[0];
  const ps = left ? [...left.querySelectorAll(':scope p')] : [];
  const descEl = ps[1]?.closest('[data-framer-component-type="RichTextContainer"]') || ps[1]?.parentElement;
  const links = left ? [...left.querySelectorAll('a')].map((a) => ({ label: a.querySelector('p')?.textContent.trim(), href: a.getAttribute('href') })) : [];
  const info = N('Info')[0] ? [...N('Info')[0].children].map((row) => [...row.querySelectorAll('p')].map((p) => p.textContent.trim())).filter((r) => r.length >= 2) : [];
  const hero = N('Hero Section')[0];
  const gallery = [];
  const seen = new Set();
  for (const m of main.querySelectorAll('img, video')) { if (m.closest('[data-framer-name="Next / Previous Item"]')) continue;
    if (left?.contains(m) || N('Info')[0]?.contains(m)) continue;
    const r = m.getBoundingClientRect(); if (r.width < 50) continue;
    let src = m.tagName === 'VIDEO' ? (m.currentSrc || m.src) : (() => { const ss = m.getAttribute('srcset'); if (!ss) return m.src; const c = ss.split(',').map((s) => s.trim().split(/\\s+/)); c.sort((a, b) => parseInt(b[1]) - parseInt(a[1])); return c[0][0]; })();
    const key = src + Math.round(r.y); if (seen.has(key)) continue; seen.add(key);
    gallery.push({ type: m.tagName === 'VIDEO' ? 'video' : 'image', src, x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), fit: getComputedStyle(m).objectFit, radius: getComputedStyle(m).borderRadius });
  }
  const prev = N('Previous Item')[0]?.querySelector('a')?.getAttribute('href') || null;
  const next = N('Next Item')[0]?.querySelector('a')?.getAttribute('href') || null;
  return { title: document.querySelector('h1')?.textContent.trim(), label: ps[0]?.textContent.trim(), description: descEl ? clean(descEl) : '', links, info, gallery, prev, next,
    width: main.getBoundingClientRect().width };
})()`;

const { child, wsUrl } = await launch(undefined, +(process.env.CDP_PORT || 9342));
const cdp = await connect(wsUrl);
await cdp.send('Page.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
try {
  for (const w of works) {
    const out = { slug: w.slug };
    for (const [key, path] of [['project', `/works/${w.slug}`], ['caseStudy', `/works/${w.slug}/case-study`]]) {
      await cdp.send('Page.navigate', { url: base + path });
      await sleep(3500);
      let h = await cdp.evaluate('document.documentElement.scrollHeight');
      for (let y = 0; y < h; y += 700) { await cdp.evaluate(`scrollTo(0, ${y})`); await sleep(120); h = await cdp.evaluate('document.documentElement.scrollHeight'); }
      await cdp.evaluate('scrollTo(0, 0)'); await sleep(800);
      out[key] = await cdp.evaluate(READ);
      console.log(w.slug, key, out[key].gallery.length, 'media,', out[key].description.length, 'chars');
    }
    writeFileSync(`content/works/${w.slug}.json`, JSON.stringify(out, null, 1));
  }
} finally { cdp.close(); child.kill(); }
