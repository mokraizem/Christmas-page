import { animate, createDrawable, morphTo, stagger, utils } from 'animejs';
import { captions } from '../content';
import { INK, LAMP, RED, SNOW, SPRUCE, circle, group, line, n, path, poly, rect, star, words, type XY } from '../art/draw';
import type { Point, Scene } from '../core/scene';
import { noise } from '../core/sound';

type Cutter = 'star' | 'tree' | 'house' | 'moon' | 'bell';

const outline = (points: XY[]): string => `M${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' L')}Z`;
const SHAPES: Record<Cutter, string> = {
  star: outline(star(0, 0, 62, 32)),
  tree: 'M0,-66 L30,-24 L16,-24 L44,14 L22,14 L52,50 L12,50 L12,66 L-12,66 L-12,50 L-52,50 L-22,14 L-44,14 L-16,-24 L-30,-24Z',
  house: 'M0,-64 L54,-16 L44,-16 L44,56 L-44,56 L-44,-16 L-54,-16Z',
  moon: 'M18,-60 A62,62 0 1 0 50,38 A50,50 0 1 1 18,-60Z',
  bell: 'M0,-64 C34,-60 38,-20 42,18 L56,36 L56,46 L-56,46 L-56,36 L-42,18 C-38,-20 -34,-60 0,-64Z M-14,48 A14,14 0 0 0 14,48Z',
};
const ICED: Record<Cutter, string> = {
  star: line(outline(star(0, 0, 48, 25)), SNOW, 6) + circle(0, 0, 7, RED),
  tree: line('M-22,-26 q22,14 44,0 M-32,12 q32,18 64,0 M-40,48 q40,-16 80,0', SNOW, 6) + circle(0, -46, 6, RED) + circle(-10, -6, 5, RED) + circle(12, 30, 5, RED),
  house: line('M-46,-18 L0,-56 L46,-18 M-14,52 V20 H14 V52', SNOW, 6) + rect(-30, -8, 16, 16, LAMP, 2) + rect(14, -8, 16, 16, LAMP, 2),
  moon: line('M6,-46 A48,48 0 0 0 -34,20', SNOW, 6) + circle(-14, 36, 5, SNOW) + circle(6, 46, 5, SNOW),
  bell: line('M-36,18 q12,14 24,0 t24,0 t24,0 M-48,38 H48', SNOW, 6),
};
const ORDER: Cutter[] = ['star', 'moon', 'tree', 'bell', 'house'];
const RAW = ['#f6e3bc', '#ddbf88'];
const BAKED = ['#c9803a', '#9a5a22'];
const ICINGS = [SNOW, RED, '#4fa37a'];

const DOUGH = 'M120,320 C90,190 220,110 370,122 C520,96 690,120 730,220 C770,320 700,410 580,420 C420,450 160,450 120,320Z';
const SQUASHED = 'M96,300 C96,170 240,130 380,108 C540,110 720,100 748,236 C752,330 730,430 560,440 C400,436 130,460 96,300Z';

interface Biscuit {
  node: SVGGElement;
  icing: SVGGElement;
  bites: number;
  spot: number;
  ready: boolean;
}

let serial = 0;

export function mount(scene: Scene): void {
  const { tall } = scene;
  const dough = scene.pick({ x: 0, y: 0, s: 1 }, { x: -44, y: 168, s: 0.82 });
  const tray = scene.pick({ x: 856, y: 82, w: 520, h: 716, cols: 3, rows: 4 }, { x: 20, y: 548, w: 560, h: 392, cols: 4, rows: 3 });
  const size = scene.pick(0.94, 0.7);
  const spots: Point[] = Array.from({ length: 12 }, (_, i) => ({
    x: tray.x + 56 + ((tray.w - 112) * ((i % tray.cols) + 0.5)) / tray.cols,
    y: tray.y + 46 + ((tray.h - 92) * (Math.floor(i / tray.cols) + 0.5)) / tray.rows,
  }));

  const tray3 = scene.pick([0.2, 0.5, 0.8], [0.2, 0.5, 0.8]);
  const board = scene.svg(
    `${rect(-3000, -2000, 8000, 5000, LAMP)}${[-600, -300, 0, 300, 600, 900, 1200].map((y) => rect(-3000, y, 8000, 5, '#d99a2b')).join('')}
    <g transform="translate(${dough.x},${dough.y}) scale(${dough.s})">
      ${path('M60,330 C20,170 180,60 380,80 C560,40 760,70 800,210 C860,340 760,470 600,480 C430,530 110,500 60,330Z', '#fbf3df', 'opacity=".55"')}
      ${path(DOUGH, RAW[1], 'transform="translate(6,9)" class="dough"')}
      ${path(DOUGH, RAW[0], 'class="dough live"')}
      <path class="flat" d="${SQUASHED}" fill="none"/><path class="plump" d="${DOUGH}" fill="none"/>
      <g class="holes"></g><g class="cutter"></g>
    </g>
    <g class="pin-rest live tap" transform="${scene.pick('translate(330,592) rotate(-9)', 'translate(420,512) rotate(-4) scale(.5)')}"><g class="roller">
      ${rect(-250, -36, 500, 72, '#8f2019', 10, 'transform="translate(6,12)"')}${rect(-250, -36, 500, 72, RED, 10)}
      ${rect(-250, -24, 500, 12, '#c8402f', 0, 'class="shine"')}${rect(-330, -15, 80, 30, INK, 15)}${rect(250, -15, 80, 30, INK, 15)}
    </g></g>
    <g class="tray">${rect(tray.x + 12, tray.y + 14, tray.w, tray.h, '#c98a1f', 30)}${rect(tray.x, tray.y, tray.w, tray.h, SPRUCE, 30)}
    ${rect(tray.x + 16, tray.y + 16, tray.w - 32, tray.h - 32, '#2e5542', 18)}${rect(tray.x + 28, tray.y + 30, tray.w - 44, tray.h - 46, '#274a39', 14, 'class="live tin"')}
    <g class="steam">${tray3.map(() => line('', SNOW, 15, 'opacity="0"')).join('')}</g><g class="biscuits"></g><g class="crumbs"></g>
    <g class="bag"><g transform="rotate(38)">${poly([[0, 0], [20, -34], [-20, -34]], '#8fa39c')}${path('M-22,-32 L22,-32 L64,-190 C30,-214 -40,-210 -64,-186Z', '#cbd8d4')}
      ${path('M-22,-32 L4,-32 L18,-204 C-20,-208 -44,-202 -64,-186Z', SNOW)}${rect(-66, -206, 132, 20, RED, 8, 'class="live tap band"')}</g></g></g>
    ${tall ? words('7:00', 30, 168, 170, INK) : words('7:00', 64, 812, 220, INK)}`,
  );
  scene.say(captions.baking, { x: 470, y: 706, w: 290 }, { x: 330, y: 66, w: 240 }, INK);
  const find = <T extends SVGElement = SVGGElement>(name: string): T => board.querySelector<T>(name)!;

  // The dough and the cutter
  const top = find<SVGPathElement>('.dough.live');
  const holes = find('.holes');
  const cutter = find('.cutter');
  const inDough = (at: Point): Point => ({ x: (at.x - dough.x) / dough.s, y: (at.y - dough.y) / dough.s });
  let turn = 0;
  let cuts = 0;
  const shapeNow = (): Cutter => ORDER[turn % ORDER.length]!;
  function drawCutter(): void {
    const d = SHAPES[shapeNow()].split(' M')[0]!;
    cutter.innerHTML = path(d, 'none', 'stroke="#7f1a14" stroke-width="17" stroke-linejoin="round" transform="translate(3,5)"') + path(d, 'none', `stroke="${RED}" stroke-width="9" stroke-linejoin="round"`);
  }
  const put = (node: SVGElement, at: Point, more = ''): void => node.setAttribute('transform', `translate(${n(at.x)},${n(at.y)}) ${more}`);
  drawCutter();
  const cutterRest = { x: 570, y: 250 };
  put(cutter, cutterRest);
  // Hot from the oven: the tray slides in, and steams. The cutter rocks until it is picked up.
  const trayNode = find('.tray');
  const steam = [...find('.steam').children];
  let idle = true;
  let here = false;
  let rolled = false;
  scene.arrive((p) => {
    trayNode.setAttribute('transform', `translate(${(scene.pick(720, 640) * (1 - p) ** 2).toFixed(1)},0)`);
    here = p >= 0.9;
  });
  scene.frame((time) => {
    if (here && !rolled) {
      rolled = true;
      if (scene.moving) roll();
    }
    if (!scene.moving) return void steam.forEach((wisp) => wisp.setAttribute('opacity', '0'));
    steam.forEach((wisp, i) => {
      const age = (time * 0.26 + i * 0.37) % 1;
      const x = tray.x + tray.w * tray3[i]!;
      const y = tray.y + tray.h * 0.62 - age * tray.h * 0.62;
      const lean = Math.sin(time * 1.4 + i * 2) * 26;
      wisp.setAttribute('d', `M${n(x)},${n(y)} c${n(lean)},-34 ${n(-lean)},-62 0,-96 s${n(-lean)},-62 0,-96`);
      wisp.setAttribute('opacity', (Math.sin(age * Math.PI) * 0.42).toFixed(3));
    });
    if (idle) put(cutter, { x: cutterRest.x, y: cutterRest.y + Math.sin(time * 2.2) * 7 }, `rotate(${n(Math.sin(time * 1.6) * 9)})`);
  });
  top.style.cursor = 'none';
  scene.on(top, 'pointerleave', () => {
    idle = true;
  });
  scene.on(top, 'pointermove', (event) => {
    idle = false;
    put(cutter, inDough(scene.point(event)), 'scale(1.06)');
  });

  const biscuits: Biscuit[] = [];
  const shelf = find('.biscuits');
  function bake(kind: Cutter, spot: number, from: Point | null, iced: boolean): Biscuit {
    const id = `bite${serial++}`;
    const rest = spots[spot]!;
    const holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    put(holder, rest);
    const paintIt = (part: 0 | 1, more: string): string => {
      const colour = (from ? RAW : BAKED)[part]!;
      return path(SHAPES[kind], colour, `class="part${part}" stroke="${colour}" stroke-width="14" stroke-linejoin="round" ${more}`);
    };
    holder.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-90" y="-90" width="180" height="180">${rect(-90, -90, 180, 180, '#fff')}<g class="teeth"></g></mask>
      <clipPath id="${id}c">${path(SHAPES[kind], '#000')}</clipPath>
      <g class="move"><g class="live tap" transform="rotate(${((spot * 37) % 23) - 11}) scale(${size})"><g mask="url(#${id})">
      ${paintIt(1, 'transform="translate(4,6)"')}${paintIt(0, '')}<g class="icing" clip-path="url(#${id}c)">${iced ? ICED[kind] : ''}</g></g></g></g>`;
    shelf.append(holder);
    const node = holder as SVGGElement;
    const biscuit: Biscuit = { node, icing: node.querySelector<SVGGElement>('.icing')!, bites: 0, spot, ready: !from };
    biscuits.push(biscuit);
    scene.control(node.querySelector<SVGGElement>('.live')!, `${iced ? 'Iced' : 'Plain'} ${kind} biscuit. Take a bite`, () => bite(biscuit, { x: 40, y: -40 }));
    if (from) {
      const move = node.querySelector<SVGGElement>('.move')!;
      const dx = from.x - rest.x;
      const dy = from.y - rest.y;
      if (!scene.moving) paintBaked(biscuit, 0);
      else {
        // Out of the dough, over to the tray, then it browns.
        animate(move, {
          translateX: [{ from: dx, to: dx, duration: 160 }, { to: 0, duration: 520, ease: 'inOut(2)' }],
          translateY: [{ from: dy, to: dy - 26, duration: 160, ease: 'out(2)' }, { to: Math.min(dy, 0) * 0.3 - 60, duration: 260, ease: 'out(2)' }, { to: 0, duration: 260, ease: 'in(2)' }],
          scale: [{ from: 1.06, to: 1.2, duration: 160 }, { to: 1, duration: 520 }],
          onComplete: () => paintBaked(biscuit, 1300),
        });
      }
    }
    return biscuit;
  }
  function paintBaked(biscuit: Biscuit, duration: number): void {
    biscuit.ready = true;
    ([0, 1] as const).forEach((part) => {
      const shape = biscuit.node.querySelector<SVGPathElement>(`.part${part}`)!;
      if (duration) animate(shape, { fill: BAKED[part]!, stroke: BAKED[part]!, duration, ease: 'inOut(2)' });
      else shape.style.cssText = `fill:${BAKED[part]};stroke:${BAKED[part]}`;
    });
  }

  const freeSpot = (): number => spots.findIndex((_, i) => !biscuits.some(({ spot }) => spot === i));
  const taken: Point[] = [];
  function cut(at: Point): void {
    const spot = freeSpot();
    if (spot < 0) return void bump(find('.tin'));
    if (taken.some((hole) => Math.hypot(hole.x - at.x, hole.y - at.y) < 96)) return void bump(cutter.firstElementChild as SVGElement);
    const kind = shapeNow();
    const d = SHAPES[kind].split(' M')[0]!;
    taken.push(at);
    noise.cut();
    holes.insertAdjacentHTML('beforeend', group(path(d, '#c9a566', 'stroke="#c9a566" stroke-width="8" stroke-linejoin="round"') + path(d, '#f7c968', 'transform="translate(3,5)"'), `translate(${n(at.x)},${n(at.y)})`));
    bake(kind, spot, { x: at.x * dough.s + dough.x, y: at.y * dough.s + dough.y }, false);
    turn++;
    cuts++;
    drawCutter();
    if (cuts >= 7) window.setTimeout(() => !scene.signal.aborted && roll(), 900);
  }
  function bump(node: Element): void {
    if (scene.moving) animate(node, { translateX: [0, -5, 5, -3, 0], duration: 260, ease: 'linear' });
  }
  scene.on(top, 'click', (event) => {
    const at = inDough(scene.point(event));
    put(cutter, at, 'scale(1.06)');
    cut(at);
  });

  // The rolling pin: a nudge on hover, and a click rolls the dough out whole again.
  const roller = find('.roller');
  const shine = find('.shine');
  let rolling = false;
  function roll(): void {
    if (rolling) return;
    cuts = 0;
    taken.length = 0;
    if (!scene.moving) return void (holes.innerHTML = '');
    rolling = true;
    noise.roll();
    const reach = scene.pick(-330, -420);
    animate(roller, { translateY: [{ to: reach, duration: 520, ease: 'inOut(2)' }, { to: reach * 0.35, duration: 420, ease: 'inOut(2)' }, { to: 0, duration: 420, ease: 'inOut(2)' }], onComplete: () => (rolling = false) });
    animate(shine, { translateY: [0, 40, 0, 30, 0], duration: 1360, ease: 'linear' });
    if (holes.childElementCount) animate(holes.children, { opacity: 0, delay: 320, duration: 200, onComplete: () => (holes.innerHTML = '') });
    animate(board.querySelectorAll('.dough'), { d: [{ to: morphTo(find<SVGPathElement>('.flat')), duration: 620, delay: 260 }, { to: morphTo(find<SVGPathElement>('.plump')), duration: 700 }], ease: 'inOut(2)' });
  }
  const pin = find('.pin-rest');
  scene.on(pin, 'click', roll);
  scene.control(pin, 'Roll the dough out again', roll);
  scene.on(pin, 'pointerenter', () => {
    if (!rolling && scene.moving) {
      animate(roller, { translateY: [0, -16, 6, 0], duration: 620, ease: 'inOut(2)' });
      animate(shine, { translateY: [0, 22, -6, 0], duration: 620, ease: 'inOut(2)' });
    }
  });

  // Icing
  const bag = find('.bag');
  const bagScale = scene.pick(1, 0.62);
  const bagRest = scene.pick({ x: 1093, y: 570 }, { x: 440, y: 830 });
  const holdBag = (at: Point): void => put(bag, at, `scale(${bagScale})`);
  let icing = 0;
  holdBag(bagRest);
  const band = find('.band');
  const nextIcing = (): void => {
    icing = (icing + 1) % ICINGS.length;
    noise.click();
    band.setAttribute('fill', [RED, '#8f2019', '#2f7a55'][icing]!);
    const cloth = bag.querySelectorAll('path');
    cloth[0]!.setAttribute('fill', ['#cbd8d4', '#8f2019', '#2f7a55'][icing]!);
    cloth[1]!.setAttribute('fill', ICINGS[icing]!);
  };
  scene.on(band, 'click', nextIcing);
  scene.control(band, 'Change the colour of the icing', nextIcing);

  const biscuitAt = (at: Point): Biscuit | null => biscuits.find((b) => b.ready && Math.hypot(at.x - spots[b.spot]!.x, at.y - spots[b.spot]!.y) < 74 * size) ?? null;
  const local = (biscuit: Biscuit, at: Point): Point => {
    const spin = ((((biscuit.spot * 37) % 23) - 11) * -Math.PI) / 180;
    const x = (at.x - spots[biscuit.spot]!.x) / size;
    const y = (at.y - spots[biscuit.spot]!.y) / size;
    return { x: x * Math.cos(spin) - y * Math.sin(spin), y: x * Math.sin(spin) + y * Math.cos(spin) };
  };
  let on: Biscuit | null = null;
  let stroke: SVGPathElement | null = null;
  let d = '';
  let lastPoint: Point | null = null;
  function pipe(at: Point): void {
    const biscuit = biscuitAt(at);
    if (biscuit !== on) {
      on = biscuit;
      stroke = null;
    }
    if (!biscuit) return;
    const p = local(biscuit, at);
    if (!stroke) {
      biscuit.icing.insertAdjacentHTML('beforeend', line('', ICINGS[icing]!, 7));
      stroke = biscuit.icing.lastElementChild as SVGPathElement;
      d = `M${n(p.x)},${n(p.y)} l0,.1`;
    } else if (lastPoint && Math.hypot(p.x - lastPoint.x, p.y - lastPoint.y) < 2.5) return;
    else d += ` L${n(p.x)},${n(p.y)}`;
    lastPoint = p;
    stroke.setAttribute('d', d);
  }
  for (const area of [find('.tin'), shelf]) {
    area.classList.add(tall ? 'sideways' : 'hold');
    scene.drag(area, {
      start: () => void (stroke = on = null),
      move(at) {
        holdBag(at);
        pipe(at);
      },
    });
    scene.on(area, 'pointermove', (event) => event.pointerType === 'mouse' && holdBag(scene.point(event)));
    scene.on(area, 'pointerleave', (event) => !event.buttons && holdBag(bagRest));
  }

  // Bites
  const crumbs = find('.crumbs');
  function bite(biscuit: Biscuit, at: Point): void {
    if (!biscuit.ready) return;
    biscuit.bites++;
    noise.bite();
    const away = Math.max(1, Math.hypot(at.x, at.y));
    // The first bite comes from the edge nearest the pointer, later ones go further in.
    const reach = [58, 34, 0][biscuit.bites - 1] ?? 0;
    const cx = (at.x / away) * reach;
    const cy = (at.y / away) * reach;
    const teeth = biscuit.node.querySelector('.teeth')!;
    teeth.innerHTML += [-0.62, 0, 0.62].map((a) => circle(cx + (at.x / away) * 14 * Math.cos(a) - (at.y / away) * 34 * Math.sin(a), cy + (at.y / away) * 14 * Math.cos(a) + (at.x / away) * 34 * Math.sin(a), 25, '#000')).join('');
    const rest = spots[biscuit.spot]!;
    if (scene.moving) {
      const x = rest.x + cx * size;
      const y = rest.y + cy * size;
      crumbs.innerHTML = Array.from({ length: 9 }, () => circle(x, y, utils.random(2, 5, 1), BAKED[0]!)).join('');
      animate(crumbs.children, {
        translateX: () => utils.random(-46, 46),
        translateY: () => utils.random(-20, 62),
        scale: [{ to: 1, duration: 700 }, { to: 0, duration: 200 }],
        duration: 380, delay: stagger(8), ease: 'out(3)',
      });
    }
    if (biscuit.bites < 3) return;
    biscuits.splice(biscuits.indexOf(biscuit), 1);
    biscuit.node.remove();
  }
  scene.on(shelf, 'dblclick', (event) => {
    const at = scene.point(event);
    const biscuit = biscuitAt(at);
    if (biscuit) bite(biscuit, local(biscuit, at));
  });

  // A tray somebody has already started on
  const started: [Cutter, boolean][] = [['tree', true], ['star', true], ['house', true], ['moon', true], ['bell', true], ['tree', false], ['house', true], ['star', false]];
  started.forEach(([kind, iced], spot) => bake(kind, spot, null, iced));
  bite(biscuits[2]!, { x: 40, y: -36 });
  if (scene.moving) {
    // The icing goes on when the tray first comes into view.
    const lines = createDrawable(board.querySelectorAll('.icing path'));
    utils.set(lines, { draw: '0 0' });
    let shown = false;
    scene.onActive((active) => {
      if (!active || shown) return;
      shown = true;
      animate(lines, { draw: ['0 0', '0 1'], duration: 700, delay: stagger(110, { start: 250 }), ease: 'inOut(2)' });
    });
  }
  scene.key('Cut a biscuit from the dough', { x: dough.x + 120 * dough.s, y: dough.y + 115 * dough.s, w: 620 * dough.s, h: 310 * dough.s }, () => {
    const places: Point[] = [[220, 230], [360, 215], [500, 215], [640, 250], [290, 350], [430, 345], [570, 350]].map(([x, y]) => ({ x: x!, y: y! }));
    const place = places.find((p) => !taken.some((hole) => Math.hypot(hole.x - p.x, hole.y - p.y) < 96));
    if (place) {
      put(cutter, place);
      cut(place);
    } else roll();
  });
}
