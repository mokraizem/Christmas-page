import { animate } from 'motion';
import { Vector3, type Group } from 'three';
import { captions } from '../content';
import { BRASS, INK, LAMP, RED, RUST, SNOW, SPRUCE, path, poly, rect, words } from '../art/draw';
import { ornament } from '../art/ornament';
import { room } from '../art/room';
import type { Point, Scene } from '../core/scene';
import { chime, noise } from '../core/sound';
import { state, type Hung, type OrnamentKind } from '../core/state';
import { Tree, type TreeLook } from '../three/tree';
import { turning } from '../three/turn';
import { View } from '../three/view';

/** What is in the box. There is always one more. */
const BOX: { kind: OrnamentKind; colour: string; name: string; x: number; y: number; r: number }[] = [
  { kind: 'ball', colour: RUST, name: 'orange ball', x: 40, y: -34, r: 30 },
  { kind: 'star', colour: LAMP, name: 'gold star', x: 108, y: -52, r: 27 },
  { kind: 'band', colour: RED, name: 'red ball with a white band', x: 172, y: -34, r: 30 },
  { kind: 'bird', colour: SPRUCE, name: 'wooden bird', x: 236, y: -54, r: 25 },
  { kind: 'drum', colour: RED, name: 'little drum', x: 288, y: -30, r: 24 },
  { kind: 'drop', colour: SNOW, name: 'glass drop', x: 140, y: -96, r: 21 },
];

/** Hung before the visitor arrives, so the tree is started but far from done. */
export function firstOrnaments(tree: Tree): Hung[] {
  const start: [number, number, OrnamentKind, string, number][] = [
    [0, -0.6, 'ball', RED, 1.2], [0, 0.75, 'ball', BRASS, 1.15], [1, 0.1, 'band', RUST, 1.1], [2, -0.45, 'drop', SNOW, 1], [3, 0.5, 'ball', RED, 0.95],
  ];
  return start.map(([tier, angle, kind, colour, size]) => ({ kind, colour, size, at: tree.branch(tier, angle) }));
}

export const HOME: TreeLook = { height: 8, tiers: 6, spread: 0.345, light: '#2f6a4a', dark: '#0a1d14', sun: 2.6, out: '#1b2521' };

export function mount(scene: Scene): void {
  const { H, tall } = scene;
  const floor = scene.pick(760, 850);
  const foot = scene.pick({ x: 940, y: 846 }, { x: 372, y: 900 });
  scene.svg(
    room(false, floor, H) +
      (tall ? words('5:30', 300, 160, 200, '#c8402f', 'middle') : words('5:30', 70, 420, 470, '#c8402f')) +
      `<ellipse cx="${foot.x}" cy="${foot.y - 6}" rx="${scene.pick(330, 215)}" ry="${scene.pick(34, 22)}" fill="#4f110d"/>`,
  );
  const view = new View(scene, scene.pick({ x: 500, y: -20, w: 900, h: 940 }, { x: 72, y: 280, w: 600, h: 690 }), foot);
  const look = { ...HOME, height: scene.pick(8, 5.4) };
  const tree = new Tree(look, view.wake);
  tree.rotation.y = 0.2;
  view.world.add(tree, Tree.lights(look));
  tree.switch(tree.bulbs.map((_, i) => i), true, { quick: true });
  tree.warm(0.5);

  // Positions are kept for a tree 8 units high, so they fit any size of screen.
  const scale = look.height / HOME.height;
  const toScreen = (item: Hung): Hung => ({ ...item, at: item.at.map((v) => v * scale) as Hung['at'] });
  const hung = (state.hung ?? firstOrnaments(tree).map((item) => ({ ...item, at: item.at.map((v) => v / scale) as Hung['at'] }))).slice(0, 80);
  hung.forEach((item) => (tree.hang(toScreen(item)).userData.kept = item));
  const save = (): void => state.saveTree(tree.hangings.children.map((piece) => piece.userData.kept as Hung));
  if (!state.hung) save();

  const boxAt = scene.pick({ x: 130, y: 690, s: 1.1 }, { x: 34, y: 850, s: 0.76 });
  const front = scene.svg(
    `<g class="box"><g transform="translate(${boxAt.x},${boxAt.y}) scale(${boxAt.s})">
      ${poly([[0, 0], [300, 0], [300, 20], [0, 20]], '#7c4f28')}${poly([[0, -4], [-60, -60], [20, -74], [50, -4]], '#a06c3a')}${poly([[300, -4], [368, -52], [286, -72], [252, -4]], '#a06c3a')}
      ${path('M10,6 L30,-44 L62,-10 L96,-52 L130,-8 L168,-50 L206,-12 L238,-46 L290,6Z', SNOW)}
      <g class="stock">${BOX.map((o, i) => `<g class="live grab" data-i="${i}" transform="translate(${o.x},${o.y})"><circle r="${o.r * 1.3}" fill="transparent"/><g class="toy">${ornament(o.kind, o.r, o.colour)}</g></g>`).join('')}</g>
      ${path('M10,6 L50,-14 L80,2 L118,-18 L150,0 L190,-16 L222,2 L260,-14 L290,6Z', '#cbd8d4')}
      ${rect(0, 4, 300, 150, '#c98f55')}${rect(200, 4, 100, 150, '#b67d45')}${rect(0, 4, 300, 8, '#dda76d')}${words('Tree, fragile', 24, 104, 52, INK)}
    </g></g><g class="hand"></g>`,
  );
  // The box is pushed in from the left while the section comes up.
  const boxNode = front.querySelector('.box')!;
  scene.arrive((p) => boxNode.setAttribute('transform', `translate(${(-(scene.pick(620, 380)) * (1 - p) ** 2).toFixed(1)},0)`));
  const hand = front.querySelector<SVGGElement>('.hand')!;
  scene.say(captions.tree, { x: 78, y: 480, w: 400 }, { x: 30, y: 206, w: 540 }, SNOW);

  const radius = (size: number): number => look.height * 0.026 * size * 100;

  /** Where a dropped ornament would hang, in tree units, or null when it misses. */
  function branchAt(at: Point, r: number): Vector3 | null {
    tree.updateMatrixWorld();
    const hit = view.ray({ x: at.x, y: at.y - r * 1.4 }).intersectObject(tree.needles)[0];
    if (!hit) return null;
    const local = tree.worldToLocal(hit.point.clone());
    const outward = new Vector3(local.x, 0, local.z).normalize();
    const drop = r / 100;
    return local.addScaledVector(outward, drop * 0.75).setY(local.y - drop * 1.5);
  }

  function hang(kind: OrnamentKind, colour: string, size: number, local: Vector3): void {
    const at: Hung['at'] = [local.x / scale, local.y / scale, local.z / scale];
    const kept: Hung = { kind, colour, size, at };
    const piece = tree.hang(toScreen(kept));
    piece.userData.kept = kept;
    // Eighty is plenty for one tree; the oldest makes room.
    if (tree.hangings.children.length > 80) tree.hangings.remove(tree.hangings.children[0]!);
    save();
    swing(piece);
    chime([1046.5, 1567.98], 0.05, 0.8);
  }
  function swing(piece: Group): void {
    if (!scene.moving) return;
    animate(0, 0, {
      type: 'spring', velocity: 6, stiffness: 160, damping: 5,
      onUpdate: (v) => {
        piece.rotation.z = v;
        view.wake();
      },
    });
  }

  let carrying: { kind: OrnamentKind; colour: string; size: number } | null = null;
  function carry(at: Point): void {
    hand.setAttribute('transform', `translate(${at.x},${at.y})`);
  }
  function pickUp(item: NonNullable<typeof carrying>, at: Point): void {
    carrying = item;
    hand.innerHTML = ornament(item.kind, radius(item.size), item.colour);
    carry(at);
  }
  /** Returns false when it missed the tree. */
  function letGo(at: Point): boolean {
    const item = carrying!;
    const local = branchAt(at, radius(item.size));
    carrying = null;
    if (local) {
      hand.innerHTML = '';
      hang(item.kind, item.colour, item.size, local);
      return true;
    }
    window.setTimeout(noise.drop, scene.moving ? 330 : 0);
    if (!scene.moving) hand.innerHTML = '';
    else {
      const down = Math.max(0, floor + 40 - at.y);
      animate(0, 1, {
        duration: 0.34, ease: 'easeIn',
        onUpdate: (t) => carry({ x: at.x, y: at.y + down * t }),
        onComplete: () => void (!carrying && (hand.innerHTML = '')),
      });
    }
    return false;
  }

  const SIZE = 1.1;
  for (const toy of front.querySelectorAll<SVGGElement>('.stock > g')) {
    const { kind, colour, name, x, y } = BOX[Number(toy.dataset.i)]!;
    const drawing = toy.querySelector<SVGGElement>('.toy')!;
    toy.classList.add('hold');
    const refill = (): void => {
      drawing.style.visibility = '';
      if (scene.moving) animate(60, 0, { type: 'spring', stiffness: 260, damping: 18, onUpdate: (v) => drawing.setAttribute('transform', `translate(0,${v})`) });
    };
    scene.drag(toy, {
      start(at) {
        pickUp({ kind, colour, size: SIZE }, at);
        drawing.style.visibility = 'hidden';
      },
      move: carry,
      end(at, moved) {
        if (moved) letGo(at);
        else {
          carrying = null;
          hand.innerHTML = '';
        }
        refill();
      },
    });
    let next = 0;
    scene.control(toy, `Hang a ${name} on the tree`, () => {
      // The keyboard works its way round the front of the tree.
      const tier = next % 5;
      const angle = -tree.rotation.y + Math.sin((next * 2.4 + x + y) % 7) * 1.1;
      next++;
      hang(kind, colour, SIZE, new Vector3(...tree.branch(tier, angle)));
    });
  }

  // On the tree itself: move an ornament, switch a bulb, or turn everything.
  const pieceAt = (at: Point): Group | null => {
    tree.updateMatrixWorld();
    const ray = view.ray(at);
    const hit = ray.intersectObject(tree.hangings, true)[0];
    if (!hit) return null;
    const wall = ray.intersectObject(tree.needles)[0];
    if (wall && wall.distance < hit.distance - 0.05) return null;
    return hit.object.parent as Group;
  };
  const bulbAt = (at: Point): number => {
    tree.updateMatrixWorld();
    let best = -1;
    let near = 0.16;
    const ray = view.ray(at).ray;
    tree.bulbs.forEach((bulb, i) => {
      const world = bulb.at.clone().applyMatrix4(tree.matrixWorld);
      if (world.z < 0) return;
      const gap = ray.distanceToPoint(world);
      if (gap < near) [near, best] = [gap, i];
    });
    return best;
  };

  let held: Group | null = null;
  let lifted = false;
  // A draught: the tree sways to and fro, its ornaments swing, the lights twinkle, the toys in the box bob.
  const toys = [...front.querySelectorAll<SVGGElement>('.stock > g')];
  scene.frame((time, delta) => {
    if (!scene.moving) return;
    tree.twinkle(delta);
    tree.hangings.children.forEach((piece, i) => (piece.rotation.x = Math.sin(time * 1.7 + i * 1.3) * 0.13));
    toys.forEach((toy, i) => toy.setAttribute('transform', `translate(${BOX[i]!.x},${(BOX[i]!.y + Math.sin(time * 1.8 + i * 1.1) * 5).toFixed(1)}) rotate(${(Math.sin(time * 1.3 + i) * 5).toFixed(1)})`));
  });
  const turn = turning(scene, tree, view.wake, {
    idle: (time) => Math.cos(time * 0.45) * 0.13,
    click(at) {
      const i = bulbAt(at);
      if (i >= 0) noise.click();
      if (i >= 0) tree.switch([i], !tree.bulbs[i]!.lit, { quick: !scene.moving });
    },
  });
  scene.drag(view.canvas, {
    start(at, event) {
      held = pieceAt(at);
      lifted = false;
      if (!held) return turn.start!(at, event);
    },
    move(at, event) {
      if (!held) return turn.move!(at, event);
      if (!lifted) {
        lifted = true;
        const { kind, colour, size } = held.userData.kept as Hung;
        tree.hangings.remove(held);
        view.wake();
        pickUp({ kind, colour, size }, at);
      }
      carry(at);
    },
    end(at, moved, event) {
      if (!held) return turn.end!(at, moved, event);
      if (lifted) {
        letGo(at);
        save();
      }
      held = null;
    },
  });
  scene.on(view.canvas, 'dblclick', (event) => {
    const piece = pieceAt(scene.point(event));
    if (!piece || !scene.moving) return;
    chime([1567.98, 1318.51, 1046.5, 1318.51, 1567.98, 2093], 0.09, 0.5);
    const from = piece.rotation.y;
    animate(from, from + Math.PI * 6, {
      duration: 2.4, ease: [0.1, 0.7, 0.2, 1],
      onUpdate: (v) => {
        piece.rotation.y = v;
        view.wake();
      },
    });
  });
  const quarter = (way: number): void => {
    animate(tree.rotation.y, tree.rotation.y + (way * Math.PI) / 4, {
      duration: scene.moving ? 0.6 : 0,
      onUpdate: (v) => {
        tree.rotation.y = v;
        view.wake();
      },
    });
  };
  scene.key('Turn the tree left', { x: foot.x - 180, y: foot.y - look.height * 60, w: 170, h: 300 }, () => quarter(-1));
  scene.key('Turn the tree right', { x: foot.x + 10, y: foot.y - look.height * 60, w: 170, h: 300 }, () => quarter(1));
}
