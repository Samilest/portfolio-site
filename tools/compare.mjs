// Compare two layout dumps (live vs local) by matching text and images:
// prints where each item sits on both, and the drift between them.
// Usage: node tools/compare.mjs raw/live/home-1440.json raw/local/home-1440.json [--all]
import { readFileSync } from 'node:fs';
const [a, b, flag] = process.argv.slice(2);
const A = JSON.parse(readFileSync(a)), B = JSON.parse(readFileSync(b));
console.log(`height live ${A.h}  local ${B.h}  (${B.h - A.h > 0 ? '+' : ''}${B.h - A.h})`);
const key = (o) => o.k === 't' ? 't:' + o.text.replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 40)
  : o.k === 'img' ? 'i:' + (o.src.split('/').pop().split(/[?.]/)[0].replace(/-\d+$/, '')) : o.k === 'video' ? 'v:' + o.src.split('/').pop() : null;
const pool = new Map();
for (const o of B.out) { const k = key(o); if (!k) continue; if (!pool.has(k)) pool.set(k, []); pool.get(k).push(o); }
let last = null;
for (const o of A.out) {
  const k = key(o); if (!k) continue;
  const m = pool.get(k)?.shift();
  if (!m) { console.log('MISSING', k, o.R.join(',')); continue; }
  const dy = m.R[1] - o.R[1], dx = m.R[0] - o.R[0], dw = m.R[2] - o.R[2], dh = m.R[3] - o.R[3];
  const style = o.k === 't' && (o.fs !== m.fs || o.ff !== m.ff || o.fw !== m.fw || o.color !== m.color || o.ls !== m.ls) ? ` style ${o.ff}/${o.fs}/${o.fw}/${o.ls}/${o.color} vs ${m.ff}/${m.fs}/${m.fw}/${m.ls}/${m.color}` : '';
  const bad = Math.abs(dx) > 3 || Math.abs(dw) > 4 || Math.abs(dh) > 4 || style || (last !== null && Math.abs(dy - last) > 4);
  if (bad || flag === '--all') console.log(`${k.slice(0, 44).padEnd(44)} live ${o.R.join(',').padEnd(22)} local ${m.R.join(',').padEnd(22)} dy ${dy}${dx ? ' dx ' + dx : ''}${dw ? ' dw ' + dw : ''}${dh ? ' dh ' + dh : ''}${style}`);
  last = dy;
}
for (const [k, v] of pool) for (const o of v) if (!k.startsWith('i:') || flag === '--all') console.log('EXTRA', k, o.R.join(','));
