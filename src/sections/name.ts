import { animate, hover, motionValue } from 'motion';
import { captions, name } from '../content';
import { LAMP, SNOW, line, path, rect } from '../art/draw';
import { snowfall } from '../art/snowfall';
import type { Scene } from '../core/scene';
import { scrollTo } from '../core/scroll';
import { chime, noise, strike } from '../core/sound';

/** A pentatonic scale from C5, so any order of clicks sounds well. */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

/** The last thing on the page: a name, cut from paper and hung on a string. */
export async function mount(scene: Scene): Promise<void> {
  const { W, H, tall } = scene;
  await document.fonts.load('600 100px "Grenze Gotisch"');
  if (scene.signal.aborted) return;
  const ruler = document.createElement('canvas').getContext('2d')!;
  ruler.font = '600 100px "Grenze Gotisch"';
  const letters = [...name];
  const widths = letters.map((letter) => ruler.measureText(letter).width / 100);
  const total = widths.reduce((sum, w) => sum + w, 0);
  const gap = scene.pick(16, 7);
  const size = Math.min(scene.pick(400, 210), (scene.pick(1240, 540) - gap * (letters.length - 1)) / total);

  // The string hangs lowest in the middle.
  const cord = scene.pick({ y: 150, dip: 130 }, { y: 250, dip: 70 });
  const cordAt = (x: number): number => cord.y + cord.dip * 2 * (x / W) * (1 - x / W);
  const drop = size * 0.92;
  const ground = scene.pick(748, 830);

  let x = (W - total * size - gap * (letters.length - 1)) / 2;
  const hung = letters.map((letter, i) => {
    const middle = x + (widths[i]! * size) / 2;
    x += widths[i]! * size + gap;
    const y = cordAt(middle);
    const text = (dx: number, dy: number, fill: string, more = ''): string =>
      `<text x="${dx}" y="${drop + dy}" font-size="${size}" text-anchor="middle" fill="${fill}" ${more}>${letter}</text>`;
    const w = widths[i]! * size;
    return { middle, y, markup: `<g class="letter live tap" data-i="${i}" transform="translate(${middle},${y})"><g class="swing">
      ${rect(-w / 2 - gap / 2, 0, w + gap, drop + size * 0.08, 'transparent')}${line(`M0,0 V${drop - size * 0.5}`, '#5f120d', 4)}${rect(-7, -10, 14, 34, '#c98f55', 3)}
      ${text(size * 0.022, size * 0.026, '#5f120d')}${text(0, 0, LAMP, 'class="face"')}</g></g>` };
  });
  const svg = scene.svg(`${rect(-3000, -2000, 8000, 5000, '#942219')}
    ${path(`M-2000,${ground + 26} Q${W * 0.24},${ground - 40} ${W * 0.55},${ground} T${W + 2000},${ground + 10} V3000 H-2000Z`, '#cbd8d4')}
    ${path(`M-2000,${ground + 70} Q${W * 0.3},${ground + 14} ${W * 0.66},${ground + 52} T${W + 2000},${ground + 44} V3000 H-2000Z`, SNOW)}
    ${line(`M-2000,${cord.y - 380} L0,${cord.y} Q${W / 2},${cord.y + cord.dip} ${W},${cord.y} L${W + 2000},${cord.y - 380}`, '#5f120d', 5)}${hung.map(({ markup }) => markup).join('')}`);
  const snow = snowfall(scene, scene.pick(130, 80));

  const says = scene.say(captions.name, { x: 72, y: 838, w: 620 }, { x: 30, y: 900, w: 340 }, '#17211b');
  says.style.zIndex = '1';
  const again = scene.html('button', 'capsule inline');
  again.type = 'button';
  again.textContent = scene.pick('Start the evening again', 'Start again');
  again.style.cssText = tall ? 'right:5%;top:85%' : 'right:5%;top:91.5%';
  scene.on(again, 'click', () => scrollTo(0));

  const parts = [...svg.querySelectorAll<SVGGElement>('.letter')].map((node, i) => {
    const inner = node.querySelector<SVGGElement>('.swing')!;
    const angle = motionValue(0);
    const height = motionValue(scene.moving ? -H : 0);
    return { node, inner, face: node.querySelector('.face')!, angle, height, down: !scene.moving, phase: i * 0.7, spot: hung[i]! };
  });
  const paint = (time = 0): void => {
    for (const { node, inner, angle, height, phase, spot } of parts) {
      const breeze = scene.moving ? Math.sin(time * 1.2 + phase) * 1.7 : 0;
      node.setAttribute('transform', `translate(${spot.middle.toFixed(1)},${(spot.y + height.get()).toFixed(1)})`);
      inner.setAttribute('transform', `rotate(${(angle.get() + breeze).toFixed(2)})`);
    }
  };
  paint();
  scene.frame((time) => paint(time));

  const push = (i: number, velocity: number): void => {
    if (scene.moving) animate(parts[i]!.angle, 0, { type: 'spring', stiffness: 60, damping: 2.6, velocity });
  };
  /** Letters come down one after another as the section rises. */
  function lower(i: number): void {
    const part = parts[i]!;
    if (part.down) return;
    part.down = true;
    chime([SCALE[i % SCALE.length]!]);
    if (!scene.moving) return void part.height.set(0);
    animate(part.height, 0, { type: 'spring', stiffness: 70, damping: 11 });
    push(i, i % 2 ? 60 : -60);
  }
  scene.arrive((p) => letters.forEach((_, i) => p >= 0.35 + (i / letters.length) * 0.6 && lower(i)));

  function ring(i: number): void {
    strike(SCALE[i % SCALE.length]!, 0.9);
    push(i, i % 2 ? 130 : -130);
    const { face } = parts[i]!;
    face.setAttribute('fill', SNOW);
    window.setTimeout(() => face.setAttribute('fill', LAMP), 380);
  }
  parts.forEach(({ node }, i) => {
    scene.on(node, 'click', () => ring(i));
    scene.control(node, `Ring the letter ${letters[i]}`, () => ring(i));
    scene.cleanup(hover(node, (_, event) => push(i, Math.max(-70, Math.min(70, -event.movementX * 4 || 24)))));
  });
  scene.on(scene.pin, 'dblclick', (event) => {
    if (event.target === again) return;
    noise.snow();
    snow.gust();
  });
}
