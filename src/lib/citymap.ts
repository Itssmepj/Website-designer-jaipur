// The streets round Badi Chaupar, Jaipur: real outlines from OpenStreetMap, raised with Blosm in Blender and packed
// by tools/jaipur-map. Heights are estimates. Map data (c) OpenStreetMap contributors, ODbL.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, type Mesh } from 'three';
import { Kit, box, seeded } from './kit';
import { palaceBase, palaceRoof, palaceStorey, tree } from './jaipur';
import { mesh } from './stage';
import { FLOOR, PITCH, STOREY } from '../data/mahal';

const TURN = -50 * Math.PI / 180, SCALE = 1.115, TALL = 1.55;
/** Metres east and north of the map's centre, to a spot on the stage. */
export const spot = (east: number, north: number): [number, number] => { const x = east, z = -north, c = Math.cos(TURN), s = Math.sin(TURN); return [(x * c + z * s) * SCALE, (-x * s + z * c) * SCALE]; };

const paint = (a: string[]) => a.map((c) => new Color(c));
const looks = [ // walls by tone, then the same tones seen from above
  { up: TALL, base: 0, c: paint(['#dd9a86', '#e3a893', '#d68f7a', '#e8b3a1', '#f3cdbf', '#f6d6ca', '#efc4b4', '#f8ddd2']) },
  { up: 0, base: 1.3, c: paint(Array(8).fill('#ffffff')) },
  { up: 0, base: .7, c: paint(Array(8).fill('#cfe0bf')) },
];
export function city(data: ArrayBuffer) {
  const g = new Group(), view = new DataView(data); let o = 0; const solid: number[][] = [];
  looks.forEach(({ up, base, c }, layer) => {
    const n = view.getUint32(o, true); o += 4; const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const at = o + i * 6, tone = view.getUint8(o + n * 6 + i * 2 + 1), sky = view.getUint8(o + n * 6 + i * 2) / 255, [x, z] = spot(view.getInt16(at, true) / 100, -view.getInt16(at + 4, true) / 100);
      pos.set([x, base + (layer === 1 ? (tone & 3) * .35 : 0) + view.getInt16(at + 2, true) / 100 * up * SCALE, z], i * 3); const k = .62 + .38 * sky, h = c[tone & 7]; col.set([h.r * k, h.g * k * (.94 + .06 * sky), h.b * k * (.92 + .08 * sky)], i * 3);
    }
    o += n * 8; if (!n) return;
    if (layer < 2) for (let i = 0; i < n * 3; i += 9) solid.push([pos[i], pos[i + 2], pos[i + 3], pos[i + 5], pos[i + 6], pos[i + 8]]);
    const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(pos, 3)); b.setAttribute('color', new BufferAttribute(col, 3)); b.computeVertexNormals(); const m = mesh(b); m.castShadow = layer === 0; g.add(m);
  });
  // trees only where the map shows open ground
  const inside = (x: number, z: number) => solid.some(([a, b, c, d, e, f]) => { const p = (c - a) * (z - b) - (d - b) * (x - a), q = (e - c) * (z - d) - (f - d) * (x - c), r = (a - e) * (z - f) - (b - f) * (x - e); return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0); });
  const k = new Kit(), rnd = seeded(23), put: number[][] = [[...spot(3, -181), 62], [...spot(19, 62), 56], [...spot(3, -42), 44], [-90, 205, 50], [-205, 175, 56]];
  for (let i = 0; i < 500 && put.length < 34; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 270, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 7 + rnd() * 4; if (put.some(([u, v, w]) => Math.hypot(u - x, v - z) < w) || [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([u, v]) => inside(x + u, z + v))) continue; tree(k, x, 0, z, r, rnd); put.push([x, z, 24]); }
  g.add(mesh(k.bake())); g.add(palace()); return g;
}

/** A small Hawa Mahal on its true spot, facing the street to the east. The map only has it as a point. */
function palace() {
  const g = new Group(), rows = [3, 4, 5, 5, 5, 4, 3], stone = new MeshStandardMaterial({ vertexColors: true, roughness: .9, side: 2, color: '#f6c3b2' }), m = new Matrix4(), cells = rows.flatMap((n, i) => Array.from({ length: n }, (_, r) => [(i - 3) * PITCH, FLOOR + r * STOREY]));
  const many = (geo: BufferGeometry, at: number[][]) => { const o = new InstancedMesh(geo, stone, at.length); o.castShadow = o.receiveShadow = true; at.forEach(([x, y], i) => o.setMatrixAt(i, m.makeTranslation(x, y, 0))); g.add(o); };
  many(palaceStorey(), cells); many(palaceBase(), rows.map((_, i) => [(i - 3) * PITCH, 0])); for (const dome of [true, false]) many(palaceRoof(dome), rows.map((n, i) => [(i - 3) * PITCH, FLOOR + n * STOREY]).filter((_, i) => (i % 2 === 1) === dome));
  const k = new Kit(); rows.forEach((n, i) => k.add(box(PITCH - 6, FLOOR + n * STOREY - 4, 34), '#7d3524', { at: [(i - 3) * PITCH, (FLOOR + n * STOREY) / 2 - 2, -10] })); g.add(mesh(k.bake()) as Mesh);
  const [x, z] = spot(19, 62); g.position.set(x, 0, z); g.rotation.y = 25 * Math.PI / 180; g.scale.setScalar(.2); return g;
}
