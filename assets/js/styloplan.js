// StyloPlan scene: a film of the house, made ahead by tools/styloplan/render.mjs, so every moment
// is as sharp as the last one and any computer or phone can show it.
// On the home page (.sp-brief) it plays once by itself when it comes into view; on the story page
// the visitor moves it by scrolling. At the end the house can be turned by dragging (a second film,
// once around, fetched only when someone reaches for it). Without video, or when the visitor asks
// for less motion, the section stays a normal still section.
(function () {
  const here = document.currentScript.src, root = document.querySelector('.sp');
  if (!root || !document.createElement('video').canPlayType('video/mp4') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = root.querySelector('.sp-stage'), film = root.querySelector('.sp-film'), steps = [...root.querySelectorAll('.sp-step')];
  const brief = root.classList.contains('sp-brief'), say = brief && root.querySelector('.sp-say'), url = (n) => new URL('../video/sp-' + n + '.mp4', here).href;
  const LONG = 7, FPS = 60, LAST = LONG * FPS - 1, STEPS = 240;
  const cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  root.classList.add('live');
  let W, H, kind = '', near = false, seen = false, p = 0, goal = 0, raf = 0, last = 0, was = '', bgWas = '', turn = null, main = null, x0 = null, spin = 0, spinGoal = 0;
  const giveUp = () => root.classList.remove('live');

  // A film that can show any picture at once, forwards or backwards, on a canvas: show(n).
  // Jumping inside a normal video takes about a tenth of a second, too slow for scrolling and
  // turning, so the browser's decoder is fed directly. Older browsers get the normal video.
  async function reel(address, cv, onShow) {
    const file = await (await fetch(address)).arrayBuffer(), ctx = cv.getContext('2d', { alpha: false }); let want = 0, at = -1, dead = false, best = null, due = 0;
    const paint = (img, n) => { if (dead) return; ctx.drawImage(img, 0, 0, cv.width, cv.height); at = n; onShow(n); };
    // Several pictures can arrive between two screen updates: only the closest one is drawn.
    const offer = (f) => { const n = f.timestamp; if (dead || Math.abs(n - want) >= Math.abs((best ? best.timestamp : at < 0 ? 1e9 : at) - want)) return f.close(); if (best) best.close(); best = f;
      if (!due) due = requestAnimationFrame(() => { due = 0; const b = best; best = null; if (b) { paint(b, b.timestamp); b.close(); } }); };
    const plain = () => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(new Blob([file], { type: 'video/mp4' }));
      const go = () => { if (!v.seeking && v.readyState && want !== at) { v.n = want; v.currentTime = (want + .5) / FPS; } };
      v.addEventListener('seeked', () => { cv.width = v.videoWidth; cv.height = v.videoHeight; paint(v, v.n); go(); }); v.addEventListener('loadeddata', go); v.load(); v.play().then(() => v.pause()).catch(() => {}); return go; };
    let go, dec = null;
    try { const m = pictures(file), config = { codec: m.codec, description: m.description, codedWidth: m.w, codedHeight: m.h, optimizeForLatency: true, hardwareAcceleration: 'prefer-software' };
      // The processor answers a jump about twice as fast as the graphics card, which works in batches.
      const can = async () => (await VideoDecoder.isConfigSupported(config)).supported; if (!window.VideoDecoder) throw 0;
      if (!(await can())) { config.hardwareAcceleration = 'no-preference'; if (!(await can())) throw 0; }
      cv.width = m.w; cv.height = m.h; let next = 0, out = 0, timer = 0; const key = (n) => { while (!m.key[n]) n--; return n; };
      const fail = () => { if (!dead && dec) { dec = null; at = -1; go = plain(); go(); } };
      dec = new VideoDecoder({ error: fail, output: (f) => { out--; offer(f); if (go) go(); } });
      dec.configure(config);
      go = () => { if (!dec || out > 5) return; clearTimeout(timer); if (want === at || (best && best.timestamp === want)) return;
        const k = key(want); if (want < next && out > 0) { timer = setTimeout(settle, 150); return; }
        for (let n = want >= next && k < next ? next : k; n <= want; n++) { dec.decode(new EncodedVideoChunk({ type: m.key[n] ? 'key' : 'delta', timestamp: n, data: new Uint8Array(file, m.at[n], m.size[n]) })); out++; next = n + 1; }
        timer = setTimeout(settle, 150); };
      // Some decoders hold the last picture back until they are told that nothing follows.
      const settle = () => { if (dec && want !== at && !(best && best.timestamp === want)) dec.flush().then(() => { next = 0; out = 0; go(); }).catch(() => {}); };
    } catch { dec = null; go = plain(); }
    return { show: (n) => { want = n; go(); }, get at() { return at; }, close: () => { dead = true; if (best) best.close(); best = null; if (dec) dec.close(); dec = null; } };
  }
  // Where every picture lies inside an mp4 file.
  function pictures(file) {
    const d = new DataView(file), name = (o) => String.fromCharCode(...new Uint8Array(file, o + 4, 4));
    const find = (path, from, to) => { for (let o = from; o < to; o += d.getUint32(o)) if (name(o) === path[0]) return path.length > 1 ? find(path.slice(1), o + 8, o + d.getUint32(o)) : o; throw new Error('no ' + path[0]); };
    const st = ['moov', 'trak', 'mdia', 'minf', 'stbl'], box = (n) => find([...st, n], 0, file.byteLength), avc = box('stsd') + 16, w = d.getUint16(avc + 32), h = d.getUint16(avc + 34);
    const cfg = find(['avcC'], avc + 86, avc + d.getUint32(avc)), description = new Uint8Array(file, cfg + 8, d.getUint32(cfg) - 8), codec = 'avc1.' + [1, 2, 3].map((i) => description[i].toString(16).padStart(2, '0')).join('');
    const z = box('stsz'), n = d.getUint32(z + 16), size = Array.from({ length: n }, (_, i) => d.getUint32(z + 20 + i * 4)), key = Array(n).fill(false), y = box('stss'); for (let i = 0; i < d.getUint32(y + 12); i++) key[d.getUint32(y + 16 + i * 4) - 1] = true;
    const c = box('stsc'), o = box('stco'), runs = d.getUint32(c + 12), at = []; let r = 0;
    for (let k = 0; k < d.getUint32(o + 12); k++) { while (r + 1 < runs && d.getUint32(c + 16 + (r + 1) * 12) <= k + 1) r++; let p = d.getUint32(o + 16 + k * 4); for (let i = d.getUint32(c + 20 + r * 12); i > 0 && at.length < n; i--) { at.push(p); p += size[at.length - 1]; } }
    return { w, h, codec, description, size, key, at };
  }

  // Where the film stands. Computers: beside the words. Phones: under them.
  function size() {
    W = stage.clientWidth; const small = brief ? W < 1000 : W < 810; let w, x, y;
    if (small) { const K = Math.min(W, 720); w = brief ? K * 1.08 : W; x = W / 2;
      if (brief) { y = say.offsetTop + say.offsetHeight + 28 + K * .4; stage.style.height = Math.round(y + K * .4 + 64) + 'px'; H = stage.clientHeight; } else { H = stage.clientHeight; y = H * .64; } }
    else { if (brief) stage.style.height = ''; H = stage.clientHeight; const flat = Math.min(W * .70, (H - 84) / .7495); w = flat / .88; x = W - flat / 2 - 16; y = H / 2 + 8; }
    const k = !small ? 'wide' : brief ? 'phone' : 'story';
    for (const [n, v] of [['--w', w], ['--x', x], ['--y', y]]) stage.style.setProperty(n, v.toFixed(1) + 'px');
    root.dataset.film = k;
    if (k !== kind) { kind = k; first(k); if (turn) { turn.cv.remove(); if (turn.reel) turn.reel.close(); turn = null; } spin = spinGoal = 0; if (near) load(); }
    if (!brief) read();
  }

  // The first picture stands there until the film has arrived.
  const first = (k) => { const u = new URL('../img/sp-first-' + k + '.webp', here).href; const im = new Image(); im.onload = () => { if (k === kind && !(main && main.at >= 0)) { film.width = im.naturalWidth; film.height = im.naturalHeight; film.getContext('2d', { alpha: false }).drawImage(im, 0, 0); } }; im.src = u; };
  async function load() {
    const k = kind;
    if (main) { main.close(); main = null; }
    try { const r = await reel(url(k === 'wide' ? 'wide-scroll' : k), film, (n) => around(n / LAST)); if (k !== kind) return r.close(); main = r; last = 0; ask(); } catch { giveUp(); }
  }
  // Colour of the page around the film, the words, and the hand cursor, at moment t of the film (0 to 1).
  function around(t) {
    const dark = ss(.70, .82, t), c = [245, 241, 232].map((v, i) => Math.round(Math.min(255, mix(v, 15, dark) * mix(1, [1.16, .84, .62][i], 4 * dark * (1 - dark))))), bg = `rgb(${c})`;
    if (bg !== bgWas) stage.style.setProperty('--bg', bgWas = bg);
    const on = t < .11 ? 0 : t < .44 ? 1 : t < .72 ? 2 : t < .80 ? -1 : 3, free = t > .995, key = on + (free ? 't' : ''); if (key === was) return; was = key;
    steps.forEach((s, i) => s.classList.toggle('on', i === on)); root.classList.toggle('now', t >= .8); root.classList.toggle('can-turn', free);
  }

  // Home page: plays once, by the clock. Story page: the scroll place picks the picture.
  const read = () => { const r = root.getBoundingClientRect(); goal = cl(-r.top / (r.height - H)); ask(); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function tick(now) { raf = 0; const gap = last ? Math.min(100, now - last) : 0, k = 1 - Math.exp(-Math.min(50, gap || 16) / 90); last = now;
    if (brief && main) { if (seen && main.at >= 0) p = Math.min(1, p + gap / 1000 / LONG); main.show(Math.round(p * LAST)); if (p < 1 && (seen || main.at < 0)) ask(); }
    if (!brief) { p += (goal - p) * k; if (Math.abs(goal - p) < 5e-4) p = goal; if (main) main.show(Math.round(p * LAST));
      if (p < .99 && spinGoal) spin = spinGoal = 0; if (p !== goal) ask(); }
    spin += (spinGoal - spin) * k; if (Math.abs(spinGoal - spin) < 2e-3) spin = spinGoal;
    if (turn && turn.reel) turn.reel.show(((Math.round(spin / (2 * Math.PI) * STEPS) % STEPS) + STEPS) % STEPS);
    root.classList.toggle('turning', !!(turn && turn.reel && turn.reel.at >= 0 && (spin || x0 !== null)));
    if (spin !== spinGoal) ask(); }

  // Turning the house.
  const reach = async () => { if (turn || !root.classList.contains('can-turn')) return; const k = kind === 'wide' ? 'wide' : 'phone', cv = document.createElement('canvas'), mine = turn = { cv, reel: null };
    cv.className = 'sp-turn' + (k !== kind ? ' in-story' : ''); cv.setAttribute('aria-hidden', 'true'); film.after(cv);
    try { const r = await reel(url('turn-' + k), cv, ask); if (turn !== mine) return r.close(); mine.reel = r; r.show(0); ask(); } catch { cv.remove(); if (turn === mine) turn = null; } };
  const hold = root.querySelector('.sp-hold'); hold.addEventListener('pointermove', reach); hold.addEventListener('pointerdown', reach);
  hold.addEventListener('pointerdown', (e) => { if (root.classList.contains('can-turn')) { x0 = e.clientX - spinGoal * 260; hold.setPointerCapture(e.pointerId); } });
  hold.addEventListener('pointermove', (e) => { if (x0 !== null) { spinGoal = (e.clientX - x0) / 260; ask(); } });
  for (const n of ['pointerup', 'pointercancel']) hold.addEventListener(n, () => { x0 = null; ask(); });

  size(); around(0);
  addEventListener('resize', size); if (say) new ResizeObserver(size).observe(say);
  if (!brief) addEventListener('scroll', read, { passive: true });
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); near = true; load(); } }, { rootMargin: '200% 0px' }); io.observe(root);
  if (brief) { const go = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { go.disconnect(); seen = true; last = 0; ask(); } }, { threshold: .5 }); go.observe(root); }
})();
