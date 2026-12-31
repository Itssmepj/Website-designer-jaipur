// The hero street as live geometry. The flat drawing underneath stays in the page for clicks, keyboard,
// screen readers and browsers without WebGL; this module only takes over what is seen.
import { CanvasTexture, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { ball, rod, skew, smooth, type P } from './kit';
import { BAY, ROOF, figure, ground, house, interiors, mapPin, pigeon, rickshaw } from './street';
import { shops, START } from '../data/shops';

const VIEW = { l: -725, r: 725, t: 492, b: -78 }, DIST = 1500, EYE = 205;
const folkSpec = [
  { at: -150, z: 46, k: .98, skin: '#8f5a41', top: '#f7efe6', leg: '#e9dccf', wrap: '#b8442f' },
  { at: -121, z: 58, k: .92, skin: '#a86f52', sari: '#3d6288', drape: '#e3b468' },
  { at: 118, z: 60, k: .93, skin: '#9a6248', sari: '#4f7a66', drape: '#f0dcc0' },
  { at: 150, z: 44, k: .97, skin: '#a86f52', top: '#d9a24a', leg: '#f7efe6' },
  { at: 173, z: 58, k: .62, skin: '#a86f52', top: '#a84c38', leg: '#5a6b78' },
];
const SLATS = 30, SLAT_H = 7, LINTEL = 203;

export async function mount(street: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth <= 760;
  const canvas = document.createElement('canvas'); canvas.className = 'scene'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(), cam = new PerspectiveCamera();
  scene.add(new HemisphereLight('#fffaf8', '#e3b3a6', 2.2));
  const sun = new DirectionalLight('#fff6ee', 2.1); sun.position.set(-620, 900, 820); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -860, right: 860, top: 620, bottom: -420, near: 200, far: 2400 }); sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 3;
  scene.add(sun);

  const clay = new MeshStandardMaterial({ vertexColors: true, roughness: .92, side: DoubleSide });
  const solid = (g: Mesh['geometry'], m: MeshStandardMaterial | MeshBasicMaterial = clay) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  scene.add(solid(ground()));

  await document.fonts.load('600 60px "Hanken Grotesk"').catch(() => {});
  const tints = ['#d99b8c', '#d49384', '#dda294'];
  const slat = rod(SLAT_H * .54, 226, SLAT_H * .54, 14).rotateZ(Math.PI / 2).scale(1, 1, .75); // rounded, so each one catches the light
  const bays = shops.map((s, n) => {
    const i = n - START, g = new Group(); g.position.x = i * BAY; scene.add(g);
    const { walls, glass } = house(i, tints[(i + 6) % 3]); g.add(solid(walls));
    const glassMat = new MeshBasicMaterial({ color: '#6f3024' }); g.add(new Mesh(glass, glassMat));
    const warm = new MeshStandardMaterial({ vertexColors: true, roughness: .85, emissive: '#ffb27a', emissiveIntensity: 0 }); const inner = new Mesh(interiors[s.id](), warm); inner.visible = n === START; inner.position.x = i * 13; inner.receiveShadow = true; g.add(inner);
    // shutter: separate slats that ride up and stack behind the lintel
    const slats = new InstancedMesh(slat, new MeshStandardMaterial({ color: '#bd7f6b', roughness: .7, metalness: .1 }), SLATS); slats.instanceMatrix.setUsage(DynamicDrawUsage); slats.receiveShadow = true; slats.position.z = -30; slats.frustumCulled = false; g.add(slats);
    // sign
    const paint = document.createElement('canvas'); paint.width = 976; paint.height = 116; const tex = new CanvasTexture(paint); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
    const face = new Mesh(new PlaneGeometry(244, 29), new MeshStandardMaterial({ map: tex, roughness: .8, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .45 })); face.position.set(0, 228, 8); face.receiveShadow = true; g.add(face);
    // garland: marigolds along three hanging curves, threaded from the middle outwards
    const spots: P[] = []; for (const c of [0, -1, 1]) for (let k = 0; k <= 15; k++) { const t = c < 0 ? 1 - k / 15 : k / 15; spots.push([c * 78 - 39 + t * 78, 206 - 18 * 4 * t * (1 - t)]); }
    const flowers = new InstancedMesh(ball(3.7, 8), new MeshStandardMaterial({ roughness: 1 }), spots.length); flowers.castShadow = true; flowers.frustumCulled = false; g.add(flowers);
    spots.forEach((_, k) => flowers.setColorAt(k, new Color(['#f0a02a', '#e67f1d', '#f7bd45'][k % 3])));
    const pin = solid(mapPin()); pin.position.set(0, (i % 2 ? ROOF.high : ROOF.low) + 3, 8); pin.scale.setScalar(.56); g.add(pin);
    return { g, inner, glassMat, warm, slats, paint, tex, face, spots, flowers, pin, open: n === START ? 1 : 0, lift: 0, high: i % 2 !== 0 };
  });
  const lamp = new PointLight('#ffe2c0', 0, 420, 1.1); lamp.position.set(0, 168, -36); scene.add(lamp);

  const folk = folkSpec.map((s) => {
    const f = figure(s), g = new Group(), body = solid(f.body), legs = [-1, 1].map((d) => { const l = solid(f.leg); l.position.set(0, f.hip, d * 4.6); return l; });
    g.add(body, ...legs); g.scale.setScalar(s.k); g.position.set(s.at, 0, s.z); g.rotation.y = s.at > 0 ? Math.PI : 0; scene.add(g);
    return { ...s, g, legs, from: s.at, to: s.at, t: 1, time: 1, face: s.at > 0 ? Math.PI : 0 };
  });
  const auto = solid(rickshaw()); auto.position.set(-400, -11, 128); auto.rotation.y = -.16; let autoTo = -400; auto.scale.setScalar(.94); if (innerWidth > 900) scene.add(auto);
  const bird = pigeon(); for (const [x, y, d] of [[-430, ROOF.high, 1], [-212, ROOF.high, -1], [214, ROOF.high, 1], [404, ROOF.high, -1]]) { const b = solid(bird); b.position.set(x, y + 16, 0); b.rotation.y = d > 0 ? -.3 : Math.PI + .3; b.scale.setScalar(1.15); scene.add(b); }

  // --- painting and posing
  function letter(n: number, text: string, on: boolean) {
    const { paint, tex } = bays[n], c = paint.getContext('2d')!; c.fillStyle = on ? '#fffdf9' : '#f5e2d7'; c.fillRect(0, 0, 976, 116); c.strokeStyle = 'rgba(168,76,56,.35)'; c.lineWidth = 3; c.strokeRect(13, 13, 950, 90);
    c.fillStyle = on ? '#181513' : '#74382a'; c.textAlign = 'center'; c.textBaseline = 'middle'; let px = 72; do { c.font = `600 ${px}px "Hanken Grotesk", sans-serif`; px -= 2; } while (c.measureText(text).width > 900 && px > 16); c.fillText(text, 488, 62); tex.needsUpdate = true;
  }
  const m = new Matrix4(), q = new Quaternion(), v = new Vector3(), sc = new Vector3();
  function pose(b: (typeof bays)[number]) {
    const e = smooth(b.open), up = e * SLATS * SLAT_H + b.lift * 34 * (1 - e);
    for (let k = 0; k < SLATS; k++) { const y = (k + .5) * SLAT_H - 2 + up, over = y > LINTEL; m.compose(v.set(0, Math.min(y, LINTEL), over ? -6 : 0), q, sc.set(1, 1, 1)); b.slats.setMatrixAt(k, m); }
    b.slats.instanceMatrix.needsUpdate = true; b.inner.visible = up > 0;
    b.warm.emissiveIntensity = .07 * e; b.glassMat.color.set('#6f3024').lerp(new Color('#ffd48a'), e);
    const grown = Math.max(0, b.open * 1.6 - .6);
    b.spots.forEach(([x, y], k) => { const r = k % 16 / 15, s = Math.min(1, Math.max(0, grown * 2.2 - r * 1.2)); m.compose(v.set(x, y, 13 + Math.sin(k * 2.1)), q, sc.setScalar(Math.max(.0001, s * (k % 15 === 0 ? 1.5 : 1)))); b.flowers.setMatrixAt(k, m); }); b.flowers.instanceMatrix.needsUpdate = true; b.flowers.visible = grown > 0;
    const drop = Math.min(1, Math.max(0, b.open * 2 - 1)); b.pin.visible = drop > 0; b.pin.position.y = (b.high ? ROOF.high : ROOF.low) + 3 + (1 - drop) ** 2 * 24 + Math.sin(drop * Math.PI) * -3;
  }

  // --- viewpoint: the frustum is skewed so the shopfront plane always fills the frame exactly
  let mx = 0, my = 0, tx = 0, ty = 0;
  function aim() {
    skew(cam, VIEW, mx * 210, EYE + my * 34, DIST);
  }
  const svg = street.querySelector('svg')!;
  function size() { const w = svg.clientWidth, h = w * 570 / 1450, dpr = Math.min(devicePixelRatio, 2, Math.sqrt(5.2e6 / (w * h))); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); wake(); }

  let cur = Number(street.dataset.open ?? START), hover = -1, busy = 0, raf = 0, last = 0, seen = true;
  const names = shops.map((s) => s.sign);
  const wake = (ms = 0) => { busy = Math.max(busy, performance.now() + ms); if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function tick(now: number) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; let moving = false;
    bays.forEach((b, n) => {
      const goal = n === cur ? 1 : 0, was = b.open, lw = b.lift; b.open = still ? goal : goal > b.open ? Math.min(1, b.open + dt / 1.5) : Math.max(0, b.open - dt / .7);
      const lg = n === hover && n !== cur ? 1 : 0; b.lift += (lg - b.lift) * Math.min(1, dt * 9); if (Math.abs(lg - b.lift) < .004) b.lift = lg;
      if (was !== b.open || lw !== b.lift) { pose(b); moving = true; }
    });
    const o = bays[cur]; lamp.position.x += (o.g.position.x - lamp.position.x) * (o.open < .15 ? 1 : 0); lamp.intensity = smooth(o.open) * 330;
    for (const p of folk) {
      if (p.t < 1) { p.t = still ? 1 : Math.min(1, p.t + dt / p.time); const e = smooth(p.t), x = p.from + (p.to - p.from) * e; p.g.position.x = x; const step = p.t < 1 ? Math.sin(x * .085 / p.k) : 0; p.legs[0].rotation.z = step * .5; p.legs[1].rotation.z = -step * .5; p.g.position.y = Math.abs(step) * 1.6; moving = true; if (p.t === 1) p.face = p.at > 0 ? Math.PI : 0; }
      const d = p.face - p.g.rotation.y; if (!still && Math.abs(d) > .01) { p.g.rotation.y += d * Math.min(1, dt * 9); moving = true; } else p.g.rotation.y = p.face;
    }
    const gap = autoTo - auto.position.x; // the rickshaw keeps clear of whichever side is open
    if (Math.abs(gap) > .5) { // it swings round towards us, then sets off, so driver and auto always face the way they are going
      const turn = (gap > 0 ? -.16 : .16 - Math.PI) - auto.rotation.y; auto.rotation.y += still ? turn : Math.sign(turn) * Math.min(Math.abs(turn), dt * 3.2);
      auto.position.x += still ? gap : Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(0, Math.cos(turn)) * Math.min(330, 40 + Math.abs(gap) * 1.6, 40 + Math.max(0, 800 - Math.abs(gap)) * 1.6)); moving = true;
    }
    const k = Math.min(1, dt * 4.5); mx += (tx - mx) * k; my += (ty - my) * k; if (Math.abs(tx - mx) + Math.abs(ty - my) > .002) moving = true;
    aim(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
    if (seen && (moving || now < busy)) raf = requestAnimationFrame(tick);
  }

  street.addEventListener('bazaar', (e) => {
    const { cur: c, name } = (e as CustomEvent<{ cur: number; name: string }>).detail;
    names.forEach((_, n) => letter(n, n === c && name ? name : shops[n].sign, n === c));
    if (c !== cur) { cur = c; autoTo = c < START ? 400 : -400; folk.forEach((p, i) => { p.from = p.g.position.x; p.to = (c - START) * BAY + p.at; p.t = 0; p.time = Math.min(3.4, .9 + Math.abs(p.to - p.from) * .0045) + i * .09; p.face = p.to > p.from ? 0 : Math.PI; }); }
    wake(60);
  });
  street.querySelectorAll('.shop').forEach((s, n) => { s.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') { hover = n; wake(); } }); s.addEventListener('pointerleave', () => { hover = -1; wake(); }); });
  if (!still && matchMedia('(hover: hover)').matches) (street.closest('.hero') as HTMLElement).addEventListener('pointermove', (e) => { const r = street.getBoundingClientRect(); tx = (e.clientX / innerWidth) * 2 - 1; ty = Math.max(-1, Math.min(1, (r.top + r.height / 2 - e.clientY) / innerHeight * 2)); wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(street);
  canvas.addEventListener('webglcontextlost', () => street.classList.remove('is3d'));

  bays.forEach((b, n) => { b.open = n === cur ? 1 : 0; pose(b); letter(n, shops[n].sign, n === cur); }); lamp.position.x = bays[cur].g.position.x;
  folk.forEach((p) => { p.g.position.x = p.to = p.from = (cur - START) * BAY + p.at; });
  street.prepend(canvas); new ResizeObserver(size).observe(svg); size(); aim(); renderer.compile(scene, cam);
  requestAnimationFrame(() => requestAnimationFrame(() => street.classList.add('is3d')));
}
