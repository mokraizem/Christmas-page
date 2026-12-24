import { animate } from 'motion';
import type { Object3D } from 'three';
import type { DragHandlers, Point, Scene } from '../core/scene';

/** Drag to turn, with the weight of the tree carrying it on a little after the hand lets go. */
export function turning(scene: Scene, tree: Object3D, wake: () => void, more: { start?(at: Point): boolean | void; click?(at: Point): void } = {}): DragHandlers {
  let from = 0;
  let x = 0;
  let speed = 0;
  let when = 0;
  let coast: ReturnType<typeof animate> | null = null;
  const turnTo = (angle: number): void => {
    tree.rotation.y = angle;
    wake();
  };
  scene.cleanup(() => coast?.stop());
  return {
    start(at) {
      if (more.start?.(at) === false) return false;
      coast?.stop();
      from = tree.rotation.y;
      x = at.x;
      speed = 0;
      when = performance.now();
    },
    move(at) {
      const angle = from + ((at.x - x) / 260) * 1.2;
      const now = performance.now();
      if (now > when) speed = speed * 0.6 + ((angle - tree.rotation.y) / ((now - when) / 1000)) * 0.4;
      when = now;
      turnTo(angle);
    },
    end(at, moved) {
      if (!moved) return more.click?.(at);
      if (!scene.moving || performance.now() - when > 80) return;
      coast = animate(tree.rotation.y, tree.rotation.y + speed * 0.35, { type: 'inertia', velocity: speed, power: 0.35, timeConstant: 320, onUpdate: turnTo });
    },
  };
}
