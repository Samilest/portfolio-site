// The sample site's 3D perfume bottle, kept as the source of its pictures (tools/scent/stills.mjs). Not shipped live: it made the page slow.
// mount(host, opts) -> { step(n), mood(i), engrave(text), visible(bool) }
import * as THREE from './three.module.js';

// Every look is a set of targets; the scene eases from one to the next.
const PLAIN = { a: '#e3e1dd', b: '#8d8a86', type: '#ffffff', juice: '#f4f2ee', dens: 2.6, metal: '#c9c9cb', cap: '#2a2a2b', stone: '#77746f', glow: '#ffffff', petal: '#ffffff', petals: 0 };
const MOODS = [
  { a: '#a3131f', b: '#190305', type: '#ff5a4d', juice: '#ff9a5c', dens: 1.5, metal: '#e0b06a', cap: '#12090a', stone: '#25080a', glow: '#ff5a3c', petal: '#b3101d', petals: 1 },
  { a: '#23408f', b: '#04060f', type: '#8fb0ff', juice: '#9db6ff', dens: 1.5, metal: '#cfd6e6', cap: '#080a14', stone: '#0b1024', glow: '#6d8dff', petal: '#5d78d8', petals: 1 },
  { a: '#4d6b2f', b: '#070c05', type: '#d9ee9a', juice: '#dcec8e', dens: 1.5, metal: '#d9c07a', cap: '#0a0e08', stone: '#141c0d', glow: '#cfe88a', petal: '#eef2d8', petals: 1 },
];

function roundedBox(w, h, d, r, bevel) {
  const x = -w / 2 + bevel, y = -h / 2 + bevel, W = w - 2 * bevel, H = h - 2 * bevel, s = new THREE.Shape();
  s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r);
  s.lineTo(x + W, y + H - r); s.quadraticCurveTo(x + W, y + H, x + W - r, y + H);
  s.lineTo(x + r, y + H); s.quadraticCurveTo(x, y + H, x, y + H - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 10, curveSegments: 16 });
  g.translate(0, 0, -(d - 2 * bevel) / 2);
  return g;
}

// Studio lighting as reflections: long soft boxes in a dark room.
function studio(renderer) {
  const s = new THREE.Scene();
  const card = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { k: { value: k } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ vec2 e = sin(3.14159*u); gl_FragColor = vec4(vec3(k*pow(e.x,1.4)*pow(e.y,.6)),1.); }' })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: 0x0b0b0c, side: THREE.BackSide })));
  card(-7, 2, -1, 2.4, 11, 2.6); card(7, 2, 1, 2, 11, 2.6); card(0, 9, 0, 8, 4, 4); card(5, 1, 8, 3.4, 9, 0.3); card(-6, 0, 7, 2, 9, 0.22);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.015).texture; p.dispose();
  return t;
}

export function mount(host, { still = false, bigWord = true, onready } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.environment = studio(renderer);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  // Backdrop: a glowing gradient with the name in it. It is opaque, so the bottle bends it.
  const word = (text) => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 430; do { g.font = `600 ${px}px "General Sans", Arial, sans-serif`; px -= 8; } while (g.measureText(text).width > 1980);
    g.fillText(text, 1024, 270);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
  };
  const U = { a: { value: new THREE.Color(PLAIN.a) }, b: { value: new THREE.Color(PLAIN.b) }, ty: { value: new THREE.Color(PLAIN.type) }, w1: { value: word('PERFUME') }, w2: { value: word('NOCTELLE') }, mixW: { value: 0 }, cx: { value: 0 }, wx: { value: 0 }, span: { value: 8.6 } };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.ShaderMaterial({
    uniforms: U, toneMapped: false,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 a,b,ty; uniform sampler2D w1,w2; uniform float mixW,cx,span,wx;
      float n(vec2 q){ return fract(sin(dot(q, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 q = p - vec2(cx, .35); float d = length(q*vec2(.78,1.)); vec3 c = mix(a, b, smoothstep(.2, 5.4, d)); c += a*1.1*exp(-dot(q+vec2(0.,1.1),q+vec2(0.,1.1))*.42)*mixW;
        vec2 uv = vec2((p.x-wx)/span + .5, (p.y-.55)/(span*.25) + .5);
        float inside = step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
        float k = mix(texture2D(w1,uv).r, texture2D(w2,uv).r, mixW)*inside;
        c = mix(c, ty, k*.92*${bigWord ? '1.' : '0.'}); c += (n(gl_FragCoord.xy)-.5)/190.;
        gl_FragColor = vec4(c,1.); 
        #include <colorspace_fragment>
      }` }));
  back.position.z = -3.2; scene.add(back);

  // Stone plinth.
  const stone = new THREE.MeshStandardMaterial({ color: PLAIN.stone, roughness: 0.62, metalness: 0, envMapIntensity: 0.7 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 128), stone);
  plinth.position.y = -1.52; plinth.receiveShadow = true; scene.add(plinth);

  const bottle = new THREE.Group(); scene.add(bottle);
  // Perfume: bends the backdrop and tints it with depth.
  const juice = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.02, metalness: 0, transmission: 1, ior: 1.5, thickness: 1.5, attenuationColor: new THREE.Color(PLAIN.juice), attenuationDistance: PLAIN.dens, envMapIntensity: 0.6 });
  const fill = new THREE.Mesh(roundedBox(1.5, 1.62, 0.56, 0.13, 0.09), juice); fill.position.y = -0.22; bottle.add(fill);
  // Glass: only its reflections are drawn, added over everything behind it.
  const glass = new THREE.MeshPhysicalMaterial({ color: '#000', roughness: 0.015, metalness: 0, ior: 1.75, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const shell = new THREE.Mesh(roundedBox(1.78, 2.14, 0.8, 0.2, 0.12), glass); shell.position.y = -0.2; shell.renderOrder = 3; shell.castShadow = true; bottle.add(shell);
  const inner = new THREE.Mesh(roundedBox(1.56, 1.86, 0.6, 0.15, 0.1), glass.clone()); inner.material.side = THREE.BackSide; inner.material.envMapIntensity = 0.45; inner.position.y = -0.13; inner.renderOrder = 2; bottle.add(inner);
  const metal = new THREE.MeshStandardMaterial({ color: PLAIN.metal, roughness: 0.2, metalness: 1, envMapIntensity: 1.3 });
  const part = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; bottle.add(m); return m; };
  part(new THREE.CylinderGeometry(0.3, 0.33, 0.13, 64), metal, 0.93);
  part(new THREE.CylinderGeometry(0.265, 0.265, 0.1, 64), metal, 1.03);
  const capMat = new THREE.MeshPhysicalMaterial({ color: PLAIN.cap, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 });
  const cap = part(new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.385, 0.025], [0.385, 0.64], [0.36, 0.68], [0.3, 0.69], [0, 0.69]].map(([x, y]) => new THREE.Vector2(x, y)), 96), capMat, 1.08);
  part(new THREE.TorusGeometry(0.386, 0.012, 12, 96).rotateX(Math.PI / 2), metal, 1.13);
  part(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 12), new THREE.MeshStandardMaterial({ color: '#e9e4da', roughness: 0.4 }), 0.1).castShadow = false;

  // Front lettering: brand name and the visitor's engraving.
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 1024; const lg = lc.getContext('2d');
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace; ltex.anisotropy = 8;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: ltex, transparent: true, depthWrite: false, toneMapped: false }));
  label.position.set(0, -0.2, 0.405); label.renderOrder = 4; bottle.add(label);
  let name = '', cur = 1;
  const letter = () => {
    lg.clearRect(0, 0, 1024, 1024); lg.textAlign = 'center'; lg.fillStyle = cur === 1 ? '#2b2b2b' : moodAt === 2 ? '#14210a' : '#fff6e6';
    const put = (t, y, px, gap, max = 900) => { lg.letterSpacing = gap + 'px'; do { lg.font = `500 ${px}px "General Sans", Arial, sans-serif`; px -= 2; } while (lg.measureText(t).width > max); lg.fillText(t, 512 + gap / 2, y); };
    if (cur === 1) put('Eau de parfum', 560, 62, 2);
    else { put('NOCTELLE', 470, 104, 22); put('EAU DE PARFUM', 540, 32, 10); if (cur === 3 && name) { lg.fillRect(472, 640, 80, 3); put(name, 775, 128, 1, 860); } }
    ltex.needsUpdate = true;
  };

  // Petals drift through the air; some pass behind the glass and bend with it.
  const pg = new THREE.PlaneGeometry(0.34, 0.46, 8, 10), pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), v = Math.min(1, Math.max(0, y / 0.46 + 0.5)), wide = Math.sin(Math.PI * Math.pow(v, 0.72)) * 0.95 + 0.04; pos.setXYZ(i, x * wide, y, x * x * 2.4 + y * y * 0.9); }
  pg.computeVertexNormals();
  const petalMat = new THREE.MeshStandardMaterial({ color: PLAIN.petal, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.9 });
  const N = 34, petals = new THREE.InstancedMesh(pg, petalMat, N), dummy = new THREE.Object3D();
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const seeds = Array.from({ length: N }, (_, i) => ({ x: (rnd(i, 1) - 0.5) * 9, y: rnd(i, 2) * 7, z: -2.6 + rnd(i, 3) * 3.9, s: 0.5 + rnd(i, 4) * 0.75, v: 0.12 + rnd(i, 5) * 0.16, r: rnd(i, 6) * 6.28 }));
  petals.frustumCulled = false; scene.add(petals);

  const key = new THREE.SpotLight('#fff', 90, 20, 0.5, 0.8); key.position.set(-3, 6, 4.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.target = plinth; scene.add(key);
  const glow = new THREE.PointLight(PLAIN.glow, 14, 12); glow.position.set(0.6, 0.6, -2.4); scene.add(glow);
  const rim = new THREE.PointLight('#fff', 12, 10); rim.position.set(3, 2, 1.5); scene.add(rim);

  // State and easing.
  let look = PLAIN, moodAt = 0, shown = false, raf = 0, last = 0, t = 0, dirty = 90;
  const now = { side: 0, mixW: 0, petals: 0, cx: 0, dens: PLAIN.dens, pop: 0 };
  const C = (hex) => new THREE.Color(hex), pairs = () => [[U.a.value, look.a], [U.b.value, look.b], [U.ty.value, look.type], [juice.attenuationColor, look.juice], [metal.color, look.metal], [capMat.color, look.cap], [stone.color, look.stone], [glow.color, look.glow], [petalMat.color, look.petal]];
  let yaw = -0.42, yawTo = -0.42, pitch = 0, pitchTo = 0, held = null, spin = 0, narrow = false;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { held = e.clientX; el.setPointerCapture(e.pointerId); host.classList.add('held'); wake(); });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    if (held !== null) { yawTo += (e.clientX - held) * 0.011; held = e.clientX; } else if (e.pointerType === 'mouse') pitchTo = ((e.clientY - r.top) / r.height - 0.5) * 0.12;
    wake();
  });
  for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { held = null; host.classList.remove('held'); const turn = Math.PI * 2; yawTo = Math.round((yawTo + 0.42) / turn) * turn - 0.42 + Math.max(-0.5, Math.min(0.5, ((yawTo + 0.42) % turn + turn * 1.5) % turn - turn / 2)); wake(); });

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    narrow = w < 700;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 1.75 : 1.5)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); wake();
  };
  const frame = (ms) => {
    raf = 0; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; t += still ? 0 : dt;
    const e = still ? 1 : 1 - Math.exp(-dt * 3.4), q = still ? 1 : 1 - Math.exp(-dt * 7);
    for (const [c, to] of pairs()) c.lerp(C(to), e);
    now.mixW += ((cur > 1 ? 1 : 0) - now.mixW) * e; now.petals += (look.petals - now.petals) * e; now.dens += (look.dens - now.dens) * e;
    now.cx += ((cur === 3 && !narrow ? -0.95 : 0) - now.cx) * e; now.side += ((cur === 3 && !narrow ? 1 : 0) - now.side) * e; now.pop *= still ? 0 : Math.exp(-dt * 3);
    U.mixW.value = now.mixW; juice.attenuationDistance = now.dens;
    yaw += (yawTo + Math.sin(t * 0.5) * 0.16 - yaw) * q; pitch += (pitchTo - pitch) * q; spin += ((cur - 1) * Math.PI * 2 - spin) * (still ? 1 : 1 - Math.exp(-dt * 2.6));
    bottle.rotation.y = yaw + spin; bottle.position.set(now.cx, Math.sin(t * 0.9) * 0.02 + 0.02 + now.pop * 0.1, 0); plinth.position.x = now.cx; U.cx.value = now.cx * 1.5; glow.position.x = now.cx + 0.6;
    const dist = narrow ? 10.8 : 7.6; cam.position.set(0, 0.55 + pitch * 6, dist); cam.lookAt(0, narrow ? -0.42 : 0.08, 0);
    // The name always fits the width of the view at the backdrop's depth.
    const view = 2 * Math.tan(Math.PI / 12) * (dist + 3.2) * cam.aspect, free = 1 - 390 / Math.max(800, host.clientWidth) * now.side; // the panel takes 390px
    U.span.value = Math.min(9.4, view * 0.92 * free); U.wx.value = -view * (1 - free) / 2;
    seeds.forEach((s, i) => { const y = ((s.y - t * s.v) % 7 + 7) % 7 - 3.2; dummy.position.set(s.x + Math.sin(t * 0.35 + s.r) * 0.4, y, s.z); dummy.rotation.set(t * 0.35 * s.v * 5 + s.r, s.r * 2 + t * 0.25, s.r * 3 + t * 0.14); const near = Math.abs(s.x - now.cx) < 1.5 && s.z > -0.8 ? 0 : 1; dummy.scale.setScalar(s.s * now.petals * near + 1e-4); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix); });
    petals.instanceMatrix.needsUpdate = true;
    renderer.render(scene, cam);
    if (onready) { onready(); onready = null; }
    if (shown && (!still || dirty-- > 0)) raf = requestAnimationFrame(frame);
  };
  const wake = () => { dirty = 2; if (shown && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(size).observe(host); size(); letter();
  Promise.all(['600 100px "General Sans"', '500 100px "General Sans"'].map((f) => document.fonts.load(f))).then(() => { U.w1.value = word('PERFUME'); U.w2.value = word('NOCTELLE'); letter(); wake(); });
  return {
    step(n) { if (n === cur) return; cur = n; look = n === 1 ? PLAIN : MOODS[moodAt]; now.pop = 1; letter(); wake(); },
    mood(i) { moodAt = i; if (cur > 1) look = MOODS[i]; now.pop = 1; letter(); wake(); },
    engrave(s) { name = s; letter(); wake(); },
    visible(v) { shown = v; if (v) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
  };
}
