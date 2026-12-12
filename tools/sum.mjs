// Print a layout dump from crawl.mjs as one line per item.
// Usage: node tools/sum.mjs raw/live/home-1440.json [--text-only]
import { readFileSync } from 'node:fs';
const [file, flag] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file));
console.log(d.title, d.w, 'x', d.h);
for (const o of d.out) {
  const R = o.R.join(',');
  if (o.k === 't') console.log('T', R, JSON.stringify(o.text.slice(0, 90)), o.ff, o.fs, o.fw, o.lh, o.ls, o.color, o.tt === 'none' ? '' : o.tt, o.ta === 'start' ? '' : o.ta);
  else if (flag === '--text-only') continue;
  else if (o.k === 'img') console.log('IMG', R, o.src.replace('https://framerusercontent.com/images/', '').split('?')[0], o.fit, o.rad !== '0px' ? o.rad : '', o.alt || '');
  else if (o.k === 'box') console.log('BOX', R, o.bg, o.rad, o.border, o.borderB, o.bgi !== 'none' ? o.bgi.slice(0, 50) : '', o.pos === 'fixed' ? 'FIXED' : '');
  else if (o.k === 'svg') console.log('SVG', R);
  else console.log(o.k.toUpperCase(), R, o.href || o.src || '', o.ph || '');
}
