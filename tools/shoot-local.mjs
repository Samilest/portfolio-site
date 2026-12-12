// Serve the built site, run crawl.mjs against it, stop the server.
// Usage: node tools/shoot-local.mjs <out-dir> [path ...]   (WIDTHS=... as for crawl.mjs)
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const [out, ...paths] = process.argv.slice(2);
const PORT = 8765;
const server = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await sleep(150); } }
  const crawl = spawn(process.execPath, ['tools/crawl.mjs', `http://localhost:${PORT}`, out, ...(paths.length ? paths : ['/'])], { stdio: 'inherit', env: { ...process.env, CDP_PORT: '9351' } });
  await new Promise((r) => crawl.on('exit', r));
} finally { server.kill(); }
