import { animate, hover, motionValue } from 'motion';
import { captions, contact, greetings, type CardArt, type Greeting } from '../content';
import { RED, line, rect, words } from '../art/draw';
import { picture } from '../art/greeting';
import type { Point, Scene } from '../core/scene';
import { holdScroll } from '../core/scroll';
import { chime, noise } from '../core/sound';

const SIZE: Record<CardArt, [w: number, h: number]> = { tree: [238, 350], robin: [312, 262], noel: [238, 372], night: [320, 264], candle: [176, 300] };

/** A string pinned at both ends and hanging in between. */
interface Cord {
  from: Point;
  dip: Point;
  to: Point;
}
const cordPath = ({ from, dip, to }: Cord): string => `M${from.x},${from.y} Q${dip.x},${dip.y} ${to.x},${to.y}`;
function heightAt({ from, dip, to }: Cord, x: number): number {
  const t = (x - from.x) / (to.x - from.x);
  return (1 - t) ** 2 * from.y + 2 * t * (1 - t) * dip.y + t * t * to.y;
}

export function mount(scene: Scene): void {
  const { W, tall } = scene;
  const cords: Cord[] = tall
    ? [
        { from: { x: -10, y: 286 }, dip: { x: 300, y: 350 }, to: { x: 610, y: 280 } },
        { from: { x: -10, y: 610 }, dip: { x: 300, y: 686 }, to: { x: 610, y: 620 } },
      ]
    : [{ from: { x: -10, y: 132 }, dip: { x: 720, y: 290 }, to: { x: 1450, y: 112 } }];
  const hangAt: [cord: number, x: number][] = tall ? [[0, 104], [0, 316], [1, 160], [1, 420], [0, 512]] : [[0, 153], [0, 456], [0, 755], [0, 1062], [0, 1328]];
  const size = scene.pick(1, 0.74);

  const wall = scene.svg(
    `${rect(-3000, -2000, 8000, 5000, '#dce6e2')}${cords.map((cord) => line(cordPath(cord), '#8f2019', 5) + line(`M${cord.from.x},${cord.from.y} L-2000,${cord.from.y - 420} M${cord.to.x},${cord.to.y} L3400,${cord.to.y - 420}`, '#8f2019', 5)).join('')}
     ${tall ? words('8:30', 30, 178, 190, RED) : words('8:30', 64, 812, 250, RED)}
     <g class="line">${greetings
       .map(({ art }, i) => {
         const [w, h] = SIZE[art];
         return `<g class="live grab" data-i="${i}"><g class="swing">
          ${rect(-w / 2 + 5, 22, w, h, '#b9c9c3', 28)}${rect(-w / 2, 14, w, h, '#fff', 28)}
          <clipPath id="face${i}">${rect(0, 0, w - 24, h - 24, '#000', 16)}</clipPath>
          <g transform="translate(${-w / 2 + 12},26)"><g clip-path="url(#face${i})">${picture(art, w - 24, h - 24)}</g></g>
          ${rect(-9, -12, 18, 52, '#c98f55', 4)}${rect(-9, 8, 18, 5, '#7c4f28')}</g></g>`;
       })
       .join('')}</g>`,
  );
  scene.say(captions.cards, { x: 520, y: 706, w: 340 }, { x: 340, y: 72, w: 236 }, '#17211b');

  const row = wall.querySelector('.line')!;
  greetings.forEach((greeting, i) => {
    const node = wall.querySelector<SVGGElement>(`[data-i="${i}"]`)!;
    const inner = node.querySelector<SVGGElement>('.swing')!;
    const [cordIndex, start] = hangAt[i]!;
    const cord = cords[cordIndex]!;
    const half = (SIZE[greeting.art][0] * size) / 2;
    const x = motionValue(start);
    const angle = motionValue([-3, 2.5, -2, 5, -3][i]!);
    const rest = angle.get();
    // Pulled in along the string from the right, first card first.
    let behind = 0;
    const slide = (at: number): void => node.setAttribute('transform', `translate(${(at + behind).toFixed(1)},${heightAt(cord, at + behind).toFixed(1)}) scale(${size})`);
    // There is always a little draught in the hall.
    let breeze = 0;
    const tilt = (degrees: number): void => inner.setAttribute('transform', `rotate(${(degrees + breeze).toFixed(2)})`);
    slide(start);
    tilt(rest);
    scene.cleanup(x.on('change', slide));
    scene.cleanup(angle.on('change', tilt));

    /** Paper on a peg: it swings for a while before it hangs still. */
    const swing = (push: number): void => {
      if (scene.moving) animate(angle, rest, { type: 'spring', stiffness: 46, damping: 2.4, mass: 1, velocity: push });
      else angle.set(rest);
    };
    let whisked = false;
    scene.arrive((p) => {
      behind = (W + 200) * (1 - Math.min(1, p / (0.6 + i * 0.1))) ** 2;
      slide(x.get());
      if (p < 0.55 + i * 0.08 || whisked) return;
      whisked = true;
      noise.paper();
      swing(150);
    });
    scene.frame((time) => {
      breeze = scene.moving ? Math.sin(time * 1.5 + i * 1.7) * 1.9 + Math.sin(time * 0.6 + i) * 1.2 : 0;
      tilt(angle.get());
    });
    let speed = 0;
    scene.on(node, 'pointermove', (event) => (speed = event.movementX));
    scene.cleanup(hover(node, (_, event) => swing(-Math.max(-160, Math.min(160, (event.movementX || speed || 6) * 14)))));

    node.classList.add('sideways');
    let from = 0;
    let grip = 0;
    let before = 0;
    let when = 0;
    let velocity = 0;
    scene.drag(node, {
      start(at) {
        x.stop();
        from = x.get();
        grip = at.x;
        before = at.x;
        velocity = 0;
        when = performance.now();
      },
      move(at) {
        if (row.lastElementChild !== node) {
          row.append(node);
          noise.paper();
        }
        x.set(Math.min(W - half + 20, Math.max(half - 20, from + at.x - grip)));
        const now = performance.now();
        if (now > when) velocity = velocity * 0.6 + ((at.x - before) / ((now - when) / 1000)) * 0.4;
        before = at.x;
        when = now;
        // The card trails behind the peg.
        if (scene.moving) animate(angle, rest + Math.max(-24, Math.min(24, velocity * 0.02)), { type: 'spring', stiffness: 120, damping: 12 });
      },
      end(_, moved, event) {
        // One tap opens a card. With a mouse it takes a double click.
        if (!moved && event.type === 'pointerup' && event.pointerType !== 'mouse') read(scene, greeting, node);
        if (!moved) return;
        if (scene.moving) animate(x, x.get(), { type: 'inertia', velocity: velocity * 0.6, power: 0.3, timeConstant: 180, min: half - 20, max: W - half + 20, bounceStiffness: 220, bounceDamping: 18 });
        swing(velocity * 0.08);
      },
    });
    scene.on(node, 'dblclick', () => read(scene, greeting, node));
    scene.control(node, `Card with ${greeting.picture}. Open it`, () => read(scene, greeting, node));
  });
}

function read(scene: Scene, { art, title, message }: Greeting, card: SVGGElement): void {
  if (document.querySelector('.reader')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'reader';
  dialog.setAttribute('aria-label', title);
  dialog.dataset.lenisPrevent = '';
  const face = scene.tall ? [340, 256] : [366, 536];
  const front = `<div><svg viewBox="0 0 ${face[0]} ${face[1]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${picture(art, face[0]!, face[1]!)}</svg></div>`;
  dialog.innerHTML = `<article class="folded"><div class="leaf">${front}${front}</div><div class="inside"><h3></h3><p></p><footer><a href="mailto:${contact.email}">${contact.email}</a><button type="button" class="capsule" autofocus>Close card</button></footer></div></article>`;
  dialog.querySelector('h3')!.textContent = title;
  dialog.querySelector('p')!.textContent = message;
  document.body.append(dialog);
  holdScroll(true);
  noise.paper();
  chime([783.99, 1046.5, 1318.51], 0.1, 0.7);
  dialog.showModal();

  const leaf = dialog.querySelector<HTMLElement>('.leaf')!;
  const axis = scene.tall ? 'rotateX' : 'rotateY';
  const shut = scene.tall ? -180 : 180;
  let angle = 0;
  const turn = (degrees: number): void => {
    angle = degrees;
    leaf.style.transform = degrees ? `${axis}(${degrees}deg)` : '';
    leaf.classList.toggle('over', Math.abs(degrees) > 90);
  };
  let opening: { stop(): void } | undefined;
  if (scene.moving) {
    turn(shut);
    animate(dialog.firstElementChild!, { y: [60, 0], rotate: [-5, 0] }, { type: 'spring', stiffness: 170, damping: 20 });
    opening = animate(shut, 0, { type: 'spring', stiffness: 60, damping: 14, delay: 0.12, onUpdate: turn });
  }
  // The second tap of a double tap lands on the open card and must not shut it again.
  const opened = performance.now();
  let closing = false;
  const close = async (): Promise<void> => {
    if (closing || performance.now() - opened < 500) return;
    closing = true;
    opening?.stop();
    noise.paper();
    if (scene.moving) await animate(angle, shut, { duration: 0.32, ease: 'easeIn', onUpdate: turn });
    dialog.close();
    dialog.remove();
    holdScroll(false);
    card.focus({ preventScroll: true });
  };
  dialog.querySelector('button')!.addEventListener('click', () => void close());
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    void close();
  });
  dialog.addEventListener('click', (event) => event.target === dialog && void close());
}
