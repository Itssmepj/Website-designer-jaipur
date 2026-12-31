// Plan of the Hawa Mahal facade, shared by the form (which windows are lit) and the 3D model (where they are).
// Drawn in a 1200 x 450 frame: x runs from the middle, y up from the bottom edge.
export const PITCH = 92, STOREY = 62, FLOOR = 42, FRAME = 450;
const tall = [5, 5, 4, 4, 3, 3, 2];
const scatter = (i: number, r: number, k: number) => { const v = Math.sin(i * 127.1 + r * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
export const columns = Array.from({ length: 25 }, (_, k) => k - 12).map((i) => ({ i, x: i * PITCH, storeys: tall[Math.abs(i)] ?? 2, dome: i % 2 === 0, far: Math.abs(i) > 6 }));
/** side: -1 and 1 are the narrow lights on the angled faces, 0 is the main window */
export const windows = columns.flatMap((c) => Array.from({ length: c.storeys }, (_, r) => [-1, 0, 1].map((side, k) => ({ col: c.i + 12, side, x: c.x + side * 33, y: FLOOR + r * STOREY + 32, far: c.far, lit: scatter(c.i, r, k) < (side ? .1 : .24) }))).flat());
