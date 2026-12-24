import type { Scene } from '../core/scene';
import { SNOW } from './draw';

/** Snow over a whole scene, on one canvas. `level` fades it. */
export function snowfall(scene: Scene, count: number, start = 1): { level(to: number): void } {
  const x0 = -320;
  const w = scene.W + 640;
  const canvas = scene.html('canvas', 'falling', { x: x0, y: 0, w, h: scene.H });
  const density = Math.min(1.5, scene.stage.clientWidth / scene.W);
  canvas.width = w * density;
  canvas.height = scene.H * density;
  const ink = canvas.getContext('2d')!;
  ink.setTransform(density, 0, 0, density, -x0 * density, 0);
  ink.fillStyle = SNOW;
  const flake = (y: number): { x: number; y: number; r: number } => ({ x: x0 + Math.random() * w, y, r: 1.6 + Math.random() * 3.4 });
  const flakes = Array.from({ length: count }, () => flake(Math.random() * scene.H));
  let shown = start;
  canvas.style.opacity = String(shown);
  scene.frame((time, delta) => {
    if (!scene.moving || shown === 0) return;
    ink.clearRect(x0, 0, w, scene.H);
    ink.beginPath();
    for (const f of flakes) {
      f.y += (26 + f.r * 24) * delta;
      f.x += (Math.sin(time * 0.7 + f.r * 9) * 22 + 10) * delta;
      if (f.y > scene.H + 8) Object.assign(f, flake(-8));
      ink.moveTo(f.x + f.r, f.y);
      ink.arc(f.x, f.y, f.r, 0, 7);
    }
    ink.fill();
  });
  return {
    level(to) {
      if (to === shown) return;
      shown = to;
      canvas.style.opacity = String(to);
    },
  };
}
