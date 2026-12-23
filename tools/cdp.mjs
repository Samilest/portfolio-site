// A DEPENDENCY-FREE CDP DRIVER (Node 24 ships a WebSocket client), shared by
// the corpus gate and the door-truth tool: launch headless Chrome with a
// debugger port, connect, evaluate. See memory "CDP driver for real
// measurement" for the three cheaper routes that silently fail.

import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';

export const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);

export async function launch(chrome = CHROME, PORT = 9333) {
  const profile = mkdtempSync(join(tmpdir(), 'corpus3d-'));
  const child = spawn(chrome, [
    '--headless=new', ...(process.env.GPU ? [] : ['--disable-gpu']), `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`, '--allow-file-access-from-files',
    '--no-first-run', '--no-default-browser-check', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 80; i++) {
    try {
      const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = tabs.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return { child, wsUrl: page.webSocketDebuggerUrl };
    } catch {}
    await sleep(250);
  }
  child.kill();
  throw new Error('Chrome did not expose a debugger port');
}
export async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws failed')); });
  let id = 0; const pending = new Map();
  // Events (no id) go to whoever listens for them: `on('Runtime.exceptionThrown', fn)`.
  const listeners = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method) for (const fn of listeners.get(m.method) || []) fn(m.params || {});
  };
  const on = (method, fn) => { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(fn); };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const my = ++id;
    pending.set(my, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id: my, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval threw');
    return r.result.value;
  };
  return { send, evaluate, on, close: () => ws.close() };
}

