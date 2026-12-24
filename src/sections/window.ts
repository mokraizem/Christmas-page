import { animate, createTimeline, svg as animeSvg } from 'animejs';
import { captions } from '../content';
import { gsap } from '../core/scroll';
import type { Point, Scene } from '../core/scene';
import { noise, wakeSound } from '../core/sound';
import { state } from '../core/state';
import { house } from '../art/house';
import { INK, LAMP, RED, SNOW, SPRUCE, circle, clamp, dice, line, mitten, path, poly, rect } from '../art/draw';

const LAMPS = [180, 690, 1200];

function streetLamp(x: number, base: number, index: number): string {
  const s = 1.25;
  const top = base - 150;
  let o = rect(x - 5 * s, top, 10 * s, 150, INK) + rect(x - 14 * s, base - 16 * s, 28 * s, 16 * s, INK, 3);
  o += poly([[x - 20 * s, top - 46 * s], [x + 20 * s, top - 46 * s], [x + 13 * s, top], [x - 13 * s, top]], '#3b4a48');
  o += poly([[x - 20 * s, top - 46 * s], [x + 20 * s, top - 46 * s], [x + 13 * s, top], [x - 13 * s, top]], LAMP, `class="lamp" data-lamp="${index}" opacity="0"`);
  o += line(`M${x - 20 * s},${top - 46 * s} L${x - 13 * s},${top} H${x + 13 * s} L${x + 20 * s},${top - 46 * s} M${x},${top - 46 * s} V${top}`, INK, 4 * s);
  o += poly([[x - 27 * s, top - 46 * s], [x, top - 68 * s], [x + 27 * s, top - 46 * s]], INK);
  return o + path(`M${x - 27 * s},${top - 47 * s} Q${x},${top - 86 * s} ${x + 27 * s},${top - 47 * s} Z`, SNOW);
}

/** Somebody is bringing their tree home. It drives to the right, with its wheels on y = 0. */
function truck(): string {
  let s = path('M-150,-62 L-96,-84 L30,-92 L-40,-74 L40,-70 L-60,-58Z', '#23463a') + path('M-120,-62 L-40,-78 L30,-66 L-50,-56Z', '#2f5a45');
  s += rect(-120, -56, 130, 40, RED, 4) + rect(-120, -30, 130, 14, '#8f2019', 4);
  s += path('M4,-16 V-78 Q4,-86 12,-86 H46 L66,-52 H88 Q96,-52 96,-44 V-16Z', RED) + path('M18,-76 H42 L56,-50 H18Z', '#f6dfa6') + rect(4, -30, 92, 14, '#8f2019');
  s += rect(88, -46, 10, 12, LAMP, 3) + poly([[98, -44], [230, -66], [230, -8], [98, -36]], LAMP, 'opacity=".22"');
  for (const x of [-84, 62]) s += circle(x, -14, 17, INK) + circle(x, -14, 7, '#cbd8d4');
  return s;
}

/** The street at dusk, in 1440 x 900 units but drawn from -500 to 1940. */
function street(): string {
  const r = dice(4);
  let s = rect(-2000, -1500, 5440, 4000, '#7f2a22');
  for (const [y, fill, swing] of [[250, '#9c382a', 26], [360, '#bc5134', 34], [455, '#d9774a', 28]] as const) {
    let d = `M-2160,${y}`;
    for (let i = 0; i < 20; i++) d += ` q144,${i % 2 ? -swing : swing} 288,0`;
    s += path(`${d} V1600 H-2160Z`, fill);
  }
  for (let x = -520; x < 1960; ) {
    const w = r(80, 130);
    const h = r(60, 130);
    s += poly([[x, 640], [x, 640 - h], [x + w / 2, 640 - h - w * 0.42], [x + w, 640 - h], [x + w, 640]], '#5b2a2c');
    s += poly([[x - 6, 642 - h], [x + w / 2, 635 - h - w * 0.42], [x + w + 6, 642 - h], [x + w * 0.82, 637 - h], [x + w / 2, 640 - h - w * 0.27], [x + w * 0.18, 637 - h]], '#c9b4b0');
    if (r() < 0.6) s += rect(x + w * 0.42, 658 - h, 14, 18, LAMP);
    x += w - 4;
  }
  const row: [number, number, number, number, string][] = [
    [-520, 230, 180, 120, '#3a4b4a'], [-275, 220, 220, 120, '#a8472c'],
    [-40, 240, 190, 120, '#2f5a45'], [215, 200, 235, 110, '#8c2b22'], [440, 250, 170, 130, '#3a4b4a'],
    [715, 210, 220, 120, '#a8472c'], [950, 260, 180, 130, '#23463a'], [1235, 230, 230, 120, '#7a2620'],
    [1480, 240, 190, 130, '#2f5a45'], [1735, 230, 215, 120, '#3a4b4a'],
  ];
  row.forEach(([x, w, h, roof, wall], i) => {
    s += house({ x, base: 760, w, h, roof, wall, panes: [[0.16, 0.2, i % 2], [0.62, 0.2, 1], [0.16, 0.58, 1], [0.62, 0.58, (i + 1) % 2]] });
    s += rect(x + w * 0.42, 760 - h * 0.36, w * 0.15, h * 0.36, INK);
  });
  s += path('M-2000,752 Q-900,730 -300,752 T576,752 T1440,744 T2600,748 V2400 H-2000Z', SNOW);
  s += path('M-2000,812 Q-800,778 0,806 T893,812 T1700,800 T2600,806 V2400 H-2000Z', '#cbd8d4');
  s += `<g class="truck" transform="translate(-900,794)">${truck()}</g>`;
  LAMPS.forEach((x, i) => (s += streetLamp(x, 800, i)));
  const X = 560;
  s += circle(X, 790, 38, SNOW) + circle(X + 6, 790, 38, '#cbd8d4', 'opacity=".6"') + circle(X - 4, 788, 35, SNOW) + circle(X, 734, 26, SNOW);
  s += poly([[X, 732], [X + 30, 738], [X, 741]], '#d9562b') + circle(X - 8, 727, 3, INK) + circle(X + 8, 727, 3, INK);
  s += rect(X - 28, 706, 56, 6, INK) + rect(X - 17, 676, 34, 32, INK) + rect(X - 26, 752, 52, 10, RED, 5) + rect(X + 8, 756, 12, 30, RED, 3);
  return s;
}

/** Frost grows as ferns, three levels deep. */
function fern(ink: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, r: ReturnType<typeof dice>, depth = 0): void {
  const x2 = x + length * Math.cos(angle);
  const y2 = y + length * Math.sin(angle);
  ink.lineWidth = 3.2 - depth * 1.1;
  ink.beginPath();
  ink.moveTo(x, y);
  ink.quadraticCurveTo((x + x2) / 2 + length * 0.08 * Math.sin(angle), (y + y2) / 2 - length * 0.08 * Math.cos(angle), x2, y2);
  ink.stroke();
  if (depth === 2) return;
  const count = depth === 0 ? 7 : 5;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    for (const side of [1, -1]) {
      if (depth && i % 2 === 0 && side === 1) continue;
      fern(ink, x + (x2 - x) * t, y + (y2 - y) * t, angle + side * (0.72 + r(-0.06, 0.06)), length * (0.46 * (1 - t) + 0.09), r, depth + 1);
    }
  }
}

export async function mount(scene: Scene): Promise<void> {
  const { tall, W, H } = scene;
  const edge = scene.pick(34, 20);
  const bar = scene.pick(486, 520);
  const sill = scene.pick(804, 850);
  const look = scene.pick({ s: 1, x: 0, y: 0 }, { s: 0.8, x: -250, y: 236 });
  const view = scene.svg(
    `<defs><clipPath id="glass">${rect(edge, edge, W - 2 * edge, sill - edge + 6, '#000')}</clipPath></defs>
     <g clip-path="url(#glass)">${`<g transform="translate(${look.x},${look.y}) scale(${look.s})"><g class="street">${street()}</g></g>`}</g>`,
  );

  // Snow falls between the street and the glass; the frost is on the glass.
  const snow = scene.html('canvas', '');
  const frost = scene.html('canvas', 'grab');
  const pane = { x: edge, y: edge, w: W - 2 * edge, h: sill - edge };
  const density = Math.min(2, (scene.stage.clientWidth / W) * Math.min(devicePixelRatio, 1.5));
  for (const canvas of [snow, frost]) {
    canvas.width = pane.w * density;
    canvas.height = pane.h * density;
    scene.place(canvas, pane);
  }
  frost.classList.add('sideways');

  const wood = { mid: SPRUCE, light: '#2e5542', dark: '#132820' };
  const far = 3000;
  const front = scene.svg(
    // Wall and frame around the glass
    rect(-far, -far, far * 2 + W, far + edge, wood.mid) + rect(-far, edge, far + edge, H + far, wood.mid) + rect(W - edge, edge, far, H + far, wood.mid) +
      rect(edge, edge, W - 2 * edge, 8, wood.dark) + rect(edge, edge, 8, sill - edge, wood.dark) +
      rect(edge, bar, W - 2 * edge, 30, wood.mid) + rect(edge, bar, W - 2 * edge, 6, wood.light) + rect(edge, bar + 30, W - 2 * edge, 7, wood.dark) +
      path(sillSnow(1), SNOW, 'class="sill-snow"') + '<g class="clumps"></g>' +
      rect(-far, sill, far * 2 + W, far, wood.light) + rect(-far, sill, far * 2 + W, 7, '#4a7a62') + rect(-far, sill + scene.pick(80, 200), far * 2 + W, far, wood.mid) +
      rect(0, sill - 40, W, scene.pick(120, 160), 'transparent', 0, 'class="live sill"') +
      `<g class="mitten">${mitten()}</g>`,
  );
  scene.say(captions.window, { x: 72, y: 828, w: 900 }, { x: 30, y: 862, w: 540 }, SNOW);

  function sillSnow(depth: number): string {
    const up = (x: number, y: number): string => `${W * x},${sill - y * depth}`;
    return `M${edge},${sill} C${up(0.1, 34)} ${up(0.22, 20)} ${up(0.34, 28)} S${up(0.6, 44)} ${up(0.74, 24)} S${up(0.93, 38)} ${W - edge},${sill - 12 * depth} V${sill + 6} H${edge}Z`;
  }

  // Frost
  const ink = frost.getContext('2d')!;
  const whole = document.createElement('canvas');
  whole.width = frost.width;
  whole.height = frost.height;
  const pristine = whole.getContext('2d')!;
  for (const context of [ink, pristine]) {
    context.setTransform(density, 0, 0, density, -pane.x * density, -pane.y * density);
    context.lineCap = context.lineJoin = 'round';
  }
  await document.fonts.load('600 100px "Grenze Gotisch"');
  if (scene.signal.aborted) return;
  {
    pristine.fillStyle = 'rgb(211 223 221 / .84)';
    pristine.fillRect(0, 0, W, H);
    pristine.strokeStyle = 'rgb(246 250 249 / .95)';
    const r = dice(7);
    const size = scene.pick(1, 0.6);
    for (let i = 0; i < scene.pick(14, 9); i++) {
      const side = i % 4;
      const turn = r(-0.5, 0.5);
      const length = r(150, 260) * size;
      if (side === 0) fern(pristine, r(0, W), bar - 6, -Math.PI / 2 + turn, length, r);
      else if (side === 1) fern(pristine, r(0, W), sill, -Math.PI / 2 + turn, length, r);
      else if (side === 2) fern(pristine, edge, r(80, sill - 100), turn, length, r);
      else fern(pristine, W - edge, r(80, sill - 100), Math.PI + turn, length, r);
    }
    fern(pristine, edge, edge, 0.7, 220 * size, r);
    fern(pristine, W - edge, edge, 2.4, 220 * size, r);
    // Without the title yet: on arrival the mitten writes it.
    if (scene.moving) drawWhole();
    // The title was written in the frost with a finger.
    pristine.globalCompositeOperation = 'destination-out';
    pristine.textAlign = 'center';
    const title: [string, number, number, number][] = tall ? [['Christmas', 300, 262, 142], ['Eve', 300, 430, 190]] : [['Christmas Eve', 720, 360, 248]];
    for (const [text, x, y, px] of title) {
      pristine.font = `600 ${px}px "Grenze Gotisch"`;
      pristine.fillText(text, x, y);
    }
  }
  if (!scene.moving) drawWhole();
  function drawWhole(from = 0, top = 0, w = whole.width, h = whole.height): void {
    if (w <= 0) return;
    ink.save();
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(from, top, w, h);
    ink.drawImage(whole, from, top, w, h, from, top, w, h);
    ink.restore();
  }

  const reach = scene.pick(86, 74);
  function wipe(from: Point, to: Point): void {
    ink.save();
    ink.globalCompositeOperation = 'destination-out';
    ink.lineWidth = reach;
    ink.beginPath();
    ink.moveTo(from.x, from.y);
    ink.lineTo(to.x, to.y);
    ink.stroke();
    ink.restore();
  }
  function breathe(at: Point, size: number): void {
    ink.save();
    ink.beginPath();
    ink.arc(at.x, at.y, size, 0, Math.PI * 2);
    ink.clip();
    ink.globalAlpha = 0.1;
    ink.drawImage(whole, pane.x, pane.y, pane.w, pane.h);
    ink.restore();
  }

  // The mitten stands in for the pointer.
  const glove = front.querySelector<SVGGElement>('.mitten')!;
  const rest = scene.pick({ x: 905, y: 742 }, { x: 500, y: 800 });
  const gloveScale = scene.pick(1.05, 0.8);
  const glovePut = (at: Point, turn = -28): void =>
    glove.setAttribute('transform', `translate(${at.x},${at.y}) rotate(${turn}) scale(${gloveScale})`);
  glovePut(rest);

  // On arrival the mitten clears one patch, which also shows what to do.
  const route = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  route.setAttribute(
    'd',
    scene.pick(
      'M150,640 C260,560 380,570 470,600 C560,630 640,560 730,590 C830,624 800,700 690,690 C560,680 420,700 300,712 C210,720 190,760 320,752 C470,750 700,740 880,748',
      'M90,640 C200,590 380,600 450,650 C480,700 200,690 150,740 C130,790 330,770 470,780',
    ),
  );
  const total = route.getTotalLength();
  let done = 0;
  const show = { title: 0, t: 0 };
  const rows = tall ? [{ y: 100, h: 200 }, { y: 300, h: 200 }] : [{ y: edge, h: bar - edge - 4 }];
  const written = rows.map(() => 0);
  /** Uncovers the title from left to right, one line after the other. */
  const writeTo = (t: number): void => {
    rows.forEach((line, i) => {
      const share = clamp(t * rows.length - i);
      const to = Math.round(share * frost.width);
      if (to === written[i]) return;
      drawWhole(written[i], Math.round((line.y - pane.y) * density), to - written[i]!, Math.round(line.h * density));
      written[i] = to;
      if (share < 1) glovePut({ x: pane.x + share * pane.w + 20, y: line.y + line.h * (0.62 + 0.22 * Math.sin(share * 40)) });
    });
  };
  const wipeTo = (t: number): void => {
    const from = route.getPointAtLength(done * total);
    const to = route.getPointAtLength(t * total);
    wipe(from, to);
    done = t;
    glovePut({ x: to.x + 24, y: to.y + 6 });
  };
  let intro: gsap.core.Timeline | null = null;
  const skipIntro = (): void => {
    if (!intro?.isActive()) return;
    intro.kill();
    writeTo(1);
  };
  if (scene.moving) {
    glovePut({ x: edge, y: rows[0]!.y + rows[0]!.h / 2 });
    intro = gsap
      .timeline({ delay: 0.4, onComplete: () => glovePut(rest) })
      .to(show, { title: 1, duration: 2, ease: 'sine.inOut', onUpdate: () => writeTo(show.title) })
      .to(show, { t: 1, duration: 2.2, ease: 'sine.inOut', onUpdate: () => wipeTo(show.t) }, '+=0.15');
    scene.cleanup(() => intro?.kill());
  } else {
    for (let t = 0.01; t <= 1; t += 0.01) wipeTo(t);
    glovePut(rest);
  }

  // Lamps
  const lamps = [...view.querySelectorAll<SVGElement>('.lamp')];
  const lit = [true, true, false];
  const paintLamp = (i: number): void => void lamps[i]!.setAttribute('opacity', lit[i] ? '1' : '0');
  lamps.forEach((_, i) => paintLamp(i));
  // Scrolling on walks up to the glass: the street comes closer.
  let zoom = 1;
  const streetNode = view.querySelector('.street')!;
  scene.scrub((p) => {
    zoom = scene.moving ? 1 + p * 0.3 : 1;
    streetNode.setAttribute('transform', `translate(720,760) scale(${zoom.toFixed(4)}) translate(-720,-760)`);
  });
  const lampAt = (i: number): Point => ({ x: (720 + (LAMPS[i]! - 720) * zoom) * look.s + look.x, y: (760 - 140 * zoom) * look.s + look.y });
  function flipLamp(i: number): void {
    lit[i] = !lit[i];
    noise.click();
    if (lit[i] && scene.moving) {
      // An old bulb catches on the second try.
      createTimeline().add(lamps[i]!, { opacity: [{ to: 0.7, duration: 60 }, { to: 0.1, duration: 90 }, { to: 1, duration: 180 }], ease: 'linear' });
    } else paintLamp(i);
  }

  let last: Point | null = null;
  let held = 0;
  let holding = false;
  scene.drag(frost, {
    start(at) {
      last = at;
      holding = true;
      held = 0;
    },
    move(at) {
      skipIntro();
      if (held > 0.45) return void (last = at);
      wipe(last ?? at, at);
      noise.wipe();
      last = at;
      holding = false;
      glovePut(at);
    },
    end(at, moved) {
      holding = false;
      if (moved || held > 0.45) return;
      skipIntro();
      const i = LAMPS.findIndex((_, k) => Math.hypot(at.x - lampAt(k).x, at.y - lampAt(k).y) < 60);
      if (i >= 0) flipLamp(i);
      else {
        wipe(at, { x: at.x + 0.1, y: at.y });
        noise.wipe();
      }
    },
  });
  scene.on(frost, 'pointermove', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons || intro?.isActive()) return;
    const at = scene.point(event);
    glovePut(at, -28);
    frost.style.cursor = 'none';
  });
  scene.on(frost, 'pointerleave', () => !intro?.isActive() && glovePut(rest));

  // The sill
  const drift = front.querySelector<SVGPathElement>('.sill-snow')!;
  const clumps = front.querySelector<SVGGElement>('.clumps')!;
  const bare = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  bare.setAttribute('d', sillSnow(0.12));
  let cleared = false;
  function knock(): void {
    cleared = !cleared;
    if (cleared) noise.snow();
    const shape = cleared ? sillSnow(0.12) : sillSnow(1);
    if (!scene.moving) return void drift.setAttribute('d', shape);
    bare.setAttribute('d', shape);
    animate(drift, { d: animeSvg.morphTo(bare), duration: cleared ? 260 : 1600, ease: cleared ? 'out(3)' : 'inOut(2)' });
    if (!cleared) return;
    const r = dice(Date.now());
    clumps.innerHTML = Array.from({ length: 22 }, (_, i) => circle(edge + ((W - 2 * edge) * (i + r())) / 22, sill - r(6, 26), r(5, 15), i % 3 ? SNOW : '#cbd8d4')).join('');
    animate(clumps.children, {
      translateX: () => r(-40, 40),
      translateY: [{ to: () => r(-46, -14), duration: 170, ease: 'out(2)' }, { to: 340, duration: 620, ease: 'in(2)' }],
      delay: () => r(0, 90),
      onComplete: () => (clumps.innerHTML = ''),
    });
  }
  scene.on(front.querySelector('.sill')!, 'dblclick', knock);

  // Falling snow and slow breath, one loop
  const flakes = Array.from({ length: scene.pick(170, 100) }, () => ({ x: Math.random() * W, y: Math.random() * sill, r: 2 + Math.random() * 4.2 }));
  const sky = snow.getContext('2d')!;
  sky.setTransform(density, 0, 0, density, -pane.x * density, -pane.y * density);
  function drawSnow(): void {
    sky.clearRect(0, 0, W, H);
    sky.fillStyle = SNOW;
    sky.beginPath();
    for (const f of flakes) {
      sky.moveTo(f.x + f.r, f.y);
      sky.arc(f.x, f.y, f.r, 0, 7);
    }
    sky.fill();
  }
  drawSnow();
  const truckNode = view.querySelector('.truck')!;
  const since = gsap.ticker.time - 1.5;
  scene.frame((time, delta) => {
    if (holding && last) {
      held += delta;
      if (held > 0.45) breathe(last, clamp((held - 0.45) * 90, 20, 170));
    }
    if (!state.motion) return;
    for (const f of flakes) {
      f.y += (24 + f.r * 20) * delta;
      f.x += (Math.sin(time * 0.6 + f.r * 9) * 24 + 8) * delta;
      if (f.x > W) f.x = edge;
      if (f.y > sill) f.y = edge - 6;
    }
    drawSnow();
    // The truck comes past every quarter of a minute.
    const along = ((time - since) % 15) / 9;
    truckNode.setAttribute('transform', `translate(${(-420 + along * 2300).toFixed(1)},${(794 + Math.sin(time * 17) * 1.1).toFixed(1)})`);
  });

  // The music needs a click before it may start, so the click is asked for here.
  if (!tall) {
    const play = scene.html('button', 'capsule lamp inline');
    play.type = 'button';
    play.dataset.sound = '';
    play.textContent = 'Play the music';
    play.style.cssText = 'right:5%;top:91.7%';
    scene.on(play, 'click', wakeSound);
    const showPlay = (): void => void (play.hidden = state.heard || !state.sound);
    scene.cleanup(state.onChange(showPlay));
    showPlay();
  }

  LAMPS.forEach((_, i) => {
    const at = lampAt(i);
    if (at.x > 0 && at.x < W) scene.key(`Street lamp ${i + 1}`, { x: at.x - 40, y: at.y - 60, w: 80, h: 120 }, () => flipLamp(i));
  });
  scene.key('Wipe all the frost off the lower window', { x: edge, y: bar + 40, w: W - 2 * edge, h: sill - bar - 50 }, () => {
    skipIntro();
    noise.wipe();
    ink.clearRect(edge, bar, W, sill - bar);
  });
  scene.key('Knock the snow off the sill', { x: edge, y: sill - 40, w: W - 2 * edge, h: 60 }, knock);
}
