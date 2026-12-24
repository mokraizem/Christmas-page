import { captions } from '../content';
import { INK, LAMP, RED, SNOW, circle, clamp, dice, line, n, path, poly, rect, words } from '../art/draw';
import { house, type Pane } from '../art/house';
import type { Scene } from '../core/scene';
import { gsap, scrollTo } from '../core/scroll';
import { strike } from '../core/sound';

const START = 330; // five to twelve, in degrees
/** Midnight is reached here, so there is time left to stand still in it. */
const TWELVE = 0.8;

export function mount(scene: Scene): void {
  const { W, H, tall } = scene;
  const moon = scene.pick({ x: 1000, y: 424, r: 318 }, { x: 300, y: 572, r: 258 });
  const k = moon.r / 318;
  const at = (degrees: number, r: number): [number, number] => {
    const a = ((degrees - 90) * Math.PI) / 180;
    return [moon.x + r * k * Math.cos(a), moon.y + r * k * Math.sin(a)];
  };
  const spot = (degrees: number, r: number): string => at(degrees, r).map(n).join(',');

  const r = dice(12);
  let stars = '';
  for (let i = 0; i < 170; i++) {
    const x = r(-700, W + 700);
    const y = r(-300, 720);
    const onText = tall ? y < 260 && y > 40 : x > 40 && x < 570 && y > 150 && y < 480;
    if (!onText) stars += circle(x, y, 1.6 + r() * 1.8, '#9db4b2');
  }
  let face = circle(moon.x, moon.y, moon.r, SNOW);
  const shade = moon.r;
  face += path(
    `M${n(moon.x + shade * 0.55)},${n(moon.y - shade * 0.835)} A${shade},${shade} 0 0 1 ${n(moon.x - shade * 0.5)},${n(moon.y + shade * 0.866)} A${shade * 1.12},${shade * 1.12} 0 0 0 ${n(moon.x + shade * 0.55)},${n(moon.y - shade * 0.835)}Z`,
    '#d5dfdb',
  );
  for (const [x, y, size] of [[-140, -134, 34], [80, 156, 50], [180, -94, 30], [-120, 116, 22]] as const) face += circle(moon.x + x * k, moon.y + y * k, size * k, '#c9d6d1');
  for (let i = 0; i < 60; i++) face += line(`M${spot(i * 6, 304)} L${spot(i * 6, i % 5 ? 295 : 282)}`, '#6f8580', 2.5);
  let hours = '';
  for (let hour = 1; hour <= 12; hour++) {
    const [x, y] = at(hour * 30, 254);
    hours += words(String(hour), x, y + 19 * k, 62 * k, INK, 'middle', `class="hour"`);
  }
  const pointer = (length: number, width: number, fill: string): string =>
    poly([[-width * 0.6, 40 * k], [width * 0.6, 40 * k], [width, -length * 0.75], [0, -length], [-width, -length * 0.75]], fill);

  // The street, asleep but for one window
  const base = scene.pick(850, 950);
  const asleep = (lit = -1): Pane[] => [[0.2, 0.28, 0], [0.6, 0.28, 0], [0.2, 0.64, 0], [0.6, 0.64, 0]].map(([x, y], i) => [x!, y!, i === lit ? 1 : 0]);
  const row: [x: number, w: number, h: number, roof: number, wall: string, lit?: number][] = tall
    ? [[-190, 170, 120, 100, '#2b3036'], [-10, 180, 130, 100, '#22393c'], [186, 200, 150, 116, '#3a211f', 1], [404, 176, 118, 96, '#1e3530'], [596, 180, 140, 100, '#2a2f36']]
    : [
        [-560, 230, 170, 120, '#2b3036'], [-310, 250, 190, 120, '#1e3530'], [-30, 250, 150, 110, '#22393c'], [230, 210, 200, 120, '#2a2f36'], [470, 280, 170, 140, '#3a211f', 1],
        [782, 232, 130, 100, '#1e3530'], [1010, 240, 180, 120, '#2b3036'], [1270, 230, 150, 120, '#22393c'], [1530, 240, 190, 120, '#2a2f36'], [1800, 240, 150, 120, '#1e3530'],
      ];
  const street = row.map(([x, w, h, roof, wall, lit]) => house({ x, base, w, h, roof, wall, snow: '#b9cac8', off: '#0f1f24', panes: asleep(lit) })).join('');

  const svg = scene.svg(`
    ${rect(-3000, -2000, 8000, 5000, '#0f1f24')}<g class="stars">${stars}</g>
    <g class="moon live tap">${face}${hours}</g>
    <g transform="translate(${moon.x},${moon.y})"><g class="hour-hand">${pointer(170 * k, 13 * k, INK)}</g>
      <g class="minute-hand live grab">${rect(-34 * k, -262 * k, 68 * k, 262 * k, 'transparent')}${pointer(250 * k, 9 * k, RED)}</g>${circle(0, 0, 17 * k, INK)}${circle(0, 0, 7 * k, LAMP)}</g>
    ${street}
    ${path(`M-2000,${base - 12} Q300,${base - 44} 620,${base - 12} T1200,${base - 16} T3400,${base - 22} V${H + 2000} H-2000Z`, '#b9cac8')}${path(`M-2000,${base + 22} Q400,${base - 4} 860,${base + 24} T3400,${base + 16} V${H + 2000} H-2000Z`, '#93a9a7')}
    <g class="flakes" visibility="hidden">${Array.from({ length: 60 }, () => circle(r(-300, W + 300), -400, r(2, 5), SNOW)).join('')}</g>
    ${tall ? words('11:55', 300, 160, 200, SNOW, 'middle', 'class="time"') : words('11:55', 60, 330, 270, SNOW, 'start', 'class="time"')}`);
  const says = scene.say(captions.midnight, { x: 68, y: 392, w: 380 }, { x: 30, y: 208, w: 540 }, SNOW);

  const time = svg.querySelector('.time')!;
  const minuteHand = svg.querySelector<SVGGElement>('.minute-hand')!;
  const awake = svg.querySelector('.pane[data-lit="1"] .glow')!;
  const flakes = [...svg.querySelectorAll('.flakes circle')];

  // One paused timeline holds the whole five minutes. The scrollbar and the red hand both move it.
  const night = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 5 } });
  night
    .fromTo(minuteHand, { rotation: START, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0' }, 0)
    .fromTo(svg.querySelector('.hour-hand'), { rotation: 357.5, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0' }, 0)
    .fromTo(svg.querySelector('.stars'), { rotation: 0, svgOrigin: `${moon.x} ${moon.y}` }, { rotation: 14, svgOrigin: `${moon.x} ${moon.y}` }, 0)
    .to(awake, { opacity: 0, duration: 0.05 }, 4.6);
  scene.cleanup(() => night.kill());

  const falling = flakes.map((flake, i) =>
    gsap.fromTo(flake, { y: 0, x: 0 }, { y: H + 700, x: (i % 5) * 16 - 32, duration: 10 + (i % 7) * 1.3, delay: (i * 0.37) % 9, repeat: -1, ease: 'none', paused: true }),
  );
  scene.cleanup(() => falling.forEach((fall) => fall.kill()));
  const hourMarks = [...svg.querySelectorAll('.hour')];
  let strokes: gsap.core.Timeline | null = null;
  let minutes = 0;
  let snowing = false;
  function letItSnow(): void {
    const now = minutes >= 5 && scene.active && scene.moving;
    if (now === snowing) return;
    snowing = now;
    svg.querySelector('.flakes')!.setAttribute('visibility', now ? 'visible' : 'hidden');
    falling.forEach((fall) => (now ? fall.play() : fall.pause()));
  }
  scene.onActive(() => letItSnow());

  const trigger = scene.scrub((p) => {
    minutes = clamp(p / TWELVE) * 5;
    night.time(minutes);
    const whole = Math.round(minutes);
    const text = whole === 5 ? '12:00' : `11:${55 + whole}`;
    if (time.textContent !== text) time.textContent = text;
    const line = whole === 5 ? captions.midnightStruck : captions.midnight;
    if (says.textContent !== line) says.textContent = line;
    if (whole < 5) stopStriking();
    letItSnow();
  });
  const goTo = (to: number, immediate: boolean): void => scrollTo(trigger.start + (to / 5) * TWELVE * (trigger.end - trigger.start), immediate);

  const angleAt = (x: number, y: number): number => {
    const degrees = (Math.atan2(x - moon.x, moon.y - y) * 180) / Math.PI;
    return degrees > 90 ? degrees - 360 : degrees; // -270 to 90, with twelve at 0
  };
  minuteHand.classList.add('hold');
  let grip = 0;
  scene.drag(minuteHand, {
    start: ({ x, y }) => void (grip = START - 360 + minutes * 6 - angleAt(x, y)),
    move: ({ x, y }) => goTo(clamp((angleAt(x, y) + grip + 30) / 6, 0, 5), true),
  });
  scene.control(minuteHand, 'Move the red hand on by one minute', () => goTo(minutes > 4.9 ? 0 : Math.min(5, Math.round(minutes) + 1), false));

  // Windows: somebody wakes for a moment
  for (const pane of svg.querySelectorAll<SVGGElement>('.pane')) {
    pane.classList.add('live');
    const glow = pane.querySelector('.glow')!;
    if (glow === awake) continue;
    scene.on(pane, 'pointerenter', () => gsap.to(glow, { opacity: 1, duration: 0.08, overwrite: true }));
    scene.on(pane, 'pointerleave', () => gsap.to(glow, { opacity: 0, duration: 0.25, delay: 1.4, overwrite: true }));
  }

  // Twelve strokes
  function stopStriking(): void {
    if (!strokes) return;
    strokes.kill();
    strokes = null;
    hourMarks.forEach((mark) => mark.setAttribute('fill', INK));
  }
  scene.cleanup(stopStriking);
  function strikeTwelve(): void {
    if (Math.round(minutes) < 5) return goTo(5, false);
    stopStriking();
    strokes = gsap.timeline();
    hourMarks.forEach((mark, i) => {
      strokes!.call(() => {
        strike(196, 1.2);
        mark.setAttribute('fill', RED);
      }, [], i * 1.15);
      if (scene.moving) strokes!.fromTo(mark, { scale: 1.5, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'elastic.out(1.1, .5)' }, i * 1.15);
    });
    strokes.call(stopStriking, [], 12 * 1.15 + 1.5);
  }
  const moonNode = svg.querySelector<SVGGElement>('.moon')!;
  scene.on(moonNode, 'dblclick', strikeTwelve);
  scene.control(moonNode, 'Strike twelve', strikeTwelve);
}
