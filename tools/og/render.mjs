// Render tools/og/card.html to assets/img/og-card.jpg (1200x630), the image shown when the site is shared.
// Usage: node tools/og/render.mjs
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { launch, connect } from '../cdp.mjs';

const PORT = 8767;
const server = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
const { child, wsUrl } = await launch(undefined, 9353);
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await sleep(150); } }
  const cdp = await connect(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/tools/og/card.html` });
  await sleep(2000);
  await cdp.evaluate('document.fonts.ready.then(() => true)');
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
  writeFileSync('assets/img/og-card.jpg', Buffer.from(data, 'base64'));
  console.log('wrote assets/img/og-card.jpg');
  cdp.close();
} finally { child.kill(); server.kill(); }
