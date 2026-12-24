import type { CardArt } from '../content';
import { house } from './house';
import { INK, LAMP, RED, SNOW, SPRUCE, circle, dice, group, line, mix, path, poly, rect, star, words } from './draw';

/** The picture on the front of a card, w by h. */
export function picture(kind: CardArt, w: number, h: number): string {
  let s = '';
  if (kind === 'tree') {
    s = rect(0, 0, w, h, RED);
    for (let i = 0; i < 4; i++) {
      const y = h * (0.16 + 0.16 * i);
      const half = (w * (0.18 + 0.16 * i)) / 1.3;
      s += poly([[w / 2, y], [w / 2 + half, y + h * 0.22], [w / 2 - half, y + h * 0.22]], mix('#3f7f5c', SPRUCE, i / 3.2));
    }
    s += rect(w / 2 - 6, h * 0.86, 12, h * 0.08, LAMP) + poly(star(w / 2, h * 0.15, 13, 6), LAMP);
  }
  if (kind === 'robin') {
    s = rect(0, 0, w, h, '#a9c4bc') + path(`M0,${h * 0.8} Q${w * 0.4},${h * 0.68} ${w},${h * 0.82} V${h} H0Z`, SNOW);
    s += group(
      path('M-70,10 C-66,-48 -20,-74 26,-58 C62,-46 66,-6 48,24 C26,56 -44,60 -70,10Z', '#6a4a35') + path('M10,-60 C58,-58 70,-14 48,24 C32,48 0,46 -4,18 C-6,-10 -12,-40 10,-60Z', '#d9562b') +
        poly([[-62, 0], [-120, 26], [-58, 30]], '#4a3124') + path('M-40,-14 C-10,-28 14,-8 2,18 C-18,34 -46,18 -40,-14Z', '#4a3124') +
        poly([[52, -40], [78, -32], [54, -24]], INK) + circle(34, -40, 5, INK) + line('M-8,50 V76 M14,48 V76', INK, 4),
      `translate(${w * 0.48},${h * 0.56}) scale(${w / 230})`,
    );
  }
  if (kind === 'night') {
    s = rect(0, 0, w, h, '#152a2a') + circle(w * 0.74, h * 0.28, h * 0.13, SNOW);
    const panes: [number, number, number][] = [[0.2, 0.3, 1], [0.6, 0.3, 0], [0.2, 0.66, 0], [0.6, 0.66, 1]];
    s += house({ x: w * 0.14, base: h * 0.84, w: w * 0.34, h: h * 0.28, roof: h * 0.18, wall: '#8c2b22', panes });
    s += house({ x: w * 0.54, base: h * 0.84, w: w * 0.3, h: h * 0.2, roof: h * 0.16, wall: '#2f5a45', panes }) + rect(0, h * 0.83, w, h * 0.2, SNOW);
    const r = dice(3);
    for (let i = 0; i < 22; i++) s += circle(r(0, w), r(0, h * 0.8), 2.2, SNOW);
  }
  if (kind === 'noel') {
    s = rect(0, 0, w, h, SPRUCE) + words('No', w / 2, h * 0.47, Math.min(h * 0.5, w * 0.84), LAMP, 'middle') + words('el', w / 2, h * 0.87, Math.min(h * 0.5, w * 0.84), LAMP, 'middle');
  }
  if (kind === 'candle') {
    const flame = (a: number, b: number, c: number, d: number, e: number): string =>
      `M${w * 0.5},${h * a} C${w * b},${h * c} ${w * d},${h * e} ${w * 0.5},${h * e} C${w * (1 - d)},${h * e} ${w * (1 - b)},${h * c} ${w * 0.5},${h * a}Z`;
    s = rect(0, 0, w, h, LAMP) + rect(w * 0.38, h * 0.42, w * 0.24, h * 0.5, SNOW) + rect(w * 0.52, h * 0.42, w * 0.1, h * 0.5, '#cbd8d4');
    s += path(flame(0.12, 0.66, 0.26, 0.6, 0.38), RED) + path(flame(0.22, 0.57, 0.3, 0.55, 0.37), LAMP) + rect(w * 0.22, h * 0.88, w * 0.56, h * 0.06, INK, 4);
  }
  return s;
}
