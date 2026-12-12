// Put the live (Framer) and local screenshots of a page next to each other in one image.
// Usage: node tools/side-by-side.mjs <out.jpg> <shotName> [<shotName> ...]
//   shotName like home-1440-00 (from raw/live/shots and raw/local/shots)
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { launch, connect } from './cdp.mjs';

const [out, ...names] = process.argv.slice(2);
const uri = (p) => 'data:image/jpeg;base64,' + readFileSync(p).toString('base64');
const rows = names.map((n) => `<div class="row"><figure><figcaption>${process.env.LEFT_LABEL || "Framer (live)"} · ${n}</figcaption><img src="${uri(`raw/live/shots/${n}.jpg`)}"></figure><figure><figcaption>${process.env.RIGHT_LABEL || "New static site"} · ${n}</figcaption><img src="${uri(`${process.env.LOCAL_SHOTS || "raw/local/shots"}/${n}.jpg`)}"></figure></div>`).join('');
const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#444;font:600 20px system-ui;color:#fff}.row{display:flex;gap:16px;padding:16px}figure{margin:0;flex:1}figcaption{padding:0 0 8px}img{width:100%;display:block}</style>${rows}`;
const tmp = resolve('raw/side-by-side.html');
writeFileSync(tmp, html);

const { child, wsUrl } = await launch(undefined, 9353);
try {
  const cdp = await connect(wsUrl);
  await cdp.send('Page.enable');
  const width = names[0].includes('-390-') ? 900 : 1800;
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: pathToFileURL(tmp).href });
  await sleep(1500);
  const h = await cdp.evaluate('document.documentElement.scrollHeight');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: h, deviceScaleFactor: 1, mobile: false });
  await sleep(300);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(out, Buffer.from(data, 'base64'));
  console.log(out, width, h);
  cdp.close();
} finally { child.kill(); }
