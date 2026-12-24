import { captions } from '../content';
import { INK, LAMP, RED, SNOW, circle, clamp, dice, line, n, path, poly, rect, words } from '../art/draw';
import { house, type Pane } from '../art/house';
import { snowfall } from '../art/snowfall';
import type { Scene } from '../core/scene';
import { gsap, scrollTo } from '../core/scroll';
import { noise, strike } from '../core/sound';

const START = 330; // five to twelve, in degrees
/** Midnight is reached here, so there is time left to stand still in it. */
const TWELVE = 0.8;

/** A sleigh and two reindeer against the moon, flying to the right. */
function sleigh(): string {
  const deer = (x: number): string =>
    `<g transform="translate(${x},0)">${path('M-34,-14 Q-10,-26 14,-20 L30,-44 L40,-52 L58,-44 L56,-38 L42,-36 L30,-6 Q8,2 -26,0Z', INK)}
      ${line('M-26,-4 L-46,16 M-18,-2 L-30,22 M20,-6 L42,10 M26,-8 L50,-2 M38,-50 L30,-74 M34,-62 L22,-66 M42,-52 L46,-76 M44,-64 L56,-70 M-34,-14 L-42,-18', INK, 4.5)}</g>`;
  return `${path('M-196,-46 Q-190,-10 -160,-8 H-96 Q-76,-8 -72,-34 L-66,-34 Q-66,4 -100,4 H-164 Q-204,0 -206,-46Z', INK)}${line('M-206,18 H-92 Q-66,18 -62,2 M-172,4 V18 M-112,4 V18', INK, 5)}
    ${circle(-136, -40, 24, INK)}${circle(-128, -68, 12, INK)}${path('M-140,-74 L-116,-74 L-150,-96Z', INK)}${path('M-190,-24 Q-206,-78 -166,-74 Q-150,-50 -156,-14Z', INK)}
    ${line('M-112,-44 L-6,-26 L104,-30', INK, 2.5)}${deer(0)}${deer(112)}`;
}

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
      <g class="minute-hand live grab">${rect(-34 * k, -262 * k, 68 * k, 262 * k, 'transparent')}${pointer(250 * k, 9 * k, RED)}</g><g class="second-hand">${line(`M0,${46 * k} V${-276 * k}`, LAMP, 4 * k)}</g>${circle(0, 0, 17 * k, INK)}${circle(0, 0, 7 * k, LAMP)}</g>
    <g class="sleigh" transform="translate(-900,0)">${sleigh()}</g>
    ${street}
    ${path(`M-2000,${base - 12} Q300,${base - 44} 620,${base - 12} T1200,${base - 16} T3400,${base - 22} V${H + 2000} H-2000Z`, '#b9cac8')}${path(`M-2000,${base + 22} Q400,${base - 4} 860,${base + 24} T3400,${base + 16} V${H + 2000} H-2000Z`, '#93a9a7')}
    ${tall ? words('11:55', 300, 160, 200, SNOW, 'middle', 'class="time"') : words('11:55', 60, 330, 270, SNOW, 'start', 'class="time"')}`);
  const says = scene.say(captions.midnight, { x: 68, y: 392, w: 380 }, { x: 30, y: 208, w: 540 }, SNOW);

  const time = svg.querySelector('.time')!;
  const minuteHand = svg.querySelector<SVGGElement>('.minute-hand')!;
  const awake = svg.querySelector('.pane[data-lit="1"] .glow')!;
  const snow = snowfall(scene, scene.pick(190, 110), 0);

  // One paused timeline holds the whole five minutes. The scrollbar and the red hand both move it.
  const night = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 5 } });
  night
    .fromTo(minuteHand, { rotation: START, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0' }, 0)
    .fromTo(svg.querySelector('.hour-hand'), { rotation: 357.5, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0' }, 0)
    .fromTo(svg.querySelector('.stars'), { rotation: 0, svgOrigin: `${moon.x} ${moon.y}` }, { rotation: 14, svgOrigin: `${moon.x} ${moon.y}` }, 0)
    .to(awake, { opacity: 0, duration: 0.05 }, 4.6);
  scene.cleanup(() => night.kill());

  const hourMarks = [...svg.querySelectorAll('.hour')];
  let strokes: gsap.core.Timeline | null = null;
  let minutes = 0;
  const trigger = scene.scrub((p) => {
    minutes = clamp(p / TWELVE) * 5;
    night.time(minutes);
    const whole = Math.round(minutes);
    const text = whole === 5 ? '12:00' : `11:${55 + whole}`;
    if (time.textContent !== text) time.textContent = text;
    const line = whole === 5 ? captions.midnightStruck : captions.midnight;
    if (says.textContent !== line) says.textContent = line;
    if (whole < 5) stopStriking();
    snow.level(clamp((minutes - 4.8) / 0.2));
  });
  // The clock goes: a second hand with a small kick, and a tick for each second.
  const secondHand = svg.querySelector('.second-hand')!;
  const sleighNode = svg.querySelector('.sleigh')!;
  const winking = [...svg.querySelectorAll('.stars circle')].filter((_, i) => i % 4 === 0);
  let second = -1;
  const FLIGHT = 9;
  let since = -1;
  scene.frame((time) => {
    const now = Math.floor(time);
    const part = time - now;
    if (now !== second) {
      if (second >= 0 && !strokes) noise.tick(now % 2 === 0);
      second = now;
    }
    if (!scene.moving) return;
    if (since < 0) since = time - 2;
    const kick = part < 0.3 ? Math.sin(part * 42) * Math.exp(-part * 14) * 2.4 : 0;
    secondHand.setAttribute('transform', `rotate(${((now % 60) * 6 + kick).toFixed(2)})`);
    winking.forEach((dot, i) => dot.setAttribute('opacity', (0.6 + 0.4 * Math.sin(time * (1.4 + (i % 5) * 0.35) + i * 2)).toFixed(2)));
    const t = ((time - since) % 17) / FLIGHT;
    const x = -320 + t * (W + 700);
    const y = moon.y - moon.r * 0.05 - Math.sin(clamp(t) * Math.PI) * 130 + Math.sin(time * 2.6) * 7;
    sleighNode.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(-12 * Math.cos(clamp(t) * Math.PI)).toFixed(1)}) scale(${scene.pick(0.95, 0.66)})`);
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
