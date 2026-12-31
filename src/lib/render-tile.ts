// Not part of the site: draws the footer's carved border tile, saved as public/scenes/border.webp.
import { PerspectiveCamera, Scene } from 'three';
import { skew } from './kit';
import { carvedTile } from './jaipur';
import { daylight, mesh, show } from './stage';
export function tile(host: HTMLElement) {
  const scene = new Scene(), cam = new PerspectiveCamera(); daylight(scene, 60, 512, [-.7, .8, .6], 2.4, '#b08478'); const g = carvedTile();
  for (const x of [-64, 0, 64]) { const m = mesh(g); m.position.x = x; scene.add(m); }
  show(host, { scene, cam, frame: () => skew(cam, { l: -32, r: 32, b: 0, t: 46 }, 0, 23, 4000), step: () => {} });
}
