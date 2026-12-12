// Open one local page in headless Chrome at a given width and print the value
// of a JavaScript expression (for checking computed styles, fonts, sizes).
// Usage: node tools/probe.mjs <width> <path> "<expression>"
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { launch, connect } from './cdp.mjs';

const [width, path, expr] = process.argv.slice(2);
const PORT = 8766;
const server = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
const { child, wsUrl } = await launch(undefined, 9352);
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await sleep(150); } }
  const cdp = await connect(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: +width, height: 900, deviceScaleFactor: 1, mobile: +width < 810 });
  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}${path}` });
  await sleep(2500);
  console.log(JSON.stringify(await cdp.evaluate(`(async () => (${expr}))()`), null, 1));
  cdp.close();
} finally { child.kill(); server.kill(); }
