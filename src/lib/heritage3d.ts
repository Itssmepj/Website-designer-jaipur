// The Jaipur scenes between sections: the lake palace, the paper kites and the Hawa Mahal.
import { Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, type BufferGeometry } from 'three';
import { Kit, ball, box, skew, smooth, tube } from './kit';
import { ridge } from './street';
import { bird, kite, palaceBase, palaceRoof, palaceStorey, shikara, waterPalace } from './jaipur';
import { daylight, mesh, show, still } from './stage';
import { FLOOR, FRAME, STOREY, columns, windows } from '../data/mahal';

export function lake(host: HTMLElement) {
  const scene = new Scene(), cam = new PerspectiveCamera(), sun = daylight(scene, 420, 1024, [-.7, .8, .9]); sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
  const paint = new MeshBasicMaterial({ vertexColors: true });
  for (const [z, g, s] of [[-700, ridge(2.1, 250, 60, '#fbeae2'), .62], [-480, ridge(5.2, 150, 44, '#f7dccf'), .6]] as const) { const m = new Mesh(g, paint); m.position.set(0, 0, z); m.scale.setScalar(s); scene.add(m); }
  const g = waterPalace(), palace = mesh(g); palace.position.set(50, 0, -60); scene.add(palace);
  // the reflection is the same model turned upside down beneath a sheet of clear water
  const twin = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: 2 })); twin.position.copy(palace.position); twin.scale.set(1, -.8, 1); scene.add(twin);
  const water = new Mesh(new PlaneGeometry(2600, 1400), new MeshBasicMaterial({ color: '#e6eef1', transparent: true, opacity: .74 })); water.rotation.x = -Math.PI / 2; water.position.z = 60; scene.add(water);
  const k = new Kit(); for (let i = 0; i < 26; i++) k.add(box(50 + (i * 37) % 90, .6, 1.8), '#ffffff', { at: [-460 + (i * 173) % 1040, .6, 10 + (i * 61) % 240] });
  const ripples = new Mesh(k.bake(), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); scene.add(ripples);
  const boat = mesh(shikara()); boat.castShadow = false; boat.position.set(-270, 0, 120); scene.add(boat); const birds = Array.from({ length: 5 }, (_, i) => { const b = new Mesh(bird(), paint); b.position.set(150 + i * 26, 210 + (i * 17) % 30, -20); scene.add(b); return b; });
  let t = 0;
  show(host, { scene, cam, frame: (w, h) => { const r = 600, H = r * 2 * h / w; skew(cam, { l: -r, r, b: -88, t: H - 88 }, 0, 150, 1300); }, step: (dt) => {
    if (still) return; t += dt; boat.position.x = -270 + Math.sin(t * .16) * 60; boat.position.y = Math.sin(t * 1.3) * .8; boat.rotation.z = Math.sin(t * 1.1) * .02; ripples.position.x = Math.sin(t * .45) * 16;
    birds.forEach((b, i) => { b.position.x = 150 + i * 26 + Math.sin(t * .2 + i) * 22; b.position.y = 210 + (i * 17) % 30 + Math.sin(t * .7 + i * 2) * 5; b.scale.y = 1 + Math.sin(t * 7 + i) * .7; }); return true;
  } });
}

export function kites(hosts: HTMLElement[]) {
  hosts.forEach((host, n) => {
    const scene = new Scene(), cam = new PerspectiveCamera(), [a, b, c] = host.dataset.paper!.split(','); daylight(scene, 160, 512, [-.6, .7, 1]);
    const g = new Group(), paper = mesh(kite(a, b, c)); g.add(paper); scene.add(g);
    const line = new Mesh(tube([[0, 0, 4], [16, -60, 16], [-12, -120, 20], [12, -205, 10]], .7), new MeshBasicMaterial({ color: '#cf8d77' })); g.add(line);
    let t = n * 2.6; const pose = () => { paper.rotation.set(-.24 + Math.sin(t * .9) * .14, -.34 + Math.sin(t * .62 + 1) * .38, Math.sin(t * .8) * .05); g.rotation.z = Math.sin(t * .5) * .07; g.position.y = Math.sin(t * .7) * 4; }; pose();
    show(host, { scene, cam, frame: () => skew(cam, { l: -90, r: 90, t: 85, b: -215 }, 0, 0, 620), step: (dt) => { if (still) return; t += dt; pose(); return true; } });
  });
}

/** `state.lit` holds one flag per window; windows close to (nx, ny) brighten while `near` is set; `state.warm` runs from 0 (dusk) to 1 (sunlit). */
export function mahal(host: HTMLElement, state: { lit: boolean[]; warm: number; near: boolean; nx: number; ny: number }) {
  const scene = new Scene(), cam = new PerspectiveCamera();
  const sky = new HemisphereLight('#fff0e8', '#c98673', 1.8), sun = new DirectionalLight('#ffe3cc', 2.4); sun.position.set(-620, 640, 620); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -1150, right: 1150, top: 640, bottom: -560, near: 100, far: 2600 }); sun.shadow.mapSize.set(2048, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; scene.add(sky, sun);
  const stone = new MeshStandardMaterial({ vertexColors: true, roughness: .95, side: 2 }), dusk = new Color('#d9998a'), noon = new Color('#fff1ea');
  const m = new Matrix4(), q = new Quaternion(), v = new Vector3(), one = new Vector3(1, 1, 1), turnY = [-Math.PI / 4, 0, Math.PI / 4].map((a) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a));
  const storeys = columns.flatMap((c) => Array.from({ length: c.storeys }, (_, r) => ({ c, r })));
  const many = (g: BufferGeometry, n: number, mat: MeshStandardMaterial | MeshBasicMaterial = stone) => { const o = new InstancedMesh(g, mat, n); o.castShadow = o.receiveShadow = mat === stone; o.frustumCulled = false; o.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(o); return o; };
  const domes = columns.filter((c) => c.dome), curved = columns.filter((c) => !c.dome);
  const walls = many(palaceStorey(), storeys.length), base = many(palaceBase(), columns.length), roofA = many(palaceRoof(true), domes.length), roofB = many(palaceRoof(false), curved.length);
  const panes = many(box(1, 1, 1), windows.length, new MeshBasicMaterial()), doors = many(box(30, 32, 1), columns.length, new MeshBasicMaterial());
  const dark = new Color('#4f1b11'), lamp = new Color('#ffcf85'), bright = new Color('#fff6e2'), glow = windows.map((w, i) => (state.lit[i] ? lamp : dark).clone()), hue = new Color();
  columns.forEach((c, i) => doors.setColorAt(i, c.i ? dark : lamp));

  const flying = ([[-404, 358, '#ffe9d6', '#f7cdb8', .34, -248, 236], [410, 392, '#f6b84f', '#fbdc9c', .3, 276, 296], [-270, 420, '#f3b7a4', '#fbdccf', .22, -156, 296]] as const).map(([x, y, a, b, s, ax, ay], n) => {
    const g = new Group(), p = mesh(kite(a, b, '#c4614c')); p.scale.setScalar(s); p.position.set(x - ax, y - ay, 0); p.rotation.z = n % 2 ? .25 : -.28; g.add(p, new Mesh(tube([[x - ax, y - ay, 0], [(x - ax) / 2 - 8, (y - ay) / 2 - 30, 0], [0, 0, 0]], .5), new MeshBasicMaterial({ color: '#d59a88' }))); g.position.set(ax, ay, -12); scene.add(g); return { g, p };
  });
  const sparks = new Kit(); for (const [x, y] of [[60, 60], [128, 150], [262, 26], [92, 236], [420, 60], [812, 34], [905, 96], [1088, 128], [1150, 40], [1132, 226], [742, 14], [470, 10]]) sparks.add(ball(1.4, 6), '#f0c4b4', { at: [x - 600, FRAME - y, -60] }); scene.add(new Mesh(sparks.bake(), new MeshBasicMaterial({ vertexColors: true })));

  let t = 0, rise = still ? 9 : 0, warm = state.warm, ex = 0, tx = 0, seen = still;
  const lift = (i: number) => (1 - smooth(Math.min(1, Math.max(0, rise * .9 - Math.abs(i) * .08)))) * -(FLOOR + STOREY * 5.8);
  function place() {
    storeys.forEach(({ c, r }, n) => walls.setMatrixAt(n, m.compose(v.set(c.x, FLOOR + r * STOREY + lift(c.i), 0), q, one)));
    columns.forEach((c, n) => { base.setMatrixAt(n, m.compose(v.set(c.x, 0, 0), q, one)); doors.setMatrixAt(n, m.compose(v.set(c.x, 14, 4), q, one)); });
    for (const [o, set] of [[roofA, domes], [roofB, curved]] as const) set.forEach((c, n) => o.setMatrixAt(n, m.compose(v.set(c.x, FLOOR + c.storeys * STOREY + lift(c.i), 0), q, one)));
    const size = [new Vector3(14, 30, 1), new Vector3(28, 36, 1)]; windows.forEach((w, n) => panes.setMatrixAt(n, m.compose(v.set(w.x - w.side * 2, w.y + (w.side ? 1 : 2) + lift(w.col - 12), w.side ? 9.4 : 19), turnY[w.side + 1], size[w.side ? 0 : 1])));
    for (const o of [walls, base, doors, roofA, roofB, panes]) o.instanceMatrix.needsUpdate = true; sun.shadow.needsUpdate = true;
  }
  sun.shadow.autoUpdate = false; place();
  if (!still) { new IntersectionObserver(([e], io) => { if (e.isIntersecting) { seen = true; io.disconnect(); } }, { threshold: .12 }).observe(host); addEventListener('pointermove', (e) => { tx = e.pointerType === 'mouse' ? (e.clientX / innerWidth) * 2 - 1 : 0; }, { passive: true }); }
  return show(host, { scene, cam, frame: (w, h) => { const r = FRAME * w / h / 2; skew(cam, { l: -r, r, t: FRAME, b: 0 }, ex * 190, 150, 1500); }, step: (dt) => {
    if (seen && rise < 2.4) { rise += dt; place(); }
    const k = still ? 1 : Math.min(1, dt * 5); warm += (state.warm - warm) * k * .4; if (still) warm = state.warm; stone.color.copy(dusk).lerp(noon, warm);
    windows.forEach((w, n) => { const c = glow[n].lerp(state.near && Math.abs(w.x - state.nx) < 70 && Math.hypot(w.x - state.nx, w.y - state.ny) < 62 ? bright : state.lit[n] ? lamp : dark, k); panes.setColorAt(n, hue.copy(c)); }); panes.instanceColor!.needsUpdate = true;
    ex += (tx - ex) * Math.min(1, dt * 3); t += dt; flying.forEach(({ g, p }, n) => { g.rotation.z = Math.sin(t * .45 + n * 2) * .07; p.rotation.y = Math.sin(t * .8 + n) * .5; p.rotation.x = Math.sin(t * .6 + n) * .2; });
    return !still;
  } });
}
