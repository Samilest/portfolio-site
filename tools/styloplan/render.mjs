// Saves the StyloPlan house film as pictures, one job at a time:
//   GPU=1 node tools/styloplan/render.mjs <wide|phone|story> <film|turn> <folder> [every nth frame] [part/parts]   (FROM=390 goes on from there)
// film: 7 s at 60 pictures a second. turn: the lit house once around, 240 steps.
// encode.sh next to this file turns the pictures into assets/video/sp-*.mp4.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { launch, connect } from '../cdp.mjs';
const [kind, what, dir, nth = 1, part = '0/1'] = process.argv.slice(2), [at, of] = part.split('/').map(Number);
const n = what === 'film' ? 420 : 240, port = 8700 + ['wide', 'phone', 'story'].indexOf(kind) * 30 + (what === 'film' ? 0 : 15) + at, name = (i) => `${dir}/${String(i).padStart(4, '0')}.png`;
mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', port], { stdio: 'ignore' }), { child, wsUrl } = await launch(undefined, port + 1000);
try {
  const c = await connect(wsUrl); await c.send('Page.enable'); await c.send('Page.navigate', { url: `http://localhost:${port}/tools/styloplan/scene.html?kind=${kind}` });
  await new Promise((r) => setTimeout(r, 1500)); await c.evaluate('ready.then(() => 1)');
  if (!(await c.evaluate('location.href')).endsWith('kind=' + kind)) throw new Error('this browser belongs to another job');
  const t = Date.now(); let same = null, count = 0;
  for (let i = +(process.env.FROM || Math.floor(n * at / of)); i < Math.floor(n * (at + 1) / of); i += +nth) {
    const p = what === 'film' ? i / (n - 1) : 1, still = what === 'film' && p < (kind === 'story' ? .06 : .125);
    if (still && same) { copyFileSync(same, name(i)); continue; }
    writeFileSync(name(i), Buffer.from(await c.evaluate(`shot(${p}, ${what === 'film' ? 0 : i / n * 2 * Math.PI})`), 'base64')); count++; if (still) same = name(i);
  }
  console.log(kind, what, part, count, 'pictures', Math.round((Date.now() - t) / count), 'ms each'); c.close();
} finally { child.kill(); server.kill(); }
