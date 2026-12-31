// Procedural modelling kit: every shape on the street is generated from a few numbers.
// Units match the flat drawing (1 bay = 290), y is up, the shopfronts stand on z = 0.
import { type PerspectiveCamera, BufferAttribute, CatmullRomCurve3, TubeGeometry, BufferGeometry, BoxGeometry, CapsuleGeometry, Color, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Matrix4, Euler, Quaternion, Shape, Path, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type P = [number, number];
type Place = { at?: [number, number, number]; rot?: [number, number, number]; size?: number | [number, number, number] };

/** Collects coloured parts and bakes them into one mesh-ready geometry. */
export class Kit {
  parts: BufferGeometry[] = [];
  add(g: BufferGeometry, color: string, { at = [0, 0, 0], rot = [0, 0, 0], size = 1 }: Place = {}) {
    const geo = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    geo.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size)));
    const c = new Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute('color', new BufferAttribute(a, 3)); geo.clearGroups();
    this.parts.push(geo); return this;
  }
  /** Copy everything another kit holds, moved into place. */
  put(k: BufferGeometry, { at = [0, 0, 0], rot = [0, 0, 0], size = 1 }: Place = {}) {
    this.parts.push(k.clone().applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size)))); return this;
  }
  bake() { const g = mergeGeometries(this.parts); this.parts = []; return g; }
}

export const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
export const ball = (r: number, n = 14) => new SphereGeometry(r, n, Math.max(6, n - 4));
export const rod = (r: number, h: number, r2 = r, n = 12) => new CylinderGeometry(r2, r, h, n);
export const ring = (r: number, t: number, arc = Math.PI * 2, n = 28) => new TorusGeometry(r, t, 8, n, arc);
export const pill = (r: number, h: number) => new CapsuleGeometry(r, h, 5, 10);
/** Turned form: a list of [radius, height] points spun round the y axis. */
export const turn = (pts: P[], n = 20, from = 0, arc = Math.PI * 2) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), n, from, arc);
export const cut = (outline: P[], depth: number, holes: P[][] = []) => {
  const s = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
  holes.forEach((h) => s.holes.push(new Path(h.map(([x, y]) => new Vector2(x, y)))));
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
};
export const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Mughal multifoil arch: a pointed curve broken into `foils` scallops a side, with an ogee tip. */
export function foilArch(w: number, spring: number, rise: number, foils = 4, grow = 0): P[] {
  const a = w / 2 + grow, r = rise + grow, side: P[] = [], node = (u: number): P => { const t = u * Math.PI / 2; return [-a * Math.cos(t) ** .86, spring + r * (.8 * Math.sin(t) + .2 * u ** 5)]; };
  for (let i = 0; i < foils; i++) {
    const p = node(i / foils), q = node((i + 1) / foils), dx = q[0] - p[0], dy = q[1] - p[1], last = i === foils - 1, bulge = last ? -.06 : .2;
    for (let k = 0; k < 7; k++) { const t = k / 7, b = 4 * t * (1 - t) * bulge; side.push([p[0] + dx * t - dy * b, p[1] + dy * t + dx * b]); }
  }
  const top = node(1), right = side.map(([x, y]): P => [-x, y]).reverse();
  return [[-a, 0], ...side, [0, top[1]], ...right, [a, 0]];
}

/** A wall with an opening that runs down to its foot, and a band between two such openings. */
export const notch = (x0: number, x1: number, y1: number, hole: P[]): P[] => [[x0, 0], ...hole, [x1, 0], [x1, y1], [x0, y1]];
export const band = (outer: P[], inner: P[]): P[] => [...outer, ...[...inner].reverse()];

export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Small repeatable random, so the street is the same on every visit. */
export const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

/** A bent rod through the given points. */
export const tube = (pts: [number, number, number][], r: number, n = 24) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), n, r, 6);
/** Rounded slab with a soft edge, centred on its own middle, front face at z = d. */
export function slab(w: number, h: number, d: number, r: number) {
  const s = new Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); const b = Math.min(1.6, d / 3, r * .4), X = x - b, Y = y - b, R = r - b;
  s.moveTo(-X + R, -Y); s.lineTo(X - R, -Y); s.absarc(X - R, -Y + R, R, -Math.PI / 2, 0, false); s.lineTo(X, Y - R); s.absarc(X - R, Y - R, R, 0, Math.PI / 2, false); s.lineTo(-X + R, Y); s.absarc(-X + R, Y - R, R, Math.PI / 2, Math.PI, false); s.lineTo(-X, -Y + R); s.absarc(-X + R, -Y + R, R, Math.PI, Math.PI * 1.5, false);
  return new ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, b);
}
/** Skewed view: the plane z = 0 always fills the frame l..r, b..t exactly, wherever the eye is. */
export function skew(cam: PerspectiveCamera, v: { l: number; r: number; t: number; b: number }, ex: number, ey: number, dist: number) {
  const n = dist * .15, s = n / dist; cam.position.set(ex, ey, dist);
  cam.projectionMatrix.makePerspective((v.l - ex) * s, (v.r - ex) * s, (v.t - ey) * s, (v.b - ey) * s, n, dist * 2.4); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
