// One WebGL renderer shared by every 3D picture below the hero. Each picture is an ordinary canvas that is
// only redrawn while it is on screen and something in it moves.
import { CanvasTexture, DirectionalLight, DoubleSide, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, SRGBColorSpace, Scene, WebGLRenderer, type BufferGeometry } from 'three';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export interface View { scene: Scene; cam: PerspectiveCamera; /** set the camera for a frame of this many CSS pixels */ frame: (w: number, h: number) => void; /** advance; return true while anything still moves */ step: (dt: number) => boolean | void }
interface Live extends View { host: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number; seen: boolean; dirty: boolean }

let gl: WebGLRenderer | undefined, raf = 0, last = 0;
const views: Live[] = [];
function engine() {
  if (gl) return gl;
  gl = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); gl.setPixelRatio(1); gl.setSize(16, 16, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.setScissorTest(true);
  return gl;
}
function tick(now: number) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000), r = engine(); last = now; let again = false;
  for (const v of views) {
    if (!v.seen || !v.w) continue;
    const moving = v.step(dt); if (!moving && !v.dirty) continue;
    v.dirty = false; again ||= !!moving; v.frame(v.w, v.h);
    const W = v.canvas.width, H = v.canvas.height, s = r.domElement; if (s.width < W || s.height < H) r.setSize(Math.max(s.width, W), Math.max(s.height, H), false);
    r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.render(v.scene, v.cam);
    v.ctx.clearRect(0, 0, W, H); v.ctx.drawImage(s, 0, s.height - H, W, H, 0, 0, W, H); v.host.classList.add('is3d');
  }
  if (again) raf = requestAnimationFrame(tick);
}
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

/** Show a view inside `host`. Returns a function that asks for a redraw. */
export function show(host: HTMLElement, view: View) {
  engine(); const canvas = document.createElement('canvas'); canvas.className = 'scene'; canvas.setAttribute('aria-hidden', 'true'); host.append(canvas);
  const v: Live = { ...view, host, canvas, ctx: canvas.getContext('2d')!, w: 0, h: 0, dpr: 1, seen: false, dirty: true }; views.push(v);
  const wake = () => { v.dirty = true; if (v.seen) run(); };
  new ResizeObserver(() => { v.w = canvas.clientWidth; v.h = canvas.clientHeight; v.dpr = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / Math.max(1, v.w * v.h))); canvas.width = Math.round(v.w * v.dpr); canvas.height = Math.round(v.h * v.dpr); wake(); }).observe(canvas);
  new IntersectionObserver(([e]) => { v.seen = e.isIntersecting; if (v.seen) wake(); }, { rootMargin: '80px' }).observe(canvas);
  return wake;
}

/** A shaded object that casts and catches shadows. */
export function mesh(g: BufferGeometry, mat: MeshStandardMaterial | MeshBasicMaterial = clay) { const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
export const clay = new MeshStandardMaterial({ vertexColors: true, roughness: .9, side: DoubleSide });

export function daylight(scene: Scene, size: number, map = 1024, at: [number, number, number] = [-.6, .95, .85], power = 2.1, below = '#e8c2b6') {
  scene.add(new HemisphereLight('#fffaf8', below, 2.2));
  const sun = new DirectionalLight('#fff6ee', power); sun.position.set(at[0] * size * 1.6, at[1] * size * 1.6, at[2] * size * 1.6); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: size * .2, far: size * 5 }); sun.shadow.mapSize.set(map, map); sun.shadow.bias = -.0006; sun.shadow.normalBias = size / 700; sun.shadow.radius = 3; scene.add(sun);
  return sun;
}

/** Lettering on a clear plane, sized in scene units; the origin is its left edge or centre. */
export function label(text: string, px: number, { color = '#181513', weight = 600, align = 'left', leading = 1.28 }: { color?: string; weight?: number; align?: 'left' | 'center'; leading?: number } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, S = 4, m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false })), tex = () => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const face = m.material as MeshBasicMaterial;
  const set = (value: string) => {
    const lines = value.split('\n'), font = `${weight} ${px * S}px "Hanken Grotesk Variable", "Hanken Grotesk", sans-serif`; x.font = font;
    const w = Math.max(1, ...lines.map((l) => x.measureText(l).width)) + 8 * S, h = lines.length * px * leading * S + 4 * S; c.width = Math.ceil(w); c.height = Math.ceil(h);
    x.font = font; x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = align; lines.forEach((l, i) => x.fillText(l, align === 'left' ? 4 * S : c.width / 2, (i + .5) * px * leading * S + 2 * S));
    face.map?.dispose(); face.map = tex(); face.needsUpdate = true;
    m.geometry.dispose(); m.geometry = new PlaneGeometry(w / S, h / S); if (align === 'left') m.geometry.translate(w / S / 2 - 4, 0, 0);
  };
  set(text); return Object.assign(m, { set });
}
