import { animate, hover, motionValue } from 'motion';
import { captions } from '../content';
import { BRASS, INK, LAMP, RED, circle, n, path, poly, rect, words } from '../art/draw';
import type { Scene } from '../core/scene';
import { strike } from '../core/sound';

/** C major, C5 to C6. */
const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
const TUNE = [3, 3, 3, 3, 3, 3, 3, 5, 1, 2, 3];
const TUNE_TEXT = '3 3 3, 3 3 3, 3 5 1 2 3';

function bell(w: number, drop: number): string {
  const h = w * 1.3;
  const L = drop;
  const rim = `C${n(w * 0.32)},${n(L + h * 0.02)} ${n(w * 0.33)},${n(L + h * 0.5)} ${n(w * 0.4)},${n(L + h * 0.78)} L${n(w * 0.5)},${n(L + h * 0.92)} V${n(L + h)}`;
  return `<g class="tongue">${circle(0, L + h, w * 0.085, INK)}</g>
    ${poly([[-9, 0], [9, 0], [9, L], [-9, L]], RED)}${poly([[0, 0], [9, 0], [9, L], [0, L]], '#8f2019')}
    ${path(`M0,${n(L)} ${rim} H${n(-w * 0.5)} V${n(L + h * 0.92)} L${n(-w * 0.4)},${n(L + h * 0.78)} C${n(-w * 0.33)},${n(L + h * 0.5)} ${n(-w * 0.32)},${n(L + h * 0.02)} 0,${n(L)}Z`, BRASS)}
    ${path(`M0,${n(L)} ${rim} H${n(w * 0.12)} C${n(w * 0.2)},${n(L + h * 0.6)} ${n(w * 0.16)},${n(L + h * 0.2)} 0,${n(L)}Z`, '#a86c1b')}
    ${path(`M${n(-w * 0.2)},${n(L + h * 0.2)} C${n(-w * 0.25)},${n(L + h * 0.4)} ${n(-w * 0.26)},${n(L + h * 0.55)} ${n(-w * 0.31)},${n(L + h * 0.75)} L${n(-w * 0.24)},${n(L + h * 0.75)} C${n(-w * 0.2)},${n(L + h * 0.5)} ${n(-w * 0.18)},${n(L + h * 0.4)} ${n(-w * 0.13)},${n(L + h * 0.2)}Z`, '#f6ce7a')}
    ${rect(-w * 0.5, L + h * 0.9, w, h * 0.045, '#7f4e12')}${path('M-22,-4 L0,10 L22,-4 L22,20 L0,10 L-22,20Z', RED)}`;
}

export function mount(scene: Scene): void {
  const { W, tall } = scene;
  const sizes = [184, 170, 157, 145, 134, 124, 115, 107].map((w) => w * scene.pick(1, 0.7));
  // One beam on a wide screen, two on a tall one.
  const beams = tall ? [{ y: 226, from: 0, to: 4, x: 20, w: 560 }, { y: 518, from: 4, to: 8, x: 20, w: 560 }] : [{ y: 96, from: 0, to: 8, x: 60, w: 1320 }];
  const wall = rect(-3000, -2000, 8000, 5000, '#17302a');
  let art = '';
  let hung = '';
  for (const { y, from, to, x, w } of beams) {
    art += rect(x, y + 16, w, 40, '#0e1f1a', 8);
    for (const post of [x + 70, x + w - 70]) art += rect(post - 9, y - 2000, 18, 2008, '#5a3a20');
    art += `<g class="live tap beam">${rect(x, y, w, 44, '#8a5a33', 8)}${rect(x, y, w, 9, '#b57c49', 4)}</g>`;
    const some = sizes.slice(from, to);
    const gap = scene.pick(30, 26);
    let at = (W - some.reduce((sum, size) => sum + size, gap * (some.length - 1))) / 2;
    some.forEach((size, k) => {
      const drop = scene.pick(70 + (196 - size) * 0.15, 36);
      const middle = at + size / 2;
      hung += `<g transform="translate(${n(middle)},${y + 44})"><g class="live tap bell">${rect(-size / 2, 0, size, drop + size * 1.4, 'transparent')}<g class="hang">${bell(size, drop)}</g></g>
        ${words(String(from + k + 1), 0, scene.pick(422, from ? 194 : 232), scene.pick(58, 46), '#8fb3a6', 'middle', 'class="number"')}</g>`;
      at += size + gap;
    });
  }
  // Beam and bells are let down together while the section comes up.
  const svg = scene.svg(wall + `<g class="rig">${art}${hung}</g>` + (tall ? words('10:00', 300, 160, 190, LAMP, 'middle') : words('10:00', 1376, 812, 250, LAMP, 'end')));

  const says = scene.say(captions.bells, { x: 72, y: 640, w: 470 }, { x: 30, y: 780, w: 540 }, '#eef2f0');
  const tune = scene.html('p', 'tune', scene.pick({ x: 72, y: 722, w: 640 }, { x: 30, y: 866, w: 540 }));
  tune.setAttribute('aria-label', TUNE_TEXT);
  tune.innerHTML = [...TUNE_TEXT].map((c) => (/\d/.test(c) ? `<span aria-hidden="true">${c}</span>` : c)).join('');
  const steps = [...tune.querySelectorAll('span')];
  let step = 0;
  let played: { bell: number; at: number }[] = [];
  let replaying = false;
  const numbers = [...svg.querySelectorAll<SVGTextElement>('.number')];

  const bells = [...svg.querySelectorAll<SVGGElement>('.bell')].map((node, i) => {
    const hang = node.querySelector<SVGGElement>('.hang')!;
    const tongue = node.querySelector<SVGGElement>('.tongue')!;
    const angle = motionValue(0);
    let breeze = 0;
    scene.cleanup(
      angle.on('change', () => paint()),
    );
    const paint = (): void => {
      const v = angle.get() + breeze;
      hang.setAttribute('transform', `rotate(${v.toFixed(2)})`);
      tongue.setAttribute('transform', `rotate(${(-v * 0.7).toFixed(2)})`);
    };
    // They stir in the draught, too gently to ring.
    scene.frame((time) => {
      breeze = scene.moving ? Math.sin(time * (1.1 + i * 0.09) + i * 0.8) * 2.4 : 0;
      paint();
    });
    /** Heavier bells swing slower. */
    const push = (velocity: number): void => {
      if (scene.moving) animate(angle, 0, { type: 'spring', stiffness: 60 + i * 14, damping: 2.2 + i * 0.25, velocity });
    };
    return { node, push };
  });

  function ring(i: number, push = 90): void {
    strike(NOTES[i]!);
    bells[i]!.push(push * (i % 2 ? -1 : 1));
    numbers[i]!.setAttribute('fill', LAMP);
    window.setTimeout(() => numbers[i]!.setAttribute('fill', '#8fb3a6'), 420);
  }
  function play(i: number): void {
    stopShow();
    const now = performance.now();
    // A long pause starts a new tune.
    if (played.length && now - played[played.length - 1]!.at > 4000) played = [];
    played.push({ bell: i, at: now });
    ring(i);
    if (step === TUNE.length) step = 0;
    step = TUNE[step] === i + 1 ? step + 1 : TUNE[0] === i + 1 ? 1 : 0;
    steps.forEach((digit, k) => digit.classList.toggle('hit', k < step));
    if (step === TUNE.length) says.textContent = captions.bellsDone;
  }
  // The first time the bells come into view they play the opening once by themselves.
  const BEATS = [1, 1, 2, 1, 1, 2, 1, 1, 1.5, 0.5, 4];
  let showing: number[] = [];
  let shown = false;
  function stopShow(): void {
    if (!showing.length) return;
    showing.forEach((timer) => window.clearTimeout(timer));
    showing = [];
    steps.forEach((digit) => digit.classList.remove('hit'));
  }
  function show(): void {
    let beat = 0;
    TUNE.forEach((bellNumber, k) => {
      showing.push(window.setTimeout(() => {
        if (!scene.active) return stopShow();
        ring(bellNumber - 1);
        steps[k]!.classList.add('hit');
      }, 500 + beat * 330));
      beat += BEATS[k]!;
    });
    showing.push(window.setTimeout(stopShow, 500 + beat * 330));
  }
  scene.cleanup(stopShow);
  const rig = svg.querySelector('.rig')!;
  let down = false;
  scene.arrive((p) => {
    rig.setAttribute('transform', `translate(0,${(-560 * (1 - p) ** 2).toFixed(1)})`);
    down = p >= 0.97;
  });
  scene.frame(() => {
    if (!down || shown || !scene.moving) return;
    shown = true;
    show();
  });

  function replay(): void {
    if (replaying || !played.length) return;
    replaying = true;
    const start = played[0]!.at;
    const last = played[played.length - 1]!.at - start;
    for (const { bell: i, at } of played) window.setTimeout(() => !scene.signal.aborted && ring(i), at - start);
    window.setTimeout(() => (replaying = false), last + 300);
  }

  bells.forEach(({ node, push }, i) => {
    scene.on(node, 'pointerdown', (event) => event.button === 0 && play(i));
    scene.control(node, `Bell ${i + 1}`, () => play(i));
    scene.cleanup(hover(node, (_, event) => push(Math.max(-70, Math.min(70, -event.movementX * 4 || 12)))));
  });
  for (const beam of svg.querySelectorAll<SVGGElement>('.beam')) scene.on(beam, 'dblclick', replay);
  scene.control(svg.querySelector<SVGGElement>('.beam')!, 'Replay what you played', replay);
  scene.on(window, 'keydown', (event) => {
    const i = Number(event.key) - 1;
    if (scene.active && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && i >= 0 && i < 8) play(i);
  });
}
