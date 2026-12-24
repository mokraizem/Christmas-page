import { Color, PerspectiveCamera, Raycaster, Scene as World, Vector2, WebGLRenderer } from 'three';
import type { Place, Point, Scene } from '../core/scene';

/**
 * One WebGL context serves every 3D scene on the page. Each scene owns a plain canvas; the
 * renderer draws into its own buffer and the finished picture is copied over. A scene is only
 * drawn when something in it changed.
 */
let shared: WebGLRenderer | null = null;
let failed = false;

function renderer(): WebGLRenderer | null {
  if (shared || failed) return shared;
  try {
    shared = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    shared.setPixelRatio(1);
    shared.setClearColor(new Color(0), 0);
    shared.setScissorTest(true);
  } catch {
    failed = true; // No WebGL here. The rest of the page still works.
  }
  return shared;
}

/** Stage units per tree unit. */
export const UNIT = 100;
const TILT = 0.2;
const FOV = 18;

export class View {
  readonly world = new World();
  readonly camera: PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  private readonly picture: CanvasRenderingContext2D;
  private readonly rays = new Raycaster();
  private stale = true;

  /** `foot` is the point on the stage where the tree stands. */
  constructor(
    scene: Scene,
    private readonly area: Required<Place>,
    foot: Point,
  ) {
    this.canvas = scene.html('canvas', 'grab', area);
    this.canvas.classList.add('sideways');
    this.picture = this.canvas.getContext('2d')!;
    this.camera = new PerspectiveCamera(FOV, area.w / area.h, 1, 200);
    const far = area.h / UNIT / (2 * Math.tan((FOV * Math.PI) / 360));
    const x = (area.x + area.w / 2 - foot.x) / UNIT;
    const y = (foot.y - area.y - area.h / 2) / UNIT / Math.cos(TILT);
    this.camera.position.set(x, y + far * Math.sin(TILT), far * Math.cos(TILT));
    this.camera.lookAt(x, y, 0);
    this.camera.updateMatrixWorld();

    const fit = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      const w = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
      const h = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
      if (w === this.canvas.width && h === this.canvas.height) return;
      this.canvas.width = w;
      this.canvas.height = h;
      this.draw();
    });
    fit.observe(this.canvas);
    scene.cleanup(() => fit.disconnect());
    scene.frame(() => {
      if (this.stale) this.draw();
    });
  }

  /** Ask for a new picture on the next frame. */
  wake = (): void => {
    this.stale = true;
  };

  private draw(): void {
    this.stale = false;
    const gl = renderer();
    if (!gl) return;
    const { width: w, height: h } = this.canvas;
    const buffer = gl.domElement;
    if (buffer.width < w || buffer.height < h) gl.setSize(Math.max(buffer.width, w), Math.max(buffer.height, h), false);
    gl.setViewport(0, 0, w, h);
    gl.setScissor(0, 0, w, h);
    gl.render(this.world, this.camera);
    this.picture.clearRect(0, 0, w, h);
    this.picture.drawImage(buffer, 0, buffer.height - h, w, h, 0, 0, w, h);
  }

  /** A ray from the eye through a point on the stage. */
  ray(at: Point): Raycaster {
    const x = ((at.x - this.area.x) / this.area.w) * 2 - 1;
    const y = 1 - ((at.y - this.area.y) / this.area.h) * 2;
    this.rays.setFromCamera(new Vector2(x, y), this.camera);
    return this.rays;
  }
}
