// Parts of the Pink City street, each built from parameters with the kit in ./kit.
import { BufferGeometry } from 'three';
import { Kit, box, ball, rod, ring, pill, turn, cut, rect, notch, band, foilArch, seeded, type P, tube } from './kit';

export const BAY = 290;
export const ROOF = { low: 318, high: 338 };
const C = { wall: '#dd9c86', wall2: '#e2a591', wall3: '#d7927b', lit: '#edb9a6', trim: '#fbeade', shade: '#c67f69', deep: '#9c5542', gold: '#d3a04e', wood: '#7d2f20', wood2: '#a5523d', tile: '#c97a5f', cream: '#fff6ea', blue: '#3d6a98', green: '#4b8568', red: '#b33f4a', ochre: '#e3ad4c', rose: '#cb6a72', steel: '#8b959c', dark: '#3a2a25' };

/** Row of pointed battlements along x. */
export function merlons(k: Kit, x0: number, x1: number, y: number, z: number, step = 18, tall = 15) {
  const n = Math.round((x1 - x0) / step), s = (x1 - x0) / n, w = s * .4;
  const m = cut([[-w, 0], [w, 0], [w, tall * .5], [w * .62, tall * .78], [0, tall], [-w * .62, tall * .78], [-w, tall * .5]], 7);
  for (let i = 0; i < n; i++) k.add(m, C.lit, { at: [x0 + s * (i + .5), y, z - 7] });
}
/** Domed pavilion on slim columns. */
export function chhatri(columns = 8, r = 17): BufferGeometry {
  const k = new Kit();
  k.add(rod(r + 5, 5, r + 5, columns), C.trim, { at: [0, 2.5, 0] });
  for (let i = 0; i < columns; i++) { const a = (i + .5) / columns * Math.PI * 2; k.add(turn([[2.6, 0], [2.6, 2], [1.7, 4], [1.5, 24], [2.8, 27], [2.8, 29]], 8), C.lit, { at: [Math.cos(a) * r, 5, Math.sin(a) * r] }); }
  k.add(turn([[0, 0], [r + 10, 0], [r + 10, 1.6], [r + 1, 7], [0, 7]], columns * 4), C.trim, { at: [0, 34, 0] });
  k.add(turn([[r + .5, 0], [r + 3, 5], [r + 1.5, 12], [r - 4, 19], [r - 11, 25], [2.6, 30], [1.4, 33], [0, 34]], 28), C.wall2, { at: [0, 41, 0] });
  k.add(turn([[0, 0], [2.4, 1], [2.8, 3], [1, 5], [.9, 7], [1.9, 9], [.6, 11], [0, 17]], 10), C.gold, { at: [0, 74, 0] });
  return k.bake();
}
/** Projecting balcony: half-octagon box, pierced parapet, arched lights and a curved bangla roof. Glass goes in `glass`. */
function jharokha(k: Kit, glass: Kit, x: number, y: number, w: number, h: number, wide: boolean) {
  const d = wide ? 22 : 15, side = wide ? 17 : 8, front = w - side * 2, rail = h * .26;
  const facets: [number, number, number, number, number][] = [[x, d, front, 0, wide ? 3 : 1]];
  const len = Math.hypot(side, d), ang = Math.atan2(d, side);
  facets.push([x - w / 2 + side / 2, d / 2, len, -ang, 1], [x + w / 2 - side / 2, d / 2, len, ang, 1]);
  for (const [cx, cz, len, a, lights] of facets) {
    const each = len / lights, holes = Array.from({ length: lights }, (_, i) => foilArch(each * .7, (h - rail) * .5, (h - rail) * .32, 3).map(([px, py]): P => [px - len / 2 + each * (i + .5), py + rail + 2]));
    const place = { at: [cx, y, cz] as [number, number, number], rot: [0, a, 0] as [number, number, number] };
    k.add(cut(rect(-len / 2, 0, len / 2, h), 2.4, holes), C.lit, place);
    glass.add(cut(rect(-len / 2, rail, len / 2, h), .4), '#ffffff', { at: [cx - Math.sin(a) * 2, y, cz - Math.cos(a) * 2], rot: place.rot });
    // pierced screen
    const n = Math.max(2, Math.round(len / 5));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.add(box(.9, rail * 1.12, 1), C.trim, { at: [cx + Math.cos(a) * (-len / 2 + (i + .5) * len / n) + Math.sin(a) * 2.8, y + rail / 2, cz - Math.sin(a) * (-len / 2 + (i + .5) * len / n) + Math.cos(a) * 2.8], rot: [0, a, s * .62] });
    for (const yy of [0, rail]) k.add(box(len + 2, 2, 5), C.trim, { at: [cx, y + yy, cz], rot: place.rot });
  }
  // stepped corbel below
  k.add(turn([[0, 0], [w * .1, 1], [w * .2, h * .08], [w * .34, h * .14], [w * .5, h * .2], [w * .5, h * .23]], 6, -Math.PI / 2, Math.PI), C.shade, { at: [x, y - h * .23, 0], size: [1, 1, d / (w * .5)] });
  // bangla roof: a drooping curve, extruded forward
  const span = w / 2 + (wide ? 9 : 5), up = h * (wide ? .34 : .3), top: P[] = [], under: P[] = [];
  for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; top.push([u * span, up * (1 - Math.abs(u) ** 2.2)]); under.unshift([u * span, up * (1 - Math.abs(u) ** 2.2) * .72 - 3]); }
  k.add(cut([...top, ...under], d + 9), C.lit, { at: [x, y + h, 0] });
  k.add(cut([...top.map(([a, b]): P => [a * 1.02, b + .8]), ...top.map(([a, b]): P => [a, b - 2.4]).reverse()], 2), C.trim, { at: [x, y + h, d + 8.4] });
  for (const fx of wide ? [-w * .28, 0, w * .28] : [0]) k.add(turn([[0, 0], [1.8, 1], [1.2, 4], [.5, 6], [0, 10]], 8), C.gold, { at: [x + fx, y + h + up * (1 - (Math.abs(fx) / span) ** 2.2) - 1, (d + 9) / 2] });
}
function flower(k: Kit, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.add(ball(r * .36, 8), C.trim, { at: [x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, z], rot: [0, 0, a], size: [1.3, .7, .35] }); }
  k.add(ball(r * .24, 8), C.trim, { at: [x, y, z + .6] });
}

/** One house front, with its upper-floor glass kept apart so it can light up. */
export function house(i: number, wallColor: string) {
  const k = new Kit(), glass = new Kit(), high = i % 2 !== 0, roof = high ? ROOF.high : ROOF.low, half = BAY / 2;
  // ground floor wall with the shop opening cut through it
  k.add(cut(notch(-half, half, roof, foilArch(218, 132, 66)), 26), wallColor, { at: [0, 0, -26] });
  k.add(cut(band(foilArch(218, 132, 66, 4, 6), foilArch(218, 132, 66)), 5), C.trim, { at: [0, 0, -1] });
  // shallow framed panel round the arch
  k.add(cut(band([[-124, 0], [-124, 209], [124, 209], [124, 0]], [[-120.5, 0], [-120.5, 205.5], [120.5, 205.5], [120.5, 0]]), 3), C.lit, { at: [0, 0, 0] });
  for (const s of [-1, 1]) { flower(k, s * 100, 186, 1, 9); flower(k, s * 112, 166, 1, 5); flower(k, s * 82, 196, 1, 5); }
  // eave on brackets
  k.add(cut([[0, 0], [-22, -5], [-22, -1.5], [0, 9]], BAY), C.lit, { at: [-half, 256, 0], rot: [0, Math.PI / 2, 0] });
  k.add(box(BAY, 3, 2), C.trim, { at: [0, 252.6, 22] });
  for (let j = 0; j < 12; j++) k.add(cut([[0, 0], [-3, 0], [-6, 5], [-13, 8], [-13, 11], [0, 11]], 5), C.shade, { at: [-half + (j + .5) * BAY / 12 - 2.5, 245, 0], rot: [0, Math.PI / 2, 0] });
  // engaged half columns at both edges
  for (const s of [-1, 1]) {
    k.add(turn([[13, 0], [13, 6], [10, 8], [11.5, 13], [8, 18], [7.4, 24], [6.6, 214], [8, 218], [7, 222], [11, 232], [12, 236], [12, 240]], 12), C.lit, { at: [s * half, 0, 1] });
    k.add(turn([[5, 0], [5, 3], [3.6, 6], [3.4, roof - 290], [5.4, roof - 284], [5.4, roof - 280]], 10), C.lit, { at: [s * half, 264, 1] });
  }
  // upper floor
  if (high) {
    jharokha(k, glass, 0, 276, 92, 38, true);
    for (const x of [-110, -76, 76, 110]) { k.add(cut(band(foilArch(22, 23, 12, 3, 2), foilArch(22, 23, 12, 3)), 2), C.trim, { at: [x, 276, 0] }); k.add(cut(foilArch(22, 23, 12, 3), .6), C.shade, { at: [x, 276, 0] }); flower(k, x, 293, 1, 6); }
  } else for (const x of [-86, 0, 86]) jharokha(k, glass, x, 273, 34, 28, false);
  // cornice, frieze and battlements
  k.add(box(BAY, 13, 5), C.wall2, { at: [0, roof - 9, 1.5] }); k.add(box(BAY, 2.4, 9), C.trim, { at: [0, roof - 16, 2] }); k.add(box(BAY, 3.4, 13), C.trim, { at: [0, roof, 2] });
  for (let j = 0; j < 20; j++) k.add(ring(5.4, .7, Math.PI, 9), C.trim, { at: [-half + (j + .5) * BAY / 20, roof - 14, 4.2] });
  merlons(k, -half, half, roof + 1.5, 4);
  k.add(box(BAY, 4, 190), C.wall3, { at: [0, roof - 6, -120] });
  if (high) for (const s of [-1, 1]) k.add(box(3, 40, 190), C.wall3, { at: [s * (half - 1.5), roof - 20, -120] });
  if (!high && i !== 0) for (const x of [-92, 92]) k.put(chhatri(), { at: [x, roof - 4, -34] });
  // the sign's board
  k.add(box(248, 34, 5), C.wood2, { at: [0, 228, 5] }); for (const s of [-1, 1]) k.add(rod(1.4, 12), C.gold, { at: [s * 100, 228, 5], rot: [Math.PI / 2, 0, 0] });
  // step
  k.add(box(222, 5, 16), C.trim, { at: [0, 2, 4] });
  return { walls: k.bake(), glass: glass.bake() };
}

/** The room behind the shutter. */
export function room() {
  const k = new Kit(), w = 290, d = 130, h = 214;
  k.add(box(w, 4, d), '#c98d6d', { at: [0, -1.5, -26 - d / 2] }); k.add(box(w, h, 3), '#fbe3bf', { at: [0, h / 2, -26 - d] }); k.add(box(w, 3, d), '#e9c79c', { at: [0, h, -26 - d / 2] });
  for (const s of [-1, 1]) k.add(box(3, h, d), '#f3d3a6', { at: [s * w / 2, h / 2, -26 - d / 2] });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) k.add(box(w / 8, .6, d / 4), '#b87857', { at: [-w / 2 + (i + .5) * w / 8, .8, -26 - (j + .5) * d / 4] });
  k.add(box(w, 14, 4), C.wood2, { at: [0, 7, -24 - d] });
  return k;
}
const shelf = (k: Kit, x: number, y: number, w: number, z = -140) => { k.add(box(w, 3.5, 24), C.wood2, { at: [x, y, z] }); for (const s of [-1, 1]) k.add(cut([[0, 0], [16, 12], [0, 12]], 3), C.wood, { at: [x + s * (w / 2 - 12), y - 13, z - 12], rot: [0, -Math.PI / 2, 0] }); };
const cup = turn([[0, 0], [4, 0], [4.6, 1], [6, 9], [5.4, 9], [4, 2], [0, 2]], 14);
function counter(k: Kit, w: number, h: number, body: string, top: string, panels = 4, z = -74) {
  k.add(box(w, h, 40), body, { at: [0, h / 2, z] }); k.add(box(w + 10, 5, 48), top, { at: [0, h + 2, z] }); k.add(box(w + 2, 6, 42), top, { at: [0, 3, z] });
  for (let i = 0; i < panels; i++) { const pw = w / panels; k.add(cut(rect(-pw / 2 + 5, 12, pw / 2 - 5, h - 8), 2, [rect(-pw / 2 + 8, 15, pw / 2 - 8, h - 11)]), top, { at: [-w / 2 + pw * (i + .5), 0, z + 20] }); }
}

export const interiors: Record<string, () => BufferGeometry> = {
  jeweller() {
    const k = room(), bust = turn([[0, 0], [16, 0], [17, 4], [16, 16], [11, 24], [6, 29], [5.4, 40], [6, 42], [0, 42]], 22);
    counter(k, 178, 50, C.tile, C.wood, 5);
    k.add(box(150, 18, 32), '#fff8ee', { at: [0, 63, -74] }); k.add(box(156, 3, 38), C.gold, { at: [0, 73, -74] });
    for (let i = 0; i < 7; i++) { const x = -60 + i * 20; k.add(ring(5, 1.3), C.gold, { at: [x, 63, -56] }); k.add(ball(2.3, 6), [C.red, C.blue, C.green][i % 3], { at: [x, 69.4, -56] }); }
    for (const [i, x] of [-52, 0, 52].entries()) {
      k.add(bust, C.wood, { at: [x, 75, -80], size: [1, 1, .7] });
      for (let j = 0; j < 15; j++) { const a = Math.PI * (1.06 + j / 14 * .88), r = 12.5; k.add(ball(j === 7 ? 3 : 1.9, 7), j === 7 ? [C.green, C.red, C.blue][i] : C.gold, { at: [x + Math.cos(a) * r, 105 + Math.sin(a) * 15, -80 + 10.5 - Math.abs(Math.cos(a)) * 5] }); }
    }
    shelf(k, 0, 142, 190); for (let i = 0; i < 6; i++) { k.add(box(20, 13 + (i % 2) * 6, 14), [C.red, C.cream, C.blue][i % 3], { at: [-75 + i * 30, 150 + (i % 2) * 3, -140] }); k.add(box(21, 2, 15), C.gold, { at: [-75 + i * 30, 152 + (i % 2) * 3, -140] }); }
    return k.bake();
  },
  clinic() {
    const k = room();
    k.add(box(130, 56, 40), '#fffdf8', { at: [24, 28, -78] }); k.add(box(142, 6, 50), C.blue, { at: [24, 59, -78] }); k.add(box(130, 5, 42), C.blue, { at: [24, 3, -77] });
    k.add(box(42, 27, 3), C.steel, { at: [36, 86, -80] }); k.add(box(38, 23, 1), '#5e6a72', { at: [36, 86, -78] }); k.add(rod(2.4, 12), C.steel, { at: [36, 68, -82] }); k.add(rod(10, 2), C.steel, { at: [36, 63, -80] });
    k.add(box(56, 56, 5), '#fffdf8', { at: [-28, 146, -152] }); k.add(box(12, 38, 4), C.green, { at: [-28, 146, -148] }); k.add(box(38, 12, 4), C.green, { at: [-28, 146, -148] });
    k.add(box(44, 58, 3), '#fffdf8', { at: [58, 136, -152] }); for (let i = 0; i < 5; i++) k.add(box(i === 4 ? 18 : 32, 3, 2), i ? '#9db6cd' : C.blue, { at: [i === 4 ? 51 : 58, 154 - i * 9, -150] });
    k.add(box(22, 14, 10), C.ochre, { at: [-18, 69, -74] }); k.add(rod(5, 12), C.cream, { at: [76, 68, -70] });
    k.add(turn([[0, 0], [12, 0], [16, 26], [18, 28], [15, 28], [0, 26]], 18), '#fffdf8', { at: [-82, 1, -62] });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, l = .35 + (i % 3) * .16; k.add(ball(10, 10), i % 2 ? '#3f8a62' : '#5a9b72', { at: [-82 + Math.cos(a) * 13, 62 + (i % 4) * 9, -62 + Math.sin(a) * 10], rot: [Math.sin(a) * l, 0, -Math.cos(a) * l], size: [.55, 3, .2] }); }
    return k.bake();
  },
  cafe() {
    const k = room();
    counter(k, 176, 62, C.tile, C.wood);
    // espresso machine
    k.add(box(58, 32, 30), '#d4d9dc', { at: [50, 85, -78] }); k.add(box(62, 5, 33), C.steel, { at: [50, 103, -78] }); k.add(box(46, 9, 2), '#59646d', { at: [50, 93, -62] });
    for (const x of [38, 62]) { k.add(rod(4, 7), '#59646d', { at: [x, 82, -60] }); k.add(rod(1.4, 15), C.wood, { at: [x, 80, -52], rot: [Math.PI / 2, 0, 0] }); k.add(cup, C.cream, { at: [x, 68, -60], size: .8 }); }
    for (let i = 0; i < 5; i++) k.add(cup, C.cream, { at: [28 + i * 11, 105, -78], size: .85 });
    k.add(turn([[0, 0], [15, 0], [16, 2], [0, 2]], 20), C.cream, { at: [-22, 65, -62] }); k.add(cup, C.cream, { at: [-22, 67, -62], size: 1.35 }); k.add(ring(4, 1.1, Math.PI * 1.2), C.cream, { at: [-13, 73, -62], rot: [0, 0, -1.8] }); k.add(rod(6, 1), '#7a4630', { at: [-22, 77, -62] });
    // cake stand
    k.add(rod(2, 14), C.gold, { at: [-62, 72, -70] }); k.add(rod(20, 2, 20, 24), C.cream, { at: [-62, 80, -70] }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; k.add(rod(5, 8, 6), i % 2 ? C.rose : '#d99a5b', { at: [-62 + Math.cos(a) * 12, 85, -70 + Math.sin(a) * 12] }); k.add(ball(5.4, 8), i % 2 ? C.cream : C.wood2, { at: [-62 + Math.cos(a) * 12, 90, -70 + Math.sin(a) * 12], size: [1, .6, 1] }); }
    shelf(k, -46, 122, 96); shelf(k, -46, 154, 96); for (let i = 0; i < 6; i++) k.add(cup, i % 3 ? C.cream : C.blue, { at: [-82 + i * 15, 124, -138] }); for (let i = 0; i < 4; i++) { k.add(rod(7, 18), [C.ochre, C.wood, C.green, C.rose][i], { at: [-78 + i * 21, 165, -140] }); k.add(rod(7.6, 3), C.wood, { at: [-78 + i * 21, 175, -140] }); }
    k.add(box(76, 50, 3), '#4c3a33', { at: [52, 152, -152] }); for (let i = 0; i < 5; i++) { k.add(box(28 + (i % 3) * 6, 2.4, 1), C.cream, { at: [38 + (i % 3) * 3, 169 - i * 8, -150] }); k.add(box(9, 2.4, 1), C.ochre, { at: [79, 169 - i * 8, -150] }); }
    for (const x of [-44, 0, 44]) { k.add(rod(.7, 34), C.wood, { at: [x, 197, -66] }); k.add(turn([[3, 14], [5, 13], [9, 8], [15, 0], [14, 0], [8, 7], [3, 12]], 22), C.blue, { at: [x, 168, -66] }); k.add(ball(5, 10), '#fff0c0', { at: [x, 168, -66] }); }
    return k.bake();
  },
  boutique() {
    const k = room();
    for (const x of [-98, 16]) { k.add(rod(2.2, 146), C.wood, { at: [x, 73, -78] }); k.add(box(6, 4, 40), C.wood, { at: [x, 2, -78] }); } k.add(rod(2.2, 122), C.wood, { at: [-41, 146, -78], rot: [0, 0, Math.PI / 2] });
    // hanging kurtas: pleats are a sine wave round the hem
    for (const [i, c] of [C.red, C.ochre, C.blue, C.green, C.rose].entries()) {
      const x = -84 + i * 21, hem: P[] = [], back: P[] = []; for (let j = 0; j <= 24; j++) { const u = j / 24 * 2 - 1; hem.push([u * 9, 6 + Math.sin(j * 1.6) * 1.8]); back.unshift([u * 9, -6 + Math.sin(j * 1.6) * 1.8]); }
      const cloth = cut([...hem, ...back], 84), pos = cloth.attributes.position; for (let j = 0; j < pos.count; j++) { const t = pos.getZ(j) / 84, f = .62 + (1 - t) * .5; pos.setX(j, pos.getX(j) * f); } cloth.computeVertexNormals();
      k.add(cloth, c, { at: [x, 52, -78], rot: [-Math.PI / 2, 0, 0] }); k.add(rod(6, 7, 3), c, { at: [x, 139, -78] }); k.add(ring(3, .6, Math.PI * 1.4, 10), C.steel, { at: [x, 145, -78] });
      k.add(box(20, 4, 15), C.ochre === c ? C.red : C.gold, { at: [x, 58, -78] });
    }
    // mannequin in a pleated lehenga
    const skirt = turn([[10, 74], [16, 62], [24, 40], [32, 16], [36, 0], [0, 0]], 72), sp = skirt.attributes.position; for (let j = 0; j < sp.count; j++) { const x = sp.getX(j), z = sp.getZ(j), a = Math.atan2(z, x), f = 1 + Math.sin(a * 18) * .045; sp.setX(j, x * f); sp.setZ(j, z * f); } skirt.computeVertexNormals();
    k.add(skirt, C.rose, { at: [64, 8, -70] }); k.add(turn([[34.6, 0], [37.6, 0], [36.6, 6], [33.6, 6]], 40), C.gold, { at: [64, 9, -70] }); k.add(turn([[31, 0], [33.4, 0], [33, 2], [30.6, 2]], 40), C.gold, { at: [64, 20, -70] });
    k.add(turn([[0, 0], [10, 0], [9, 8], [12.5, 24], [13, 32], [9, 40], [4, 43], [3.6, 50], [0, 50]], 22), C.red, { at: [64, 82, -70], size: [1, 1, .72] }); k.add(ball(8, 14), '#f0d5c3', { at: [64, 141, -70], size: [.85, 1.1, .9] }); k.add(rod(1.5, 12), C.wood, { at: [64, 4, -70] });
    for (let i = 0; i < 22; i++) { const t = i / 21; k.add(ball(4.4, 8), C.ochre, { at: [55 + t * 32 - Math.sin(t * 3) * 3, 122 - t * 84, -58 + Math.sin(t * 3.1) * 14 + t * 18], size: [1, 1.2, .5] }); }
    return k.bake();
  },
  salon() {
    const k = room();
    for (const s of [-1, 1]) {
      const x = s * 56; k.add(rod(26, 2, 26, 36), '#dbe8ee', { at: [x, 138, -150], rot: [Math.PI / 2, 0, 0], size: [1, 1, 1.28] }); k.add(ring(27, 3, Math.PI * 2, 40), C.gold, { at: [x, 138, -149], size: [1, 1.28, 1] });
      k.add(box(74, 5, 24), C.wood2, { at: [x, 92, -142] });
      k.add(rod(18, 4, 18, 26), C.steel, { at: [x, 4, -72] }); k.add(rod(4, 32), C.steel, { at: [x, 20, -72] }); k.add(box(46, 11, 42), C.blue, { at: [x, 42, -72] }); k.add(box(44, 46, 9), '#4a79a8', { at: [x, 70, -90], rot: [-.1, 0, 0] }); k.add(pill(5.5, 18), '#4a79a8', { at: [x, 100, -93], rot: [0, 0, Math.PI / 2] });
      for (const a of [-1, 1]) { k.add(box(6, 5, 34), C.dark, { at: [x + a * 25, 60, -72] }); k.add(rod(1.6, 16), C.steel, { at: [x + a * 25, 50, -66] }); } k.add(box(30, 3, 9), C.steel, { at: [x, 16, -44] });
      for (let i = 0; i < 4; i++) { k.add(rod(3.6, 13 + (i % 2) * 5), [C.rose, C.cream, C.green, C.ochre][i], { at: [x - 24 + i * 16, 102 + (i % 2) * 2.5, -140] }); k.add(rod(1.6, 6), C.dark, { at: [x - 24 + i * 16, 112 + (i % 2) * 5, -140] }); }
      k.add(ball(5, 10), '#fff0c0', { at: [x, 182, -146] }); k.add(rod(8, 9, 3), C.gold, { at: [x, 187, -146] });
    }
    return k.bake();
  },
};

/** A figure: body turned on the lathe, limbs as capsules. Faces +x. Returns body and two legs. */
export function figure(o: { skin: string; sari?: string; drape?: string; top?: string; leg?: string; wrap?: string }) {
  const k = new Kit(), hair = '#2f1b16', leg = new Kit();
  if (o.sari) {
    const skirt = turn([[15, 2], [14.5, 14], [11, 34], [9, 50], [7.4, 54]], 40), p = skirt.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), f = 1 + Math.sin(Math.atan2(z, x) * 13) * .05 * (1 - y / 60); p.setX(i, x * f); p.setZ(i, z * f); } skirt.computeVertexNormals();
    k.add(skirt, o.sari); k.add(turn([[14.6, 0], [16, 0], [15.6, 4], [14.2, 4]], 30), o.drape!, { at: [0, 2.5, 0] });
    k.add(turn([[7.4, 0], [7.2, 8], [8.6, 16], [7.6, 21], [3, 25], [0, 25]], 18), o.sari, { at: [0, 53, 0], size: [.82, 1, 1.05] });
    for (let i = 0; i < 26; i++) { const t = i / 25, a = -1.1 + t * 3.6; k.add(ball(4, 8), o.drape!, { at: [Math.cos(a) * (8.4 + t * 1.5) * .9, 74 - t * 38, Math.sin(a) * (9 + t * 3)], size: [.7, 1.25, .8] }); }
    leg.add(pill(2.4, 4), o.skin, { at: [2, -2, 0], rot: [0, 0, Math.PI / 2] });
  } else {
    k.add(turn([[12.5, 0], [11, 12], [8.6, 30], [9.4, 44], [8, 50], [3, 54], [0, 54]], 24), o.top!, { at: [0, 26, 0], size: [.8, 1, 1] });
    k.add(rod(.7, 22), o.leg!, { at: [7.6, 66, 0], rot: [0, 0, .04] });
    leg.add(pill(4, 26), o.leg!, { at: [0, -17, 0] }); leg.add(pill(3, 5), '#5a3527', { at: [3, -34, 0], rot: [0, 0, Math.PI / 2] });
  }
  for (const s of [-1, 1]) { k.add(pill(2.9, 13), o.sari ?? o.top!, { at: [1, 66, s * 10], rot: [s * .16, 0, .12] }); k.add(pill(2.1, 14), o.skin, { at: [6.5, 52, s * 10.5], rot: [0, 0, 1] }); k.add(ball(2.8, 8), o.skin, { at: [13, 48, s * 10.5] }); }
  k.add(rod(2.8, 8), o.skin, { at: [0, 80, 0] }); k.add(ball(7.4, 18), o.skin, { at: [.8, 89.5, 0], size: [.94, 1.12, .9] }); k.add(ball(1.4, 7), o.skin, { at: [8, 88.6, 0] });
  if (o.wrap) { for (let i = 0; i < 4; i++) k.add(ring(6.6 - i * .9, 2.9, Math.PI * 2, 20), o.wrap, { at: [-.4, 94 + i * 2.6, 0], rot: [Math.PI / 2 + (i % 2 ? .2 : -.14), (i % 2 ? .12 : -.1), 0] }); k.add(ball(4.6, 10), o.wrap, { at: [-.4, 102, 0] }); k.add(box(2, 18, 6), o.wrap, { at: [-8.6, 86, 0], rot: [0, 0, -.12] }); }
  else { k.add(ball(7.9, 18), hair, { at: [-1.2, 91.4, 0], size: [.94, 1.06, .97] }); if (o.sari) k.add(ball(4.4, 12), hair, { at: [-9.4, 88, 0] }); }
  return { body: k.bake(), leg: leg.bake(), hip: o.sari ? 5 : 38 };
}

/** The auto's driver: seated, feet on the floor, both hands on the bar at x 28, y 58. */
function driver(k: Kit) {
  const skin = '#8f5a41', khaki = '#c2a06b', cloth = '#5d4a3f', hair = '#2f1b16';
  k.add(turn([[0, 0], [8.4, 0], [8.8, 6], [8.2, 14], [9.6, 25], [8, 30], [3, 33], [0, 33]], 22), khaki, { at: [3, 39, 0], rot: [0, 0, -.06], size: [.78, 1, 1.06] });
  for (const s of [-1, 1]) {
    k.add(tube([[4, 43, s * 5], [15, 44, s * 6.4], [22.5, 42, s * 6.8], [23.5, 33, s * 6.8], [22, 23, s * 6.8]], 3.7, 26), cloth); k.add(pill(2.7, 5), '#5a3527', { at: [24, 22, s * 6.8], rot: [0, 0, Math.PI / 2] });
    k.add(ball(3.6, 10), khaki, { at: [5, 66, s * 9.4] }); k.add(tube([[5, 66, s * 9.6], [9, 60, s * 11.6], [13, 56.5, s * 12.4]], 3.1, 12), khaki); k.add(tube([[12, 57, s * 12.3], [19, 56.5, s * 12.2], [27, 58.5, s * 12]], 2.1, 12), skin); k.add(ball(2.9, 9), skin, { at: [28, 58.5, s * 12] });
  }
  k.add(rod(2.7, 7), skin, { at: [5, 73, 0] }); k.add(ball(7, 18), skin, { at: [6.4, 81.5, 0], size: [.94, 1.12, .9] }); k.add(ball(1.4, 7), skin, { at: [13.2, 80.6, 0] }); k.add(ball(7.4, 18), hair, { at: [4.6, 83.2, 0], size: [.94, 1.05, .97] }); k.add(box(1.2, 1.5, 6), hair, { at: [12.8, 78, 0] });
}

/** Auto-rickshaw, facing +x. */
export function rickshaw() {
  const k = new Kit(), G = '#4f7a55', G2 = '#3e6546', Y = '#e6b04a';
  const wheel = (x: number, z: number) => { k.add(ring(9, 3.6, Math.PI * 2, 24), C.dark, { at: [x, 12, z] }); k.add(rod(7, 4, 7, 18), '#c9bbb3', { at: [x, 12, z], rot: [Math.PI / 2, 0, 0] }); k.add(rod(2.4, 6), C.steel, { at: [x, 12, z], rot: [Math.PI / 2, 0, 0] }); };
  wheel(-40, 27); wheel(-40, -27); wheel(50, 0);
  const low: P[] = [[-62, 15], [-58, 48], [-14, 48], [-12, 21], [22, 21], [32, 50], [48, 52], [62, 40], [66, 22], [60, 17], [36, 15]];
  k.add(cut(low, 4), G, { at: [0, 0, 26] }); k.add(cut(low, 4), G, { at: [0, 0, -30] }); k.add(box(118, 5, 56), G2, { at: [0, 17, 0] }); k.add(box(5, 34, 56), G, { at: [-59, 32, 0], rot: [0, 0, -.1] });
  k.add(cut([[30, 18], [32, 50], [48, 53], [62, 41], [67, 22], [62, 17]], 52), G, { at: [0, 0, -26] }); k.add(turn([[17, 0], [17, 3], [0, 9]], 20, 0, Math.PI), G2, { at: [50, 22, 0], rot: [0, Math.PI / 2, 0] });
  k.add(box(28, 9, 48), '#6e3527', { at: [-32, 33, 0] }); k.add(box(8, 30, 48), '#7d3f2f', { at: [-48, 50, 0], rot: [0, 0, .12] }); k.add(box(15, 6, 24), '#6e3527', { at: [8, 36, 0] });
  for (const s of [-1, 1]) for (const [x, r] of [[-56, 0], [-12, 0], [40, .28]]) k.add(rod(1.5, 48), C.dark, { at: [x - (r ? 7 : 0), 72, s * 26], rot: [0, 0, r] });
  const roof: P[] = [], in2: P[] = []; for (let i = 0; i <= 18; i++) { const t = i / 18, x = -64 + t * 104, y = 96 + 9 * Math.sin(t * Math.PI) - (t < .12 ? (.12 - t) * 200 : 0) - (t > .9 ? (t - .9) * 90 : 0); roof.push([x, y]); in2.unshift([x, y - 4]); }
  k.add(cut([...roof, ...in2], 60), Y, { at: [0, 0, -30] }); k.add(cut([[-66, 48], [-62, 74], [-60, 92], [-50, 92], [-52, 48]], 60), Y, { at: [0, 0, -30] });
  const pane = new Kit(); for (const s of [-1, 1]) { pane.add(box(2, 32, 2.6), '#dfe9ec', { at: [0, 0, s * 23.7] }); pane.add(box(2, 2.6, 50), '#dfe9ec', { at: [0, s * 14.7, 0] }); } k.put(pane.bake(), { at: [38, 74, 0], rot: [0, 0, .3] }); // an open frame, so the driver shows from the front
  k.add(ball(5.4, 14), '#fff3d0', { at: [62, 38, 13] }); k.add(ball(5.4, 14), '#fff3d0', { at: [62, 38, -13] }); k.add(rod(1.3, 34), C.dark, { at: [28, 58, 0], rot: [Math.PI / 2, 0, 0] });
  k.add(box(1, 8, 20), C.cream, { at: [67, 28, 0] }); for (let i = 0; i < 9; i++) k.add(ball(2.2, 7), i % 2 ? '#e8953a' : '#f3b257', { at: [41, 90 - Math.sin(i / 8 * Math.PI) * 7, -20 + i * 5] });
  driver(k);
  return k.bake();
}
export function pigeon() {
  const k = new Kit(), g = '#9a8c92'; k.add(ball(4, 12), g, { size: [1.5, .9, .9], at: [0, 6, 0], rot: [0, 0, .25] }); k.add(ball(2.2, 10), '#7d7280', { at: [5.6, 10, 0] }); k.add(rod(.9, 3, 0), C.gold, { at: [8.2, 9.8, 0], rot: [0, 0, -Math.PI / 2] }); k.add(box(8, 1.2, 3.6), '#7d7280', { at: [-7.4, 4, 0], rot: [0, 0, .3] }); for (const s of [-1, 1]) k.add(rod(.4, 4), C.rose, { at: [.5, 2, s * 1.4] });
  return k.bake();
}
/** Paved footpath, kerb and road. */
export function ground() {
  const k = new Kit(), rnd = seeded(7), tones = ['#f1ded2', '#eed8ca', '#f4e3d8', '#ebd3c4'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 38; i++) k.add(box(48.6, 6, 25), tones[Math.floor(rnd() * 4)], { at: [-912 + i * 49.4 + (r % 2) * 24, -3 - rnd() * .5, 8 + r * 25.8] });
  k.add(box(2000, 10, 9), '#d9b9a8', { at: [0, -6, 78] }); k.add(box(2000, 2, 560), '#ead6ca', { at: [0, -12, 360] });
  return k.bake();
}
/** Aravalli ridge from layered noise, with a fort wall along the crest. */
export function ridge(seed: number, base: number, rough: number, color: string, fort = false) {
  const k = new Kit(), at = (x: number) => base + Math.sin(x * .0031 + seed) * rough + Math.sin(x * .0079 + seed * 2.3) * rough * .42 + Math.sin(x * .021 + seed * 4.1) * rough * .1 + (Math.abs(x) / 1300) ** 2 * 90;
  const pts: P[] = [[-1500, -100]]; for (let x = -1500; x <= 1500; x += 15) pts.push([x, at(x)]); pts.push([1500, -100]); k.add(cut(pts, 2), color);
  if (fort) for (const [a, b] of [[-1010, -640], [620, 980]]) for (let x = a; x < b; x += 26) { const tower = Math.round((x - a) / 26) % 5 === 0; k.add(box(27, tower ? 34 : 18, 6), color, { at: [x, at(x) + (tower ? 12 : 5), 4] }); for (const d of [-8, 0, 8]) k.add(box(5, 6, 6), color, { at: [x + d, at(x) + (tower ? 31 : 16), 4] }); }
  return k.bake();
}
export function mapPin() { const k = new Kit(); k.add(turn([[0, 0], [2, 4], [7, 14], [14, 26], [17, 36], [15.6, 45], [10, 51.5], [0, 54]], 32), '#a84c38'); k.add(ball(7, 18), '#ffffff', { at: [0, 37, 12] }); return k.bake(); }
