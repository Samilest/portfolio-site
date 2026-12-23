// StyloPlan scene: plain WebGL, no library, drawn only when something moves.
// On the home page (.sp-brief) it plays once by itself when it comes into view; on the story
// page the visitor plays it by scrolling.
// The plan's own three pictures lie on the floor; walls, windows and doors rise from the
// same lines (measured by tools/styloplan/geom.py). Without WebGL, or when the visitor
// asks for less motion, the section stays a normal still section.
(function () {
  const here = document.currentScript.src, section = document.querySelector('.sp');
  if (!section || !window.WebGLRenderingContext || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  section.classList.add('live');
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); scene(); } }, { rootMargin: '300% 0px' });
  near.observe(section);
  const geom = {"walls": [[0.0567, 0.0941, 0.1025, 0.0996], [0.194, 0.0941, 0.2449, 0.0996], [0.2903, 0.0941, 0.3829, 0.0996], [0.5139, 0.0941, 0.5853, 0.0996], [0.6431, 0.0941, 0.7262, 0.0996], [0.7654, 0.0941, 0.843, 0.0996], [0.9001, 0.0941, 0.9422, 0.0996], [0.3382, 0.1468, 0.3605, 0.1508], [0.3382, 0.2046, 0.3605, 0.2083], [0.8012, 0.2053, 0.9422, 0.2097], [0.2339, 0.2262, 0.2683, 0.2302], [0.2914, 0.2262, 0.3441, 0.2302], [0.0567, 0.2559, 0.2017, 0.2599], [0.2277, 0.2562, 0.2379, 0.2599], [0.8012, 0.2654, 0.8305, 0.2694], [0.8525, 0.2657, 0.8627, 0.2694], [0.8587, 0.302, 0.9422, 0.3064], [0.2339, 0.3045, 0.3441, 0.3089], [0.6731, 0.3627, 0.8148, 0.3682], [0.8426, 0.3627, 0.9422, 0.3679], [0.2335, 0.3931, 0.3521, 0.3986], [0.4015, 0.3931, 0.4154, 0.3986], [0.0567, 0.3979, 0.0791, 0.4019], [0.1255, 0.3979, 0.1878, 0.4019], [0.0567, 0.4235, 0.1468, 0.4275], [0.2086, 0.4367, 0.2211, 0.4407], [0.2482, 0.4367, 0.3437, 0.4407], [0.2566, 0.4623, 0.2764, 0.466], [0.3228, 0.4623, 0.3437, 0.466], [0.3397, 0.4832, 0.3605, 0.4887], [0.3928, 0.4832, 0.4429, 0.4887], [0.5732, 0.4835, 0.6146, 0.4887], [0.6471, 0.4835, 0.6786, 0.4887], [0.1874, 0.4854, 0.2167, 0.4894], [0.4063, 0.5505, 0.4173, 0.5608], [0.4982, 0.5505, 0.5092, 0.5608], [0.5882, 0.5505, 0.5988, 0.5608], [0.0567, 0.5556, 0.0911, 0.5611], [0.157, 0.5556, 0.2167, 0.5611], [0.6731, 0.5556, 0.6999, 0.5611], [0.7936, 0.5556, 0.8217, 0.5611], [0.9151, 0.5556, 0.9422, 0.5611], [0.2116, 0.5893, 0.2452, 0.5948], [0.3111, 0.5893, 0.3452, 0.5948], [0.0567, 0.0941, 0.0622, 0.3583], [0.2335, 0.0941, 0.2379, 0.313], [0.3382, 0.0941, 0.3444, 0.3199], [0.9367, 0.0941, 0.9422, 0.1299], [0.3576, 0.1468, 0.3605, 0.1622], [0.9363, 0.1768, 0.9422, 0.3305], [0.3576, 0.1929, 0.3605, 0.2083], [0.8012, 0.2053, 0.8053, 0.306], [0.8587, 0.2053, 0.8627, 0.2723], [0.1837, 0.2559, 0.1878, 0.3671], [0.8734, 0.3342, 0.8777, 0.3679], [0.8009, 0.3353, 0.8053, 0.3682], [0.2335, 0.3371, 0.2379, 0.3986], [0.3386, 0.3518, 0.3441, 0.3986], [0.9363, 0.3547, 0.9422, 0.5611], [0.6731, 0.3627, 0.6786, 0.5611], [0.0567, 0.3891, 0.0622, 0.5611], [0.1837, 0.3931, 0.1878, 0.4063], [0.41, 0.3931, 0.4154, 0.4209], [0.1428, 0.3979, 0.1468, 0.4275], [0.1837, 0.4327, 0.1878, 0.4638], [0.2116, 0.4367, 0.2167, 0.5948], [0.2566, 0.437, 0.2606, 0.466], [0.3393, 0.437, 0.3452, 0.5948], [0.1874, 0.4594, 0.1947, 0.4982], [0.41, 0.4641, 0.4151, 0.4887], [0.1878, 0.5447, 0.1914, 0.5611], [0.4118, 0.0941, 0.4184, 0.0996], [0.4784, 0.0941, 0.485, 0.0996], [0.1837, 0.4367, 0.1914, 0.4407], [0.5095, 0.4835, 0.5172, 0.4887], [0.1918, 0.4597, 0.213, 0.4638], [0.8587, 0.2972, 0.8638, 0.3045], [0.8741, 0.306, 0.8792, 0.3111], [0.4769, 0.4833, 0.5172, 0.4887]], "open": [[0.1025, 0.0941, 0.194, 0.0996, 0, [0.1326, 0.1644]], [0.2449, 0.0941, 0.2903, 0.0996, 0, []], [0.3829, 0.0941, 0.4118, 0.0996, 0, []], [0.4184, 0.0941, 0.4784, 0.0996, 0, []], [0.485, 0.0941, 0.5139, 0.0996, 0, []], [0.7262, 0.0941, 0.7654, 0.0996, 0, []], [0.5853, 0.0941, 0.6431, 0.0996, 1, []], [0.843, 0.0941, 0.9001, 0.0996, 1, []], [0.0567, 0.3583, 0.0622, 0.3891, 0, []], [0.9367, 0.1299, 0.9422, 0.1768, 0, []], [0.9363, 0.3305, 0.9422, 0.3547, 0, []], [0.3382, 0.3199, 0.3444, 0.3518, 0, []], [0.0911, 0.5556, 0.157, 0.5611, 0, [0.1241]], [0.2452, 0.5893, 0.3111, 0.5948, 0, [0.2788]], [0.4429, 0.4832, 0.4769, 0.4887, 0, []], [0.5172, 0.4833, 0.5732, 0.4887, 0, []], [0.6146, 0.4835, 0.6471, 0.4887, 0, []], [0.3521, 0.3931, 0.4015, 0.3986, 0, [0.377]], [0.6999, 0.5556, 0.7936, 0.5611, 2, []], [0.8217, 0.5556, 0.9151, 0.5611, 2, []], [0.3605, 0.4832, 0.3928, 0.4887, 3, []]], "leaf": [[0.2265, 0.2301, 0.2283, 0.2559], [0.2681, 0.2301, 0.2699, 0.2523], [0.2378, 0.3128, 0.2618, 0.3146], [0.1582, 0.391, 0.184, 0.3929], [0.1582, 0.4064, 0.184, 0.4082], [0.2206, 0.4408, 0.2224, 0.4661], [0.8513, 0.2446, 0.8531, 0.2654], [0.8626, 0.2966, 0.8879, 0.2984], [0.877, 0.3097, 0.9001, 0.3115], [0.8146, 0.3359, 0.8165, 0.3626], [0.3608, 0.453, 0.3626, 0.4833]]};
  const src = ['drawing', 'day', 'night'].map((n) => new URL('../img/sp-plan-' + n + '.webp', here).href);
  function scene() {
  const root = document.querySelector('.sp'), cv = root.querySelector('canvas'), stage = root.querySelector('.sp-stage'), steps = [...root.querySelectorAll('.sp-step')];
  const opt = { antialias: false, alpha: false, powerPreference: 'low-power' };
  // The plan pictures are 2732 x 2048; only the newer context can shrink that shape cleanly.
  const full = !!window.WebGL2RenderingContext, gl = cv.getContext(full ? 'webgl2' : 'webgl', opt); if (!gl) { root.classList.remove('live'); return; }
  cv.addEventListener('webglcontextlost', () => root.classList.remove('live'));
  const brief = root.classList.contains('sp-brief'), LONG = 7000; let seen = false, play = false;
  const HW = 1535 / 2048, CX = .5, CY = .344;
  const wins = geom.open.filter((o) => o[4] < 2 && o[4] !== 3), NW = wins.length;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, 35713)) throw gl.getShaderInfoLog(o); return o; };
  const P = gl.createProgram();
  gl.attachShader(P, sh(35633, `attribute vec3 p; attribute vec2 k; uniform vec4 cam; uniform vec4 view; uniform vec2 mid; uniform highp float h; varying vec2 u; varying vec2 q; varying float z;
    void main(){ vec2 a=p.xy-mid; float c=cos(cam.x),s=sin(cam.x),C=cos(cam.y),S=sin(cam.y); float H=p.z*h;
      vec2 r=vec2(a.x*c-a.y*s,a.x*s+a.y*c); float d=cam.z; float w=d-(r.y*S+H*C); float dn=r.y*C-H*S;
      u=p.xy; q=k; z=p.z; gl_Position=vec4((r.x*d*view.x)+view.z*w,(-dn*d*view.y)+view.w*w,1.0202*w-.101,w); }`));
  gl.attachShader(P, sh(35632, `precision highp float; varying vec2 u; varying vec2 q; varying float z; uniform sampler2D A,B,C; uniform float line,night,rise,lamp,h; uniform vec4 win[${NW}];
    const vec3 day=vec3(.961,.945,.910); const vec3 dusk=vec3(.059,.059,.059); const vec3 gold=vec3(.82,.66,.38);
    void main(){ vec3 bg=mix(day,dusk,night); vec3 o; float k=q.x; vec3 sun=mix(vec3(1.),vec3(1.16,.84,.62),4.*night*(1.-night)); float nw=smoothstep(0.,.55,night),nt=smoothstep(.45,1.,night);
      if(k<.5){ vec2 t=vec2(u.x,u.y/${HW.toFixed(5)}); vec3 a=day,b=day,c=dusk; if(night<1.){ if(line<1.) a=min(texture2D(A,t,-.6).rgb/.937,1.)*day; if(line>0.) b=texture2D(B,t,-.6).rgb; }
        if(night>0.){ c=texture2D(C,t,-.6).rgb; c=max(c-vec3(.149,.153,.168),0.)*1.02+vec3(.059); float inh=step(.057,u.x)*step(u.x,.942)*step(.094,u.y)*step(u.y,.595);
        float g=0.; if(lamp>0.) for(int i=0;i<${NW};i++){ vec4 w=win[i]; vec2 e=max(max(w.xy-u,u-w.zw),0.); float d2=dot(e,e); g+=exp(-d2*620.)*.55+exp(-d2*90.)*.16; }
        c+=(vec3(.29,.215,.125)*inh*(.5+c*2.6)+gold*min(g,.95)*.62*(.45+c*1.6))*lamp; }
        o=mix(mix(a,b,step(u.x,line)),c,night);
        float m=fwidthless(u); o=mix(o,bg,m); vec2 e=abs(u-vec2(.5,${(HW / 2).toFixed(4)}))-vec2(.5,${(HW / 2).toFixed(4)});
        o=mix(bg,o,smoothstep(0.,-.02,max(e.x,e.y)));
        float l=abs(u.x-line); if(line>.0&&line<1.) o=mix(vec3(.757,.612,.298),o,smoothstep(.0011,.0018,l)); }
      else if(k<1.5||(k>2.5&&k<3.5)){ float n=q.y; vec3 top=mix(vec3(.175,.178,.185),vec3(.94,.92,.88),nt);
        float s=n<.5?0.:n<1.5?.96:n<2.5?.80:n<3.5?.88:.70; vec3 sd=mix(vec3(.93,.90,.84)*s*(.80+.20*z),mix(vec3(.62,.50,.33),vec3(.34,.30,.25),z)*s*mix(.55,1.,lamp),nw);
        if(k>2.5) top=mix(bg,top,smoothstep(.008,.045,h)); o=n<.5?top:sd; }
      else if(k>3.5){ float n=q.y; float s=n<.5?1.:n<1.5?.95:n<2.5?.82:n<3.5?.88:.74; vec3 dy=k<4.5?vec3(.24,.24,.25):k<5.5?vec3(.90,.88,.84):vec3(.80,.71,.57); vec3 nt2=k<4.5?vec3(.16,.13,.10):k<5.5?vec3(.40,.35,.28):vec3(.55,.42,.27);
        o=mix(dy,nt2,nw)*s; if(k>4.5&&k<5.5&&n>.5) o*=1.-.28*smoothstep(.10,.03,abs(fract(z/.86*4.)-.5)*-1.+.5); }
      else { o=mix(vec3(.60,.70,.74),vec3(1.,.80,.46),max(night,lamp)); gl_FragColor=vec4(o,mix(.42,.35+.55*lamp,night)); return; }
      gl_FragColor=vec4(o*sun,1.); }`.replace('float m=fwidthless(u); o=mix(o,bg,m);', 'float m=rise*max(smoothstep(.625,.66,u.y)*(1.-step(.33,u.x)*step(u.x,.42)*step(u.y,.632)),smoothstep(.09,.07,u.y)); o=mix(o,bg,m);')));
  gl.linkProgram(P); if (!gl.getProgramParameter(P, 35714)) throw gl.getProgramInfoLog(P); gl.useProgram(P);
  const v = [], glass = [];
  const quad = (o, a, b, c, d, k, n) => { for (const p of [a, b, c, a, c, d]) o.push(...p, k, n); };
  const box = (o, x0, y0, x1, y1, z0, z1, k) => {
    quad(o, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], k, 1); quad(o, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k, 3);
    quad(o, [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], k, 2); quad(o, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], k, 4);
    quad(o, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k, 0); };
  quad(v, [0, 0, 0], [1, 0, 0], [1, HW, 0], [0, HW, 0], 0, 0); const floorN = 6;
  geom.walls.forEach((b) => box(v, ...b, 0, 1, 1));
  // Kinds: 1 wall, 2 glass, 3 wall above an opening, 4 frame, 5 garage door, 6 door leaf.
  const FR = .0022, HEAD = .86;
  geom.open.forEach(([a, b, c, d, t, bars]) => {
    const flat = c - a > d - b, L0 = flat ? a : b, L1 = flat ? c : d, M = flat ? (b + d) / 2 : (a + c) / 2;
    // A piece from s to e along the wall, m its centre across the wall, w its thickness.
    const put = (o, s, e, z0, z1, k, w = .0026, m = M) => flat ? box(o, s, m - w / 2, e, m + w / 2, z0, z1, k) : box(o, m - w / 2, s, m + w / 2, e, z0, z1, k);
    box(v, a, b, c, d, HEAD, 1, 3);
    if (t === 3) return;
    if (t === 2) { box(v, a, b - .0012, c, b + .0008, 0, HEAD, 5); return; }
    const sill = t ? .012 : .33; if (!t) box(v, a, b, c, d, 0, sill, 1);
    const sash = (s, e, m) => { put(v, s, s + FR, sill, HEAD, 4, .0026, m); put(v, e - FR, e, sill, HEAD, 4, .0026, m); put(v, s + FR, e - FR, sill, sill + .035, 4, .0026, m); put(v, s + FR, e - FR, HEAD - .035, HEAD, 4, .0026, m); put(glass, s + FR, e - FR, sill + .035, HEAD - .035, 2, .0008, m); };
    if (t) { const mid = (L0 + L1) / 2; sash(L0, mid + FR / 2, M - .0014); sash(mid - FR / 2, L1, M + .0014); }
    else { const cut = [L0, ...bars, L1]; for (let i = 1; i < cut.length; i++) sash(cut[i - 1], cut[i], M); }
  });
  geom.leaf.forEach((b) => box(v, ...b, 0, .8, 6));
  const solidN = v.length / 5, all = new Float32Array(v.concat(glass)), N = all.length / 5;
  gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, all, 35044);
  for (const [n, s, o] of [['p', 3, 0], ['k', 2, 12]]) { const l = gl.getAttribLocation(P, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, 5126, false, 20, o); }
  const U = {}; for (const n of ['cam', 'view', 'mid', 'h', 'A', 'B', 'C', 'line', 'night', 'rise', 'lamp', 'win']) U[n] = gl.getUniformLocation(P, n);
  gl.uniform4fv(U.win, new Float32Array(wins.flatMap((w) => w.slice(0, 4))));
  const ext = gl.getExtension('EXT_texture_filter_anisotropic');
  let calm = Infinity;
  // Paper-coloured pixels stand in until each picture arrives, so the scene never waits.
  const stand = src.map((s, i) => { const tex = gl.createTexture(); gl.activeTexture(33984 + i); gl.bindTexture(3553, tex); gl.uniform1i(U['ABC'[i]], i);
    gl.texImage2D(3553, 0, 6408, 1, 1, 0, 6408, 5121, new Uint8Array(i === 2 ? [53, 54, 58, 255] : [245, 241, 232, 255])); return tex; });
  // One picture after another, in strips of one a frame: scrolling never waits for a big upload.
  const frame = () => new Promise((r) => setTimeout(r, 45));
  const load = async (s, i) => { const f = await (await fetch(s)).blob(), im = await (full ? createImageBitmap(f) : createImageBitmap(f, { resizeWidth: 2048, resizeHeight: 2048 }));
    const tex = gl.createTexture(), w = im.width, h = im.height, on = () => { gl.activeTexture(33987); gl.bindTexture(3553, tex); }; on();
    if (full) { gl.texStorage2D(3553, 12, 32856, w, h); for (let y = 0; y < h; y += 256) { const part = await createImageBitmap(im, 0, y, w, Math.min(256, h - y)); on(); gl.texSubImage2D(3553, 0, 0, y, 6408, 5121, part); part.close(); await frame(); } }
    else gl.texImage2D(3553, 0, 6408, 6408, 5121, im);
    im.close(); on(); gl.generateMipmap(3553); gl.texParameteri(3553, 10241, 9987); gl.texParameteri(3553, 10242, 33071); gl.texParameteri(3553, 10243, 33071); if (ext) gl.texParameterf(3553, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.activeTexture(33984 + i); gl.bindTexture(3553, tex); gl.deleteTexture(stand[i]); ask(); await frame(); };
  (async () => { for (const [i, s] of src.entries()) await load(s, i).catch(() => {}); calm = performance.now() + 700; begin(); })();
  const begin = () => { if (brief && seen && calm < Infinity && !play) { play = true; last = performance.now(); ask(); } };
  if (brief) { const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); seen = true; begin(); } }, { threshold: .5 }); io.observe(root); }
  const cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  let W, H, D, Q = 1, slow = 0, p = 0, goal = 0, spin = 0, spinGoal = 0, raf = 0, last = 0, was = '', bgWas = '', rest = false, idle = 0;
  // On a phone the house stands right under the words, however many lines they take.
  const say = brief && root.querySelector('.sp-say'); let under = 0, narrow = false;
  if (say) new ResizeObserver(() => size()).observe(say);
  const size = () => { W = stage.clientWidth; if (say) { narrow = W < 1000; under = narrow ? say.offsetTop + say.offsetHeight + 28 + Math.min(W, 720) * .4 : 0; stage.style.height = under ? Math.round(under + Math.min(W, 720) * .4 + 64) + 'px' : ''; } H = stage.clientHeight; fit(); read(); };
  // While it moves: enough pixels to stay smooth. As soon as it rests: every line drawn at full sharpness.
  const fit = () => { const px = devicePixelRatio || 1, top = (n) => Math.sqrt(n / (W * H));
    D = rest ? Math.min(Math.max(px * 2, 2), Math.max(px, 3), top(1e7)) : Math.max(.75, Math.min(Math.max(px, 1.25), 2, top(2.4e6)) * Q);
    const w = W * D | 0, h = H * D | 0; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  const read = () => { if (brief) return ask(); const r = root.getBoundingClientRect(); const g = cl(-r.top / (r.height - H)); if (g === goal && (r.bottom < 0 || r.top > H)) return; goal = g; ask(); };
  const ask = () => { clearTimeout(idle); if (!raf) raf = requestAnimationFrame(tick); };
  function tick(now) { raf = 0; const gap = now - last, dt = Math.min(50, gap || 16);
    // A slow graphics card gets fewer pixels; the hitch while the pictures load does not count.
    if (performance.now() > calm && gap < 400 && gap > 30) { if (++slow > 9 && D > .75) { slow = 0; Q *= .75; fit(); } } else slow = 0;
    last = now; const k = 1 - Math.exp(-dt / 90);
    if (brief) { if (play) p = goal = Math.min(1, p + Math.min(gap, 100) / LONG); } else p += (goal - p) * k; spin += (spinGoal - spin) * k; if (Math.abs(goal - p) < 2e-4) p = goal; if (Math.abs(spinGoal - spin) < 5e-4) spin = spinGoal;
    if (rest) { rest = false; fit(); }
    draw(); if (p !== goal || (play && p < 1) || spin !== spinGoal) ask(); else idle = setTimeout(() => { rest = true; fit(); draw(); }, 120); }
  function draw() { const ph = brief ? narrow : W < 810, K = ph && brief ? Math.min(W, 720) : W;
    const sweep = ss(.13, .38, p), up = ss(.46, .68, p), dark = ss(.70, .82, p), lamp = ss(.72, .88, p), turn = ss(.46, 1, p);
    const line = p < .125 ? 0 : mix(-.004, 1.004, sweep);
    // Flat: the whole sheet. Phones move in close and follow the gold line. Standing: the house alone.
    const near = ph && !brief ? ss(.06, .14, p) * (1 - ss(.38, .46, p)) : 0, flatW = ph ? mix(K * 1.02, W * 2.5, near) : Math.min(W * .70, (H - 84) / HW * 1.0);
    const houseW = ph ? K * .9 : Math.min(W * .68, H * 1.12), F = mix(flatW, houseW, up);
    const mx = mix(ph ? mix(.5, mix(.2, .8, sweep), near) : .5, CX, up), my = mix(ph ? mix(HW / 2, .345, near) : HW / 2, CY, up);
    const low = ph && brief ? under : 0, sx = mix(ph ? W / 2 : W - flatW / 2 - 16, ph ? W / 2 : W * .65, up), sy = mix(low || (ph ? mix(H * .62, H * .64, near) : H / 2 + 14), low || (ph ? H * .66 : H * .5), up);
    gl.uniform4f(U.cam, mix(0, ph ? -.95 : -.62, turn) + spin, mix(0, ph ? .78 : .88, up), 2.4, 0);
    gl.uniform4f(U.view, 2 * F / W, 2 * F / H, 2 * sx / W - 1, 1 - 2 * sy / H); gl.uniform2f(U.mid, mx, my);
    gl.uniform1f(U.h, .078 * up); gl.uniform1f(U.line, line); gl.uniform1f(U.night, dark); gl.uniform1f(U.lamp, lamp); gl.uniform1f(U.rise, ss(.44, .52, p));
    const c = [245, 241, 232].map((x, i) => Math.min(255, mix(x, 15, dark) * mix(1, [1.16, .84, .62][i], 4 * dark * (1 - dark)))); gl.clearColor(c[0] / 255, c[1] / 255, c[2] / 255, 1); const bg = `rgb(${c.map(Math.round)})`; if (bg !== bgWas) stage.style.setProperty('--bg', bgWas = bg);
    gl.enable(2929); gl.disable(3042); gl.depthMask(true); gl.clear(16640);
    if (up > .002) { gl.drawArrays(4, floorN, solidN - floorN); } gl.drawArrays(4, 0, floorN);
    if (up > .002) { gl.enable(3042); gl.blendFunc(770, 771); gl.depthMask(false); gl.drawArrays(4, solidN, N - solidN); }
    const on = p < .11 ? 0 : p < .44 ? 1 : p < .72 ? 2 : p < .80 ? -1 : 3; const key = on + (p > .86 ? 't' : ''); if (key !== was) { was = key; steps.forEach((s, i) => s.classList.toggle('on', i === on)); root.classList.toggle('now', p >= .8); root.classList.toggle('can-turn', p > .86); } }
  if (!brief) addEventListener('scroll', read, { passive: true }); addEventListener('resize', size);
  let x0 = null; cv.addEventListener('pointerdown', (e) => { if (p > .86) { x0 = e.clientX - spinGoal * 260; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', (e) => { if (x0 !== null) { spinGoal = (e.clientX - x0) / 260; ask(); } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { x0 = null; });
  size();
  }
})();
