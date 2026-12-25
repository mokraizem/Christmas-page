import { animate as draw, morphTo } from 'animejs';
import { animate } from 'motion';
import { captions, contact, gift as note } from '../content';
import { INK, LAMP, RED, RUST, SNOW, circle, clamp, path, poly, rect, star, words } from '../art/draw';
import { room, sunbeam } from '../art/room';
import type { Point, Scene } from '../core/scene';
import { scrollTo } from '../core/scroll';
import { chime, noise } from '../core/sound';
import { state, type Hung } from '../core/state';
import { Tree } from '../three/tree';
import { turning } from '../three/turn';
import { View } from '../three/view';
import { firstOrnaments, HOME } from './tree';

const GW = 330;
const GH = 230;
const SHEET = 'M0,40 L38,2 L74,18 L112,-10 L142,20 L190,12 L178,46 L200,72 L148,78 L112,98 L74,82 L28,88 Z';
const BALL = 'M62,34 L82,18 L104,14 L126,20 L142,34 L148,54 L142,74 L126,86 L104,92 L82,86 L66,74 L58,54 Z';

export function mount(scene: Scene): void {
  const { H, tall } = scene;
  const floor = scene.pick(760, 810);
  const foot = scene.pick({ x: 560, y: 846 }, { x: 236, y: 850 });
  const box = scene.pick({ x: 800, y: 626, s: 1 }, { x: 296, y: 742, s: 0.8 });

  const back = scene.svg(
    `${room(true, floor, H)}<g class="beam">${sunbeam()}</g>
     ${tall ? words('7:00', 300, 160, 200, '#93b1a6', 'middle') : words('7:00', 1392, 420, 470, '#93b1a6', 'end')}
     <ellipse cx="${foot.x}" cy="${foot.y - 8}" rx="${scene.pick(330, 215)}" ry="${scene.pick(32, 22)}" fill="#7f9a91"/>`,
  );
  const view = new View(scene, scene.pick({ x: 110, y: -20, w: 900, h: 940 }, { x: -70, y: 230, w: 612, h: 700 }), foot);
  const look = { ...HOME, height: scene.pick(8, 5.2), light: '#4e9470', dark: '#173a29', sun: 2.7, out: '#f8dda0' };
  const tree = new Tree(look, view.wake);
  tree.rotation.y = 0.2;
  view.world.add(tree, Tree.lights(look));
  const scale = look.height / HOME.height;

  // The same ornaments, where they were left. Read again each time the section comes into view.
  const dress = (): void => {
    tree.hangings.clear();
    const hung = state.hung ?? firstOrnaments(tree).map((item) => ({ ...item, at: item.at.map((v) => v / scale) as Hung['at'] }));
    hung.forEach((item) => tree.hang({ ...item, at: item.at.map((v) => v * scale) as Hung['at'] }));
  };
  scene.onActive((active) => active && dress());
  if (!scene.active) dress();
  scene.drag(view.canvas, turning(scene, tree, view.wake, { idle: (time) => Math.cos(time * 0.45) * 0.12 }));

  // The sun comes round as the page scrolls.
  const beam = back.querySelector('.beam')!;
  let sun = 0;
  scene.scrub((p) => {
    sun = clamp(p) * 240 - 160 + scene.pick(0, -330);
    beam.setAttribute('transform', `translate(${sun.toFixed(1)},0)`);
  });

  const mid = GW * 0.43 + 23;
  const tagAt = scene.pick({ x: GW + 10, y: 34 }, { x: 118, y: 64 });
  const tag = 'M0,0 L26,-16 H150 A12,12 0 0 1 162,-4 V44 A12,12 0 0 1 150,56 H26 L0,40Z';
  const label = scene.pick({ x: mid - 108, y: 104, w: 216, h: 56, size: 26 }, { x: mid - 146, y: 158, w: 292, h: 62, size: 35 });

  // Dust turning in the sunlight
  const motes = Array.from({ length: 34 }, () => ({ along: Math.random(), across: Math.random(), r: 1.8 + Math.random() * 2.6, speed: 0.012 + Math.random() * 0.03 }));
  const dust = scene.svg(motes.map(({ r }) => circle(0, 0, r, '#fff')).join(''));
  const specks = [...dust.children];

  const front = scene.svg(`<g transform="translate(${box.x},${box.y}) scale(${box.s})"><g class="gift">
    ${rect(14, 18, GW, GH, '#8ea49c', 4, 'opacity=".7"')}
    <g class="papers">${path('M20,10 L52,-46 L98,-12 L140,-58 L182,-14 L226,-52 L270,-10 L304,-40 L318,10Z', SNOW, 'class="tissue" opacity="0"')}</g>
    ${rect(0, 0, GW, GH, RED, 4)}${rect(GW * 0.64, 0, GW * 0.36, GH, '#8f2019', 4)}
    ${Array.from({ length: 15 }, (_, i) => poly(star(34 + Math.floor(i / 3) * 66, 52 + (i % 3) * 66 + (Math.floor(i / 3) % 2 ? 16 : 0), 11, 4.6), RUST)).join('')}
    <g class="lid live tap">${rect(-14, -46, GW + 28, 60, RED, 6)}${rect(GW * 0.64, -46, GW * 0.36 + 14, 60, '#8f2019', 6)}${rect(-14, 10, GW + 28, 6, '#7a1812')}</g>
    <g class="ribbon">${rect(mid - 23, -46, 46, GH + 46, SNOW)}${rect(mid + 7, -46, 16, GH + 46, '#cbd8d4')}
      <g class="tag"><path d="M${mid},-30 L${tagAt.x + 16},${tagAt.y + 18}" stroke="${SNOW}" stroke-width="4" fill="none"/><g transform="translate(${tagAt.x},${tagAt.y}) rotate(4) scale(1.3)">${path(tag, '#8ea49c', 'transform="translate(4,6)"')}${path(tag, '#fff')}<circle cx="16" cy="20" r="6" fill="#8ea49c"/>
        <text x="32" y="27" font-size="20" fill="${INK}" class="to"></text></g></g>
      <g class="bow">${path(`M${mid},-46 C${mid - 70},-130 ${mid - 150},-110 ${mid - 120},-66 C${mid - 100},-40 ${mid - 40},-44 ${mid},-46Z`, SNOW)}${path(`M${mid},-50 C${mid - 50},-96 ${mid - 104},-92 ${mid - 92},-70 C${mid - 80},-56 ${mid - 40},-52 ${mid},-50Z`, '#b9cac8')}
        ${path(`M${mid},-46 C${mid + 50},-140 ${mid + 130},-128 ${mid + 112},-80 C${mid + 96},-48 ${mid + 40},-46 ${mid},-46Z`, SNOW)}${path(`M${mid},-50 C${mid + 40},-104 ${mid + 92},-106 ${mid + 84},-82 C${mid + 72},-60 ${mid + 36},-52 ${mid},-50Z`, '#b9cac8')}</g>
      <g class="tail live grab" fill="none"><path stroke="#000" stroke-opacity="0" stroke-width="84" stroke-linecap="round"/><path stroke="#fff" stroke-width="30"/></g>
      ${rect(mid - 20, -68, 40, 34, '#e1e9e6', 8)}</g>
    <g class="label live tap">${rect(label.x + 4, label.y + 6, label.w, label.h, '#5f120d', label.h / 2)}${rect(label.x, label.y, label.w, label.h, LAMP, label.h / 2, 'class="plate"')}<text x="${label.x + label.w / 2}" y="${label.y + label.h / 2 + label.size * 0.35}" font-size="${label.size}" text-anchor="middle" fill="${INK}">${captions.openGift}</text></g>
    <g class="wrap live tap" visibility="hidden"><g transform="translate(${scene.pick(214, 120)},${GH - 66})"><g class="hop">${path(SHEET, RUST, 'class="sheet"')}${path('M74,18 L112,-10 L142,20 L112,46Z', '#8f2019', 'class="crease"')}</g></g><path class="ball" d="${BALL}" fill="none"/></g>
  </g></g>`);
  const find = <T extends SVGElement = SVGGElement>(name: string): T => front.querySelector<T>(name)!;
  const to = find<SVGTextElement>('.to');
  to.textContent = note.tag;
  to.style.fontFamily = 'var(--text)';
  find('.label text').style.fontFamily = 'var(--text)';
  const says = scene.say(captions.morning, { x: 890, y: 444, w: 520 }, { x: 30, y: 208, w: 540 }, INK);

  const paper = scene.html('div', 'note', scene.pick({ x: 800, y: 300, w: 510 }, { x: 40, y: 470, w: 520 }));
  // It stands on the open box and grows upwards, however long the message is.
  paper.style.top = 'auto';
  paper.style.bottom = `${(1 - scene.pick(608, 712) / H) * 100}%`;
  const links = [
    ['Email', contact.email, `mailto:${contact.email}`],
    ['Call', contact.phone, `tel:${contact.phone.replaceAll(' ', '')}`],
    ['GitHub', contact.github, `https://${contact.github}`],
  ];
  // The addresses in full where there is room, and three buttons on a phone.
  paper.innerHTML = `<div><h3></h3><p></p><nav aria-label="Contact">${links
    .map(([name, address, href]) => `<a href="${href}" aria-label="${name}: ${address}"${href!.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}>${tall ? name : address}</a>`)
    .join('')}</nav></div>`;
  paper.querySelector('h3')!.textContent = note.title;
  paper.querySelector('p')!.textContent = note.message;

  // The ribbon
  const tail = find('.tail');
  const bow = find('.bow');
  const ribbon = find('.ribbon');
  const lid = find('.lid');
  const labelNode = find('.label');
  const home: Point = { x: mid + scene.pick(232, 150), y: -86 };
  const local = (at: Point): Point => ({ x: (at.x - box.x) / box.s, y: (at.y - box.y) / box.s });
  const slackLength = Math.hypot(home.x - mid, home.y + 40);
  function drawTail(end: Point): void {
    const dx = end.x - mid;
    const dy = end.y + 40;
    const slack = Math.max(0, 1 - Math.hypot(dx, dy) / 460) * 60;
    const d = `M${mid},-46 C${mid + dx * 0.33},${-40 + dy * 0.33 + slack} ${mid + dx * 0.66},${-40 + dy * 0.66 + slack} ${end.x},${end.y}`;
    for (const strip of tail.children) strip.setAttribute('d', d);
    const pulled = clamp((Math.hypot(end.x - mid, end.y + 40) - slackLength) / 150);
    bow.setAttribute('transform', `translate(${mid},-46) scale(${1 - pulled * 0.85},${1 - pulled * 0.5}) translate(${-mid},46)`);
  }
  drawTail(home);
  let step: 'tied' | 'loose' | 'open' = 'tied';
  let end = home;
  let pulling = false;
  // Nobody has opened it yet, and it knows: every few seconds the present hops, and its ribbon waves.
  const present = find('.gift');
  scene.frame((time) => {
    if (!scene.moving) return;
    specks.forEach((speck, i) => {
      const mote = motes[i]!;
      const y = 1 - ((mote.along + time * mote.speed) % 1);
      const x = 330 + y * 250 + mote.across * 340 + sun + Math.sin(time * 0.7 + i) * 18;
      speck.setAttribute('transform', `translate(${x.toFixed(1)},${(y * H).toFixed(1)})`);
      speck.setAttribute('opacity', (0.25 + 0.75 * Math.abs(Math.sin(time * 0.9 + i * 1.9))).toFixed(2));
    });
    const beat = time % 3.4;
    const hop = step === 'tied' && !pulling && beat < 0.8 ? 1 - beat / 0.8 : 0;
    present.setAttribute('transform', `translate(0,${(-Math.abs(Math.sin(beat * 7.85)) * 26 * hop).toFixed(1)}) rotate(${(Math.sin(beat * 15.7) * 3 * hop).toFixed(2)} ${GW / 2} ${GH})`);
    if (step === 'tied' && !pulling) drawTail({ x: home.x + Math.sin(time * 1.6) * 10, y: home.y + Math.sin(time * 2.3) * 9 });
  });
  function untie(andOpen = false): void {
    if (step !== 'tied') return;
    step = 'loose';
    noise.ribbon();
    const fall = { duration: scene.moving ? 0.55 : 0, ease: 'easeIn' as const };
    tail.classList.remove('live');
    animate(0, 1, {
      ...fall,
      onUpdate: (t) => {
        ribbon.setAttribute('transform', `translate(${60 * t},${(H + 300) * t * t}) rotate(${18 * t} ${mid} 0)`);
      },
      onComplete: () => {
        ribbon.setAttribute('visibility', 'hidden');
        if (andOpen) open();
        else lidRock(5);
      },
    });
  }
  tail.classList.add('hold');
  let grip = home;
  scene.drag(tail, {
    start(at) {
      pulling = true;
      const p = local(at);
      grip = { x: end.x - p.x, y: end.y - p.y };
    },
    move(at) {
      if (step !== 'tied') return;
      const p = local(at);
      end = { x: p.x + grip.x, y: p.y + grip.y };
      drawTail(end);
      if (Math.hypot(end.x - mid, end.y + 40) > slackLength + 150) untie();
    },
    end() {
      if (step !== 'tied') return void (pulling = false);
      // Not far enough: it springs back.
      const from = end;
      animate(0, 1, {
        type: 'spring', stiffness: 220, damping: 14, duration: scene.moving ? undefined : 0,
        onUpdate: (t) => {
          end = { x: from.x + (home.x - from.x) * t, y: from.y + (home.y - from.y) * t };
          if (step === 'tied') drawTail(end);
        },
        onComplete: () => void (pulling = false),
      });
    },
  });
  scene.control(tail, 'Pull the ribbon', () => untie());

  // The lid
  function lidRock(push: number): void {
    noise.drop();
    if (!scene.moving) return;
    animate(0, 0, { type: 'spring', stiffness: 300, damping: 9, velocity: push * 22, onUpdate: (v) => step !== 'open' && lid.setAttribute('transform', `rotate(${v} ${GW / 2} 14)`) });
  }
  function open(): void {
    if (step === 'tied') return lidRock(3); // Still tied. It only rattles.
    if (step === 'open') return;
    step = 'open';
    noise.paper();
    chime([523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98], 0.09, 0.9);
    says.textContent = captions.morningOpen;
    // The letter covers the usual place on a phone.
    if (tall) scene.place(says, { x: 30, y: 14, w: 540 });
    labelNode.remove();
    const land = scene.pick({ x: GW - 6, y: GH - 54, turn: 352 }, { x: 30, y: GH + 30, turn: 356 });
    const put = (t: number): void => {
      const up = Math.sin(t * Math.PI) * -230;
      lid.setAttribute('transform', `translate(${land.x * t},${land.y * t + up}) rotate(${land.turn * t} ${GW / 2} -16)`);
    };
    const tissue = find('.tissue');
    const wrap = find('.wrap');
    wrap.setAttribute('visibility', 'visible');
    tissue.setAttribute('opacity', '1');
    paper.style.visibility = 'visible';
    if (!scene.moving) return put(1);
    animate(0, 1, { duration: 0.95, ease: [0.3, 0, 0.6, 1], onUpdate: put });
    draw(tissue, { translateY: [46, 0], duration: 500, ease: 'outBack(2.2)' });
    animate(paper, { y: [scene.pick(330, 300), 0], scale: [0.5, 1], rotate: [9, -2] }, { type: 'spring', stiffness: 90, damping: 13, delay: 0.16 });
  }
  scene.on(lid, 'click', open);
  scene.control(lid, 'Lift the lid', () => (step === 'tied' ? untie() : open()));

  // The label does it all in one click: ribbon, then lid.
  const openAll = (): void => (step === 'tied' ? untie(true) : open());
  scene.on(labelNode, 'click', openAll);
  scene.control(labelNode, captions.openGift, openAll);
  const plate = labelNode.querySelector('.plate')!;
  scene.on(labelNode, 'pointerenter', () => plate.setAttribute('fill', '#ffcf6b'));
  scene.on(labelNode, 'pointerleave', () => plate.setAttribute('fill', LAMP));

  // The paper
  const wrap = find('.wrap');
  const hop = find('.hop');
  const sheet = find<SVGPathElement>('.sheet');
  let crumpled = false;
  function crumple(): void {
    noise.crumple();
    if (crumpled) {
      if (scene.moving) draw(hop, { translateX: '+=26', rotate: '+=70', translateY: [0, -34, 0], duration: 520, ease: 'inOut(2)' });
      return;
    }
    crumpled = true;
    if (!scene.moving) {
      sheet.setAttribute('d', BALL);
      return;
    }
    draw(sheet, { d: morphTo(find<SVGPathElement>('.ball')), duration: 460, ease: 'outBack(2)' });
    draw(find('.crease'), { scale: 0.72, translateX: 30, translateY: 22, duration: 460, ease: 'out(3)' });
    draw(hop, { translateY: [0, -46, 0, -14, 0], duration: 760, ease: 'inOut(2)' });
  }
  scene.twice(wrap, crumple);
  scene.control(wrap, 'Crumple the paper', () => step === 'open' && crumple());

  const again = scene.html('button', 'capsule inline');
  again.type = 'button';
  again.textContent = scene.pick('Start the evening again', 'Start again');
  again.style.cssText = tall ? 'left:5%;top:80%' : 'left:4.5%;top:87.5%';
  scene.on(again, 'click', () => scrollTo(0));
}
