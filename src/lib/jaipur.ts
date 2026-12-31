// Jaipur landmarks and street things, each generated from a few numbers.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit, box, ball, rod, ring, turn, cut, rect, notch, band, tube, foilArch, seeded, type P } from './kit';
import { chhatri, merlons } from './street';
import { STOREY, PITCH, FLOOR } from '../data/mahal';

const C = { wall: '#e0a28f', wall2: '#e8b3a1', lit: '#f0c2b1', trim: '#fdeee4', shade: '#c9836d', dark: '#8d4534', gold: '#d9a854' };
const up = (pts: P[], y: number, x = 0): P[] => pts.map(([a, b]) => [a + x, b + y]);

/** Curved Bengal-style roof, drooping at both ends, running back from z = `front`. */
export function bangla(k: Kit, x: number, y: number, span: number, rise: number, front: number, depth: number, color = C.lit) {
  const f = (u: number) => rise * (1 - Math.abs(u) ** 2.2), top: P[] = [], low: P[] = [];
  for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; top.push([u * span, f(u)]); low.unshift([u * span, f(u) * .7 - 3]); }
  k.add(cut([...top, ...low], depth), color, { at: [x, y, front - depth] });
  k.add(cut(band(top.map(([a, b]): P => [a * 1.02, b + 1]), top.map(([a, b]): P => [a, b - 2.2])), 2), C.trim, { at: [x, y, front - .6] });
  for (const u of [-.42, 0, .42]) k.add(turn([[0, 0], [1.9, 1.2], [1.1, 4], [.6, 6], [1.3, 8], [0, 14]], 8), C.gold, { at: [x + u * span, y + f(u) - 1, front - depth / 2] });
}
const tree = (k: Kit, x: number, y: number, z: number, r: number, rnd: () => number, tones = ['#a9ba90', '#b8c7a0', '#9bae84']) => {
  k.add(rod(r * .13, r * 1.1), '#a5785f', { at: [x, y + r * .5, z] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + rnd(), d = i ? r * .5 : 0; k.add(ball(r * (i ? .5 + rnd() * .16 : .74), 12), tones[i % 3], { at: [x + Math.cos(a) * d, y + r * (1.35 + (i ? rnd() * .4 : .35)), z + Math.sin(a) * d], size: [1, .88, 1] }); }
};
export { tree };

/** Jal Mahal, the water palace. Stands on y = 0, which is the lake. */
export function waterPalace() {
  const k = new Kit(), rnd = seeded(11), W = 440, D = 190, H = 70, z0 = -D;
  k.add(box(W + 40, 8, D + 40), C.shade, { at: [0, 3, z0 / 2] }); k.add(box(W + 30, 3, D + 30), C.trim, { at: [0, 8, z0 / 2] });
  // long arcade: one arch every 24, broken by the centre block
  const xs = Array.from({ length: 17 }, (_, i) => -192 + i * 24).filter((x) => Math.abs(x) > 50), hole = foilArch(14, 21, 11, 3);
  k.add(cut(rect(-W / 2, 0, W / 2, H), 10, xs.map((x) => up(hole, 14, x))), C.wall, { at: [0, 9, -10] }); k.add(box(W, H, D - 12), C.dark, { at: [0, 9 + H / 2, z0 / 2 - 6] });
  for (const x of xs) { k.add(cut(band(up(foilArch(14, 21, 11, 3, 1.8), 14, x), up(hole, 14, x)), 2), C.trim, { at: [0, 9, 0] }); k.add(cut(rect(-4, 0, 4, 5), 2), C.shade, { at: [x, 66, -1] }); k.add(box(17, 2, 4), C.trim, { at: [x, 22, 1] }); }
  for (const s of [-1, 1]) k.add(box(4, H, D), C.wall, { at: [s * (W / 2 - 1), 9 + H / 2, z0 / 2] });
  k.add(box(W + 12, 3.6, D + 12), C.trim, { at: [0, H + 9, z0 / 2] }); k.add(box(W, 4, D), C.wall2, { at: [0, H + 11, z0 / 2] }); merlons(k, -W / 2, W / 2, H + 11, 3, 11, 9);
  // corner towers with domed pavilions
  for (const x of [-W / 2, W / 2]) for (const z of [0, z0]) {
    k.add(rod(29, 88, 27, 8), C.wall2, { at: [x, 48, z], rot: [0, Math.PI / 8, 0] }); for (const y of [14, 60, 91]) k.add(rod(31, 3, 31, 8), C.trim, { at: [x, y, z], rot: [0, Math.PI / 8, 0] });
    for (const a of [-Math.PI / 4, 0, Math.PI / 4]) { const f = foilArch(11, 17, 9, 3), p = { at: [x + Math.sin(a) * 26, 24, z + Math.cos(a) * 26] as [number, number, number], rot: [0, a, 0] as [number, number, number] }; k.add(cut(f, 1.2), C.dark, p); k.add(cut(band(foilArch(11, 17, 9, 3, 1.6), f), 2.4), C.trim, p); }
    k.put(chhatri(8, 19), { at: [x, 91, z] });
  }
  for (const x of [-108, 108]) k.put(chhatri(8, 13), { at: [x, H + 12, -24], size: .72 });
  // centre pavilion under a curved roof
  const doors = [[-27, 15, 28], [0, 20, 40], [27, 15, 28]] as const;
  k.add(cut(rect(-46, 0, 46, 98), 34, doors.map(([x, w, h]) => up(foilArch(w, h * .62, h * .36, 3), 14, x))), C.lit, { at: [0, 9, -16] }); k.add(box(88, 94, 20), C.dark, { at: [0, 56, -20] });
  for (const [x, w, h] of doors) k.add(cut(band(up(foilArch(w, h * .62, h * .36, 3, 1.8), 14, x), up(foilArch(w, h * .62, h * .36, 3), 14, x)), 2), C.trim, { at: [0, 9, 18] });
  for (const x of [-30, -10, 10, 30]) { k.add(cut(foilArch(9, 11, 6, 3), 1), C.dark, { at: [x, 80, 18] }); k.add(cut(band(foilArch(9, 11, 6, 3, 1.3), foilArch(9, 11, 6, 3)), 2), C.trim, { at: [x, 80, 18] }); }
  k.add(box(98, 3.6, 42), C.trim, { at: [0, 72, 0] }); k.add(box(100, 4, 44), C.trim, { at: [0, 107, 0] }); bangla(k, 0, 108, 55, 32, 22, 46);
  // the roof garden
  for (let i = 0; i < 15; i++) tree(k, -178 + i * 25.5 + rnd() * 10, H + 8, -62 - rnd() * 74, 13 + rnd() * 8, rnd);
  return k.bake();
}
/** Wooden boat with a cloth canopy; its bow points to +x. */
export function shikara() {
  const k = new Kit(), hull = new BufferGeometry(), v: number[] = [], N = 24, at = (i: number, j: number) => { const u = i / N * 2 - 1, a = j / 8 * Math.PI, w = 11 * (1 - Math.abs(u) ** 2.4); return [u * 42, 9 + Math.abs(u) ** 3 * 10 - Math.sin(a) * 9 * (1 - Math.abs(u) ** 4), -Math.cos(a) * w]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); v.push(...a, ...b, ...c, ...a, ...c, ...d); }
  hull.setAttribute('position', new Float32BufferAttribute(v, 3)); hull.computeVertexNormals(); k.add(hull, '#a8614d');
  for (const x of [-18, 0, 18]) k.add(box(5, 1.6, 19), '#d9a184', { at: [x, 8, 0] });
  for (const x of [-22, 20]) for (const z of [-8, 8]) k.add(rod(.8, 24), '#8d4534', { at: [x, 19, z] });
  const top: P[] = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; top.push([u * 12, 6 * (1 - u * u)]); }
  k.add(cut([...top, ...top.map(([a, b]): P => [a, b - 1.4]).reverse()], 52), '#e9b04f', { at: [-27, 30, 0], rot: [0, Math.PI / 2, 0] });
  return k.bake();
}
/** Three-arched bird in flight. */
export function bird() { const k = new Kit(); k.add(ball(1.6, 8), '#b77b68', { size: [2.6, .8, .8] }); for (const s of [-1, 1]) k.add(cut([[0, 0], [5, 4], [12, 2.6], [5, 2]], .7), '#b77b68', { size: [s, 1, 1], rot: [.4, 0, 0] }); return k.bake(); }

/** Paper kite: four panels bowed over a cane cross. Faces +z, about 124 wide and 140 tall. */
export function kite(main: string, pale: string, spot: string) {
  const k = new Kit(), bow = (x: number, y: number) => -((x / 62) ** 2) * 20 - ((y / 70) ** 2) * 7, N = 8;
  const panel = (sx: number, sy: number) => {
    const v: number[] = [], tri = (a: number[], b: number[], c: number[]) => v.push(...a, ...(sx * sy > 0 ? [...b, ...c] : [...c, ...b])), p = (i: number, j: number) => { const x = sx * 62 * i / N, y = sy * 70 * j / N; return [x, y, bow(x, y) + Math.sin(i / N * Math.PI) * Math.sin(j / N * Math.PI) * -3]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { tri(p(i, j), p(i + 1, j), p(i, j + 1)); if (i + j < N - 1) tri(p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  };
  k.add(panel(1, 1), main); k.add(panel(-1, -1), main); k.add(panel(-1, 1), pale); k.add(panel(1, -1), pale);
  k.add(rod(17, 1, 17, 30), spot, { at: [0, 0, .4], rot: [Math.PI / 2, 0, 0] });
  k.add(tube(Array.from({ length: 9 }, (_, i): [number, number, number] => { const y = -72 + i * 18; return [0, y, bow(0, y) + 1.6]; }), 1.1), '#a9674f');
  k.add(tube(Array.from({ length: 13 }, (_, i): [number, number, number] => { const u = i / 6 - 1, x = u * 62; return [x, 30 * (1 - u * u), bow(x, 0) + 2]; }), 1.1), '#a9674f');
  for (let i = -3; i <= 3; i++) k.add(cut([[-2.6, 0], [2.6, 0], [3.4, -26], [-3.4, -26]], .6), i % 2 ? pale : spot, { at: [i * 2.2, -68, -7], rot: [.12 * i, 0, i * .12] });
  return k.bake();
}

/** Hawa Mahal: one storey of a projecting bay. Its three openings stay empty for the lit panes. */
export function palaceStorey() {
  const k = new Kit(), H = STOREY, front = foilArch(25, 20, 13, 3), slit = foilArch(12, 17, 9, 3);
  k.add(cut(rect(-22.5, 0, 22.5, H), 3, [up(front, 17)]), C.wall2, { at: [0, 0, 21] }); k.add(cut(band(up(foilArch(25, 20, 13, 3, 2), 17), up(front, 17)), 1.6), C.trim, { at: [0, 0, 24] });
  for (const s of [-1, 1]) { const p = { at: [s * 32, 0, 11] as [number, number, number], rot: [0, s * Math.PI / 4, 0] as [number, number, number] }; k.add(cut(rect(-15.5, 0, 15.5, H), 3, [up(slit, 19)]), C.wall, p); k.add(cut(band(up(foilArch(12, 17, 9, 3, 1.5), 19), up(slit, 19)), 4.4), C.trim, p); }
  k.add(box(PITCH, H, 3), C.shade, { at: [0, H / 2, -3] });
  // pierced balcony screen
  const plate = (g: number): P[] => [[-45 - g, 0], [-23 - g * .6, 24 + g], [23 + g * .6, 24 + g], [45 + g, 0]], flat = [Math.PI / 2, 0, 0] as [number, number, number];
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.add(box(1, 10, 1), C.trim, { at: [-18.4 + i * 5.25, 10, 25], rot: [0, 0, s * .6] });
  k.add(box(46, 1.8, 3), C.trim, { at: [0, 15.4, 25] }); k.add(cut(plate(1.5), 2.4), C.trim, { at: [0, 5.4, 0], rot: flat });
  // eave: a wide lip over a smaller one
  k.add(cut(plate(6), 2), C.trim, { at: [0, H, 0], rot: flat }); k.add(cut(plate(3), 3), C.lit, { at: [0, H - 2, 0], rot: flat }); k.add(cut(plate(1), 4), C.shade, { at: [0, H - 5, 0], rot: flat });
  return k.bake();
}
export function palaceRoof(dome: boolean) {
  const k = new Kit();
  if (dome) {
    k.add(turn([[34, 0], [35.5, 6], [32, 15], [22, 24], [9, 32], [2.4, 38], [0, 41]], 30), C.lit, { at: [0, 0, 4], size: [1, 1, .72] }); k.add(turn([[36, 0], [38, 0], [38, 3], [35, 4]], 30), C.trim, { at: [0, 0, 4], size: [1, 1, .72] });
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; k.add(tube([[34.4, 2], [36, 6], [32.6, 15], [22.6, 24], [9.4, 32.4], [1, 40]].map(([r, y]): [number, number, number] => [Math.cos(a) * r, y, Math.sin(a) * r * .72 + 4]), .7, 14), C.trim); }
    k.add(turn([[0, 0], [2.8, 1.4], [1.2, 5], [2.4, 8], [.8, 11], [0, 18]], 10), C.gold, { at: [0, 39, 4] });
  } else bangla(k, 0, 0, 47, 25, 27, 30);
  return k.bake();
}
/** Ground floor of one bay, with its doorway. */
export function palaceBase() { const k = new Kit(), d = foilArch(27, 15, 11, 3); k.add(cut(notch(-PITCH / 2, PITCH / 2, FLOOR, d), 24), C.wall, { at: [0, 0, 2] }); k.add(cut(band(foilArch(27, 15, 11, 3, 2.4), d), 2), C.trim, { at: [0, 0, 26] }); k.add(box(PITCH, 3, 32), C.trim, { at: [0, FLOOR - 1, 14] }); return k.bake(); }

/** One 64 x 46 tile of a carved border: a six-petal flower on a leafy stem between two rails. */
export function carvedTile() {
  const k = new Kit(), c = '#ffffff'; for (const y of [2, 44]) k.add(box(64, 2, 4), c, { at: [0, y, 0] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; k.add(ball(5, 14), c, { at: [Math.cos(a) * 7, 26 + Math.sin(a) * 7, 0], rot: [0, 0, a], size: [1.1, .62, .6] }); } k.add(ball(2.6, 12), c, { at: [0, 26, 2] });
  k.add(tube([[0, 17, 0], [0, 12, 0], [0, 6, 0]], .9), c); for (const s of [-1, 1]) { k.add(tube([[0, 7, 0], [s * 8, 8, 0], [s * 12, 15, 0]], .8), c); k.add(ball(3, 10), c, { at: [s * 12.5, 17, 0], size: [.6, 1.2, .6] }); k.add(turn([[0, 0], [4.4, 7], [0, 14]], 4), c, { at: [s * 32, 16, 0], size: [1, 1, .5] }); }
  return k.bake();
}
