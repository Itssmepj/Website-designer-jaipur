// "How it works" as three small stages: a chat with the baker, their site going up on scaffolding, and the bakery on the map.
import { Color, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, Vector3, type Object3D } from 'three';
import { Kit, ball, box, cut, rect, ring, rod, slab, turn, foilArch, band, tube } from './kit';
import { figure, mapPin, merlons, rickshaw } from './street';
import { city, spot } from './citymap';
import { daylight, label, mesh, show, still } from './stage';

const ink = '#181513', geru = '#a84c38', white = '#fffdfb', pale = '#fbe4db', green = '#1fa855', mint = '#d9fdd3', crust = '#d08a52';
const plain = (g: Parameters<typeof mesh>[0], color: string) => mesh(g, new MeshStandardMaterial({ color, roughness: .8, emissive: color, emissiveIntensity: color === white ? .24 : .05 }));
const clamp = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => 1 - (1 - clamp(x)) ** 3;
const back = (x: number) => { x = clamp(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x ** 2; };
type Act = (t: number) => void;
/** Grow `o` out of its own origin at second `at`. */
const pop = (o: Object3D, at: number, time = .5): Act => (t) => { const s = back((t - at) / time); o.visible = t > at; o.scale.setScalar(Math.max(.001, s)); };
/** Fly `o` in from `from` and settle where it was placed. */
const fly = (o: Object3D, at: number, from: [number, number, number], time = .75): Act => { const home = o.position.clone(), off = new Vector3(...from); return (t) => { const e = ease((t - at) / time); o.visible = t > at; o.position.copy(home).addScaledVector(off, 1 - e); o.rotation.x = (1 - e) * .5; o.scale.setScalar(.6 + .4 * e); }; };
const at = <T extends Object3D>(o: T, x: number, y: number, z = 0) => { o.position.set(x, y, z); return o; };
const group = (...o: Object3D[]) => { const g = new Group(); g.add(...o); return g; };

function loaf(k: Kit, x: number, y: number, z: number, s = 1) {
  k.add(ball(20, 26), crust, { at: [x, y + 11 * s, z], size: [1.5 * s, .74 * s, .8 * s] });
  for (const d of [-14, 0, 14]) k.add(tube([[-5, -9, 0], [0, 0, 0], [5, 9, 0]], 1.9, 10), '#f6dcb4', { at: [x + d * s, y + (23 - Math.abs(d) * .14) * s, z + 8 * s], rot: [-1, 0, 0], size: s });
}
const cup = (k: Kit, x: number, y: number, z: number, s: number, c = geru) => { k.add(turn([[0, 0], [11, 0], [14, 6], [15, 24], [13.4, 24], [12, 7], [0, 4]], 26), c, { at: [x, y, z], size: s }); k.add(ring(7, 2, Math.PI * 2, 18), c, { at: [x + 17 * s, y + 13 * s, z], size: s }); k.add(rod(13, 1, 13, 24), '#6b3a28', { at: [x, y + 20 * s, z], size: s }); };
function person(o: Parameters<typeof figure>[0], hat = false) {
  const f = figure(o), legs = [-1, 1].map((d) => at(mesh(f.leg), 0, f.hip, d * 4.6)), g = group(mesh(f.body), ...legs);
  if (hat) { const k = new Kit(); k.add(rod(7.6, 6, 7.8, 20), '#ffffff', { at: [-.6, 98, 0] }); for (let i = 0; i < 6; i++) k.add(ball(4.6, 10), '#ffffff', { at: [-.6 + Math.cos(i * 1.05) * 4.8, 104, Math.sin(i * 1.05) * 4.8] }); k.add(ball(5, 10), '#ffffff', { at: [-.6, 107, 0] }); g.add(mesh(k.bake())); }
  return Object.assign(g, { walk: (x: number) => { const s = Math.sin(x * .085); legs[0].rotation.z = s * .5; legs[1].rotation.z = -s * .5; } });
}
const baker = () => person({ skin: '#a86f52', top: '#fbf4ec', leg: '#5a6b78' }, true);
const maker = () => person({ skin: '#8f5a41', sari: '#3d6288', drape: '#e3b468' });
const badge = () => { const k = new Kit(); k.add(rod(13, 3, 13, 28), geru, { rot: [Math.PI / 2, 0, 0] }); for (const x of [-4, 4]) for (const y of [-4, 4]) k.add(slab(6, 6, 2, 1.8), x * y < 0 ? '#ffffff' : '#f2b8a4', { at: [x, y, 1.4] }); return mesh(k.bake()); };
const plinth = (top = '#f6d9cd') => { const k = new Kit(); k.add(turn([[0, -16], [292, -16], [296, -13], [296, -4], [292, 0], [0, 0]], 72), top); k.add(turn([[297, -11], [299, -11], [299, -6], [297, -6]], 72), '#fff6f0'); return mesh(k.bake()); };

function talk(): [Group, Act[]] {
  const g = group(plinth()), acts: Act[] = [], phone = at(new Group(), 34, 214, -20); phone.rotation.x = -.05; g.add(phone);
  phone.add(at(plain(slab(286, 424, 16, 34), '#2b211d'), 0, 0, -16), at(plain(slab(268, 406, 2, 26), '#fdf7f3'), 0, 0, -.5));
  phone.add(at(plain(slab(268, 58, 4, 24), white), 0, 174, 0), at(badge(), -104, 174, 6), at(label('Website Designers Jaipur', 14.5), -82, 181, 5), at(label('online', 12, { color: green, weight: 500 }), -82, 164, 5));
  const say = (text: string, mine: boolean, y: number, w: number, h: number, when: number) => { const b = group(at(plain(slab(w, h, 9, 14), mine ? mint : pale), 0, 0, 0), at(label(text, 16, { weight: 500 }), -w / 2 + 15, 0, 9.6)), x = mine ? 158 - w / 2 : -150 + w / 2; const holder = at(group(b), x + (mine ? w / 2 : -w / 2), y, 12); b.position.x = mine ? -w / 2 : w / 2; phone.add(holder); acts.push(pop(holder, when)); return holder; };
  say('Hi! I run a bakery in Johari\nBazaar. I need a website.', true, 104, 236, 58, .5); say('Lovely. Menu and location only,\nor online orders too?', false, 32, 258, 58, 1.7); say('WhatsApp orders too', true, -36, 180, 40, 2.9);
  const wait = say('', false, -94, 72, 38, 3.7), dots = [-15, 0, 15].map((x) => at(plain(ball(4.6, 14), '#a9786a'), 36 + x, 0, 11)); wait.add(...dots); say('Great. We will send\na fixed quote today.', false, -102, 186, 58, 4.9);
  acts.push((t) => { dots.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * 7 - i * .8)) * 6; }); if (t > 4.85) wait.visible = false; });
  phone.add(at(plain(slab(232, 34, 4, 17), white), -8, -172, 1), at(label('Message', 13.5, { color: '#9b918b', weight: 500 }), -108, -172, 5.6));
  const b = at(baker(), 214, 0, 92); b.rotation.y = Math.PI * .86; b.scale.setScalar(1.35); const m = at(maker(), -186, 0, 76); m.rotation.y = -.35; m.scale.setScalar(1.32); g.add(b, m);
  const k = new Kit(); k.add(box(92, 44, 44), '#c97a5f', { at: [120, 22, 116] }); k.add(box(100, 5, 52), '#7d2f20', { at: [120, 46, 116] }); for (const x of [92, 120, 148]) k.add(cut(band(rect(-11, 8, 11, 36), rect(-8, 11, 8, 33)), 2), '#7d2f20', { at: [x, 0, 138] }); loaf(k, 98, 48, 118, .8); loaf(k, 144, 48, 118, .8); loaf(k, 121, 63, 112, .8); cup(k, -118, 0, 150, 1.25); g.add(mesh(k.bake()));
  acts.push((t) => { b.position.y = Math.abs(Math.sin(clamp((t - .4) / .7) * Math.PI * 2)) * 7; m.position.y = Math.abs(Math.sin(clamp((t - 1.6) / .7) * Math.PI * 2)) * 7; });
  return [g, acts];
}

function build(): [Group, Act[]] {
  const g = group(plinth()), acts: Act[] = [], web = at(new Group(), 40, 236, -40); g.add(web);
  const put = (o: Object3D, x: number, y: number, z: number, when: number, from: [number, number, number] = [0, 70, 300]) => { at(o, x, y, z); web.add(o); acts.push(fly(o, when, from)); return o; };
  web.add(at(plain(slab(436, 330, 16, 18), '#f0c9ba'), 0, 0, -18), at(plain(slab(424, 318, 3, 13), white), 0, 0, -3)); const legs = new Kit(); for (const x of [-106, 186]) { legs.add(box(12, 80, 12), '#a5523d', { at: [x, 38, -52] }); legs.add(box(12, 8, 70), '#a5523d', { at: [x, 4, -52] }); } g.add(mesh(legs.bake()));
  put(group(at(badge(), -178, 0, 2), at(label('Your bakery', 17), -158, 0, 2)), 0, 130, 2, .3, [-200, 0, 120]); put(group(plain(slab(72, 26, 7, 13), geru), at(label('Order', 13.5, { color: '#fff', align: 'center' }), 0, 0, 7.6)), 164, 130, 0, .6, [200, 0, 120]);
  put(at(label('Fresh bread,\nevery day', 32, { leading: 1.12 }), 0, 0), -192, 62, 3, 1, [-160, 0, 200]); put(plain(slab(150, 9, 4, 4), '#efd5ca'), -116, 9, 0, 1.3); put(group(plain(slab(104, 34, 9, 17), geru), at(label('Order now', 15, { color: '#fff', align: 'center' }), 0, 0, 9.6)), -138, -20, 0, 1.6);
  const pic = new Kit(); pic.add(slab(178, 132, 7, 14), '#f8e3c0'); pic.add(box(150, 7, 46), '#a5523d', { at: [0, -40, 26] }); loaf(pic, 0, -37, 28, 1.75); put(mesh(pic.bake()), 108, 38, 0, 2, [120, 120, 340]);
  [0, 1, 2].forEach((i) => { const c = new Kit(); c.add(slab(126, 92, 7, 12), i === 1 ? '#f8e3c0' : pale); if (i === 1) loaf(c, 0, -14, 26, 1); else cup(c, -4, -18, 32, 1.35, i ? '#3d6a98' : geru); put(mesh(c.bake()), -137 + i * 137, -100, 0, 2.6 + i * .3); });
  // bamboo scaffolding, tied and planked
  const s = new Kit(), cane = '#d2a45c'; for (const x of [-262, -168]) for (const z of [26, 84]) s.add(rod(3.4, 318, 3), cane, { at: [x, 159, z] }); for (const y of [92, 196, 292]) { for (const z of [26, 84]) s.add(rod(2.6, 122), cane, { at: [-215, y, z], rot: [0, 0, Math.PI / 2] }); for (const x of [-262, -168]) { s.add(rod(2.6, 84), cane, { at: [x, y, 55], rot: [Math.PI / 2, 0, 0] }); for (const z of [26, 84]) s.add(ring(4.6, 1.5, Math.PI * 2, 12), '#8d4534', { at: [x, y + 3, z], rot: [Math.PI / 2, 0, 0] }); } } s.add(rod(2.2, 140), cane, { at: [-215, 144, 86], rot: [0, 0, -.74] });
  for (const z of [36, 55, 74]) s.add(box(116, 4, 16), '#b98050', { at: [-215, 200, z] }); for (let i = 0; i < 9; i++) s.add(rod(1.8, 26), cane, { at: [-150, 14 + i * 23, 92], rot: [0, 0, Math.PI / 2] }); for (const x of [-163, -137]) s.add(rod(2.4, 214), cane, { at: [x, 107, 92] }); const m = at(maker(), -212, 202, 56); m.scale.setScalar(1.06); g.add(at(group(mesh(s.bake()), m), -10, 0, 0));
  const phone = at(group(at(plain(slab(112, 214, 12, 18), '#2b211d'), 0, 0, -12), at(plain(slab(102, 204, 2, 13), white), 0, 0, -1), at(badge(), -34, 82, 3), at(plain(slab(26, 10, 4, 5), geru), 32, 82, 1), at(label('Fresh bread,\nevery day', 13.5), -42, -22, 2), at(group(plain(slab(84, 24, 6, 12), geru), at(label('Order now', 12, { color: '#fff', align: 'center' }), 0, 0, 6.6)), 0, -72, 1)), 118, 112, 110); const shot = new Kit(); shot.add(slab(86, 66, 5, 9), '#f8e3c0'); loaf(shot, 0, -16, 14, .92); phone.add(at(mesh(shot.bake()), 0, 34, 1)); phone.rotation.y = -.12; g.add(phone); acts.push(fly(phone, 3.7, [220, 0, 120]));
  const b = at(baker(), 230, 0, 104); b.rotation.y = Math.PI * .84; b.scale.setScalar(1.22); g.add(b); const nod = at(group(at(group(plain(slab(136, 40, 9, 14), white), at(label('Love this one', 16.5, { align: 'center' }), 0, 0, 9.6)), -14, 22, 0)), 226, 142, 112); g.add(nod); acts.push(pop(nod, 4.7), (t) => { b.position.y = Math.abs(Math.sin(clamp((t - 4.6) / .8) * Math.PI * 2)) * 9; });
  return [g, acts];
}

/** `map` is the packed street map; without it the bakery simply stands on open ground. */
function launch(map?: ArrayBuffer): [Group, Act[]] {
  const g = group(plinth('#eebfad')), acts: Act[] = [], [sx, sz] = spot(3, -181); if (map) g.add(city(map));
  // the bakery
  const s = new Kit(), hole = foilArch(76, 46, 22, 4); s.add(cut([[-62, 0], ...hole, [62, 0], [62, 112], [-62, 112]], 10), '#e8b3a1', { at: [0, 0, 26] }); s.add(cut(band(foilArch(76, 46, 22, 4, 3.4), hole), 3), '#fdeee4', { at: [0, 0, 35] }); for (const x of [-60, 60]) s.add(box(4, 112, 66), '#d9937e', { at: [x, 56, -4] }); s.add(box(124, 112, 4), '#d9937e', { at: [0, 56, -36] }); s.add(box(128, 4, 78), '#fdeee4', { at: [0, 113, 0] }); merlons(s, -62, 62, 115, 38, 12, 10); s.add(box(118, 100, 2), '#ffdf9f', { at: [0, 50, -20] }); s.add(box(66, 26, 14), '#a5523d', { at: [0, 13, 14] }); loaf(s, -16, 26, 16, .56); loaf(s, 17, 26, 16, .56);
  for (let i = 0; i < 10; i++) s.add(box(12.4, 2, 34), i % 2 ? '#fffaf5' : geru, { at: [-56 + i * 12.4, 80, 50], rot: [.42, 0, 0] }); s.add(slab(140, 34, 6, 7), white, { at: [0, 101, 38] }); const shop = at(group(mesh(s.bake()), at(label('Your bakery', 22.5, { align: 'center' }), 0, 101, 44.8)), sx, 0, sz); shop.scale.setScalar(.66); g.add(shop);
  const pin = at(mesh(mapPin()), sx, 86, sz); pin.castShadow = false; g.add(pin); acts.push((t) => { const u = clamp((t - 3) / .9), h = u < .55 ? 1 - (u / .55) ** 2 : Math.abs(Math.sin((u - .55) / .45 * Math.PI)) * .13 * (1 - u); pin.visible = u > 0; pin.scale.setScalar(1.2); pin.position.y = 86 + h * 260; pin.rotation.y = t * .9; });
  // floating panels: the address goes live, then the search
  const sw = plain(slab(48, 27, 7, 13.5), '#cfc4be'), knob = at(plain(slab(21, 21, 6, 10.5), '#ffffff'), -10, 0, 6), soon = at(label('Not live yet', 13, { color: '#8a7f79', weight: 500 }), -158, -12, 9), live = at(label('Live on Google', 13, { color: green }), -158, -12, 9); const site = at(group(plain(slab(350, 64, 8, 18), white), at(label('yourbakery.in', 20), -158, 11, 9), soon, live, at(group(sw, knob), 136, 0, 7)), 0, 372, -40); g.add(site); const off = new Color('#cfc4be'), lit = new Color(green);
  acts.push(pop(site, .2), (t) => { const e = ease((t - 1) / .4); knob.position.x = -10 + 20 * e; (sw.material as MeshStandardMaterial).color.copy(off).lerp(lit, e); live.visible = t > 1.15; soon.visible = !live.visible; });
  const words = 'bakery near johari bazaar', typed = at(label(' ', 19, { weight: 500 }), -126, 0, 9), lens = new Kit(); lens.add(ring(7, 1.9), '#6b6763', { rot: [0, 0, 0] }); lens.add(rod(1.9, 10), '#6b6763', { at: [8.6, -8.6, 0], rot: [0, 0, Math.PI / 4] }); const find = at(group(plain(slab(350, 48, 8, 24), white), at(mesh(lens.bake()), -146, 2, 10), typed), 0, 302, -20); g.add(find); let n = -1; acts.push(pop(find, 1.4), (t) => { const c = Math.round(clamp((t - 1.8) / 1.1) * words.length); if (c !== n) { n = c; typed.set(words.slice(0, c) || ' '); } });
  const phone = new Kit(); phone.add(rod(15, 5, 15, 28), green, { rot: [Math.PI / 2, 0, 0] }); phone.add(ring(7, 2.6, Math.PI * .9, 16), '#ffffff', { at: [2, 2, 3], rot: [0, 0, 2.4] }); const note = at(group(plain(slab(286, 62, 9, 18), white), at(mesh(phone.bake()), -114, 0, 10), at(label('New order on WhatsApp', 16.5), -88, 11, 10), at(label('2 sourdough, 1 banana bread', 14, { color: '#6b6763', weight: 500 }), -88, -11, 10)), 32, 224, 0); g.add(note); acts.push(fly(note, 4.6, [180, 0, 60])); for (const o of [site, find, note]) o.traverse((c) => { c.castShadow = false; });
  // customers walk over once the pin has landed
  const walk = (who: ReturnType<typeof person>, from: [number, number], to: [number, number], t0: number, time: number) => { const [ax, az] = from, [bx, bz] = to, far = Math.hypot(bx - ax, bz - az); who.scale.setScalar(.44); who.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(who); acts.push((t) => { const u = clamp((t - t0) / time); who.visible = t > t0 - .3; who.position.set(ax + (bx - ax) * u, 2, az + (bz - az) * u); who.walk(u > 0 && u < 1 ? far * u / .44 : 0); }); };
  walk(person({ skin: '#9a6248', sari: '#4f7a66', drape: '#f0dcc0' }), [-34, 214], [-120, 184], 3.4, 2.4); walk(person({ skin: '#8f5a41', top: '#d9a24a', leg: '#f7efe6' }), [-62, 236], [-142, 200], 4, 2.3); walk(maker(), [-244, 128], [-186, 178], 3.8, 2);
  const auto = mesh(rickshaw()), [ax, az] = spot(-190, 6), [bx, bz] = spot(-52, -26); auto.scale.setScalar(.27); auto.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(auto); acts.push((t) => { const e = ease(t / 6); auto.position.set(ax + (bx - ax) * e, 2, az + (bz - az) * e); });
  return [g, acts];
}

export function mount(host: HTMLElement, map?: ArrayBuffer) {
  const scene = new Scene(), cam = new PerspectiveCamera(22, 1, 200, 5000); daylight(scene, 460, 2048, [-.55, 1.05, .9], 1.9, '#f4e2db');
  const floor = new Mesh(new PlaneGeometry(3000, 3000), new ShadowMaterial({ color: '#7a3322', opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -16.4; floor.receiveShadow = true; scene.add(floor);
  const sets = [talk(), build(), launch(map)], END = 7.2; sets.forEach(([g]) => scene.add(g));
  // what to frame: [centre y, width, height, eye height], and a closer crop for narrow screens
  const wide = [[176, 622, 560, 250], [172, 630, 560, 250], [164, 630, 560, 620]], tight = [[192, 490, 500, 250], [180, 626, 440, 250], [166, 596, 520, 620]];
  let now = 0, t = still ? END : 0, paused = false, fade = 1, was = -1, mx = 0, tx = 0;
  if (!still) host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; wake(); }); host.addEventListener('pointerleave', () => { tx = 0; wake(); });
  const wake = show(host, { scene, cam, frame: (w, h) => {
    const [cy, bw, bh, eye] = (w < 520 ? tight : wide)[was < 0 ? now : was], a = w / h, need = Math.max(bh, bw / a), D = 1700; cam.aspect = a; cam.fov = 2 * Math.atan(need / 2 / D) * 180 / Math.PI; const y = eye; cam.position.set(Math.sin(mx * .16) * D, cy + y, Math.cos(mx * .16) * Math.sqrt(D * D - y * y)); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
  }, step: (dt) => {
    mx += (tx - mx) * Math.min(1, dt * 4);
    // the old set sinks away before the new one comes up
    if (was >= 0) { fade -= dt * 4; if (fade <= 0) { was = -1; fade = 0; t = 0; } } else { fade = Math.min(1, fade + dt * 3); if (!paused) t = Math.min(END, t + dt); }
    const cur = was >= 0 ? was : now; sets.forEach(([g], i) => { g.visible = i === cur; }); const [g, acts] = sets[cur], e = ease(fade); g.scale.setScalar(.86 + .14 * e); g.position.y = (1 - e) * -40; host.style.setProperty('--in', String(still ? 1 : e)); if (was < 0) acts.forEach((f) => f(t));
    return was >= 0 || fade < 1 || (!paused && t < END) || Math.abs(tx - mx) > .003;
  } });
  return { play(i: number) { paused = false; if (still) { now = i; t = END; } else if (i !== now || t > 0) { was = now; now = i; } wake(); }, pause() { paused = true; } };
}
