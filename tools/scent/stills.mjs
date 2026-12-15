// The sample site's pictures, photographed from the 3D bottle in scene.js. The site ships only these.
// Usage: node tools/scent/stills.mjs <path to ffmpeg>
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { connect } from '../cdp.mjs';
const PORT = 8791, DP = 9391, W = 1080, H = 720, dir = mkdtempSync(join(tmpdir(), 'stills-'));
const server = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
const child = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', `--remote-debugging-port=${DP}`, `--user-data-dir=${dir}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let url; for (let i = 0; i < 60 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${DP}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} await sleep(200); }
  const cdp = await connect(url);
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/` }); await sleep(2000);
  await cdp.evaluate(`(async()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:9999;background:#000';document.body.append(d);document.documentElement.style.overflow='hidden';const {mount}=await import('/tools/scent/scene.js');window.__m=(word)=>{window.__b&&__b.visible(false);d.innerHTML='';window.__b=mount(d,{bigWord:word});__b.visible(true)};__m(true)})()`);
  for (const [name, step, mood] of [['plain', 1, 0], ['ember', 2, 0], ['midnight', 2, 1], ['garden', 2, 2]]) {
    if (name === 'ember') await cdp.evaluate('__m(false)'); // the brand pictures carry no big word: they are cropped small
    await cdp.evaluate(`__b.step(${step});__b.mood(${mood})`); await sleep(4000);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' }), png = join(dir, name + '.png');
    writeFileSync(png, Buffer.from(data, 'base64'));
    execFileSync(process.argv[2], ['-loglevel', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '78', `assets/img/scent-${name}.webp`]);
  }
  cdp.close();
} finally { child.kill(); server.kill(); }
