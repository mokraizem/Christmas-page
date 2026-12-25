import { animate } from 'motion';
import { PointLight } from 'three';
import { captions, sign } from '../content';
import { house, type Pane } from '../art/house';
import { clamp, path, rect } from '../art/draw';
import { snowfall } from '../art/snowfall';
import type { Scene } from '../core/scene';
import { chime, noise, strike } from '../core/sound';
import { Tree, type TreeLook } from '../three/tree';
import { turning } from '../three/turn';
import { View, UNIT } from '../three/view';

/** Colours the lights go through, one per click. The first is how they start. */
const STRINGS = [
  { bulbs: ['#f2b441'], warm: '#f2b441' },
  { bulbs: ['#f2b441', '#e2553b', '#eef2f0', '#4fa37a'], warm: '#e9a24a' },
  { bulbs: ['#e2553b'], warm: '#d9562b' },
  { bulbs: ['#eef2f0'], warm: '#c9d8d3' },
];

export function mount(scene: Scene): void {
  const { W, tall } = scene;
  const ground = scene.pick(720, 800);
  const foot = { x: W / 2, y: ground + 14 };

  // Everything here is painted at full strength and hidden by the dark until the lights reach it.
  const walls = ['#2a1c1a', '#1b2a27', '#231f2a', '#1d2b22', '#2b2119'];
  const panes: Pane[] = [[0.2, 0.26, 1], [0.6, 0.26, 0], [0.2, 0.62, 0], [0.6, 0.62, 1]];
  let row = '';
  for (let x = -700, i = 0; x < W + 700; i++) {
    const w = 190 + ((i * 53) % 70);
    if (x + w < W / 2 - scene.pick(330, 190) || x > W / 2 + scene.pick(330, 190)) {
      row += house({ x, base: ground + 6, w, h: 170 + ((i * 37) % 60), roof: 110 + ((i * 29) % 40), wall: walls[i % 5]!, snow: '#5d6d69', off: '#0b1312', panes });
    }
    x += w + 16;
  }
  const back = scene.svg(
    `${rect(-3000, -2000, 8000, 5000, '#050908')}
     <g class="town" opacity="0">${row}</g>
     <g class="snow" opacity="0">${path(`M-2000,${ground} Q${W * 0.2},${ground - 26} ${W * 0.5},${ground} T${W + 2000},${ground - 8} V3000 H-2000Z`, '#33433f')}
       <ellipse cx="${W / 2}" cy="${ground + 40}" rx="${scene.pick(620, 330)}" ry="${scene.pick(76, 60)}" fill="#6b6a4a"/>
       <ellipse cx="${W / 2}" cy="${ground + 34}" rx="${scene.pick(420, 240)}" ry="${scene.pick(48, 40)}" fill="#a8935a"/></g>`,
  );
  const town = back.querySelector('.town')!;
  const snow = back.querySelector('.snow')!;

  const view = new View(scene, scene.pick({ x: 270, y: 0, w: 900, h: 900 }, { x: -60, y: 60, w: 720, h: 860 }), foot);
  const look: TreeLook = { height: scene.pick(6.6, 6.2), tiers: 8, spread: 0.3, light: '#173d2b', dark: '#010403', sun: 0.008, out: '#050b09' };
  const tree = new Tree(look, view.wake);
  tree.star.material.color.set('#070907');
  tree.star.material.emissive.set('#010202');
  const lantern = new PointLight('#ffcf7a', 0, 0, 2);
  view.world.add(tree, lantern, Tree.lights(look));

  // The sign stands in the snow in front of the tree.
  const title = scene.html('p', 'sign');
  title.setAttribute('aria-label', sign.join(' '));
  title.innerHTML = sign.map((word) => [...word].map((letter) => `<span aria-hidden="true">${letter}</span>`).join('')).join('<i></i> ');
  const letters = [...title.querySelectorAll('span')];
  const flipped = new Set<number>();
  const hop = (letter: HTMLElement): void => {
    if (scene.moving) animate(letter, { y: ['-0.16em', '0em'], rotate: [-5, 0] }, { type: 'spring', stiffness: 260, damping: 9 });
  };
  const snowing = snowfall(scene, scene.pick(150, 90), 0);
  letters.forEach((letter, i) =>
    scene.on(letter, 'click', () => {
      if (flipped.has(i)) flipped.delete(i);
      else flipped.add(i);
      letter.classList.toggle('lit');
      noise.click();
      hop(letter);
    }),
  );

  const line = scene.say(captions.squareDark, { x: 72, y: 60, w: 380 }, { x: 30, y: 40, w: 540 }, '#a9bdb6');

  // Scrolling runs the lights up the tree, then the star, then the sign.
  const N = tree.bulbs.length;
  const LADDER = [261.63, 293.66, 329.63, 392, 440];
  let rung = 0;
  let reached = 0;
  let star = false;
  let written = 0;
  let string = 0;
  const TREE = [0.08, 0.6] as const;
  const STAR = 0.64;
  const SIGN = [0.68, 0.86] as const;

  function lightStar(on: boolean): void {
    star = on;
    if (on) [523.25, 659.25, 783.99, 1046.5].forEach((note) => strike(note, 0.4));
    tree.star.material.color.set(on ? '#f2b441' : '#070907');
    tree.star.material.emissive.set(on ? '#e09a2c' : '#010202');
    view.wake();
  }

  scene.scrub((p) => {
    const share = clamp((p - TREE[0]) / (TREE[1] - TREE[0]));
    const count = Math.round(share * N);
    if (count !== reached) {
      const [from, to] = count > reached ? [reached, count] : [count, reached];
      const some = Array.from({ length: to - from }, (_, i) => from + i);
      // A jump of the scrollbar still runs up the tree instead of flashing.
      tree.switch(some, count > reached, { delay: (i) => (scene.moving ? Math.min(6, 500 / some.length) * (i - from) : 0), quick: !scene.moving });
      // Each new handful of lights is one step up the scale.
      const step = Math.floor(share * 15);
      if (count > reached && step > rung) chime([LADDER[step % 5]! * 2 ** Math.floor(step / 5)], 0, 0.8);
      rung = step;
      reached = count;
    }
    tree.warm(share > 0 ? 1 : 0, share);
    const glow = share * 0.7 + clamp((p - SIGN[0]) / 0.18) * 0.3;
    town.setAttribute('opacity', String(clamp(glow * 1.1 - 0.15)));
    snow.setAttribute('opacity', String(glow));
    snowing.level(Math.round(clamp(glow * 1.3 - 0.1) * 50) / 50);
    if (p >= STAR !== star) lightStar(p >= STAR);
    const lit = Math.round(clamp((p - SIGN[0]) / (SIGN[1] - SIGN[0])) * letters.length);
    if (lit !== written) {
      letters.forEach((letter, i) => {
        letter.classList.toggle('lit', i < lit !== flipped.has(i));
        if (i >= written && i < lit) hop(letter);
      });
      if (lit > written) chime([659.25 * 2 ** ([0, 2, 4, 7, 9, 12][lit % 6]! / 12)], 0, 0.8);
      written = lit;
    }
    const text = lit === letters.length ? captions.squareLit : captions.squareDark;
    if (line.textContent !== text) line.textContent = text;
    if (lit !== letters.length) line.style.opacity = String(1 - clamp((p - 0.12) / 0.12));
    else line.style.opacity = '1';
  });

  // Lit, it never stands quite still: the lights twinkle and the star breathes.
  scene.frame((time, delta) => {
    if (!scene.moving || reached === 0) return;
    tree.twinkle(delta);
    // The star keeps its face to the square while the tree turns under it.
    tree.star.rotation.y = Math.sin(time * 0.8) * 0.45 - tree.rotation.y;
    if (star) tree.star.scale.setScalar(1 + Math.sin(time * 2.4) * 0.09);
  });

  // In the dark, the pointer carries a lantern.
  scene.on(scene.pin, 'pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const at = scene.point(event);
    lantern.position.set((at.x - foot.x) / UNIT, (foot.y - at.y) / UNIT, 2.7);
    lantern.intensity = 24;
    view.wake();
  });
  scene.on(scene.pin, 'pointerleave', () => {
    lantern.intensity = 0;
    view.wake();
  });

  /** A click passes a new colour round the tree from where it landed. */
  function recolour(x: number, y: number): void {
    if (reached === 0) return;
    string = (string + 1) % STRINGS.length;
    const { bulbs, warm } = STRINGS[string]!;
    tree.updateMatrixWorld();
    const far = tree.bulbs.map(({ at }) => {
      const world = at.clone().applyMatrix4(tree.matrixWorld);
      return Math.hypot(world.x - x, world.y - y, world.z * 0.5);
    });
    bulbs.forEach((hue, k) => {
      const mine = tree.bulbs.flatMap((_, i) => (i % bulbs.length === k ? [i] : []));
      mine.forEach((i) => tree.bulbs[i]!.hue.set(hue));
      const on = mine.filter((i) => i < reached);
      tree.switch(on, true, { hue, delay: (i) => (scene.moving ? far[i]! * 110 : 0), quick: !scene.moving });
    });
    chime([523.25, 659.25, 783.99, 1046.5, 1318.51], 0.06, 0.6);
    tree.warmHue(warm, scene.moving ? 0.9 : 0);
  }
  /** A double click sends the lights round once more. */
  function chase(): void {
    if (!scene.moving || reached === 0) return;
    const on = Array.from({ length: reached }, (_, i) => i);
    chime([1318.51, 1046.5, 783.99, 659.25, 523.25, 659.25, 783.99, 1046.5, 1318.51], 0.09, 0.6);
    tree.switch(on, false, { delay: (i) => (reached - i) * 1.5 });
    window.setTimeout(() => {
      if (scene.signal.aborted) return;
      tree.switch(Array.from({ length: reached }, (_, i) => i), true, { delay: (i) => i * 5 });
    }, reached * 1.5 + 320);
  }

  let single = 0;
  scene.drag(
    view.canvas,
    turning(scene, tree, view.wake, {
      idle: () => (reached ? 0.14 : 0),
      click(at, event) {
        // Wait to see whether a second click follows. Taps come slower.
        window.clearTimeout(single);
        single = window.setTimeout(() => recolour((at.x - foot.x) / UNIT, (foot.y - at.y) / UNIT), event.pointerType === 'mouse' ? 240 : 460);
      },
    }),
  );
  scene.twice(view.canvas, () => {
    window.clearTimeout(single);
    chase();
  });
  scene.key('Change the colour of the lights', { x: W / 2 - 200, y: 120, w: 400, h: tall ? 560 : 480 }, () => recolour(0, 0));
  scene.cleanup(() => window.clearTimeout(single));
}
