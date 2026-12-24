import { INK, LAMP, SNOW, line, mix, poly, rect, type XY } from './draw';

export type Pane = [x: number, y: number, lit: number];

export interface House {
  x: number;
  base: number;
  w: number;
  h: number;
  roof: number;
  wall: string;
  snow?: string;
  off?: string;
  panes: Pane[];
}

/** A house with a snowy roof. Each window is a group with the class `pane`, so scenes can light it. */
export function house({ x, base, w, h, roof, wall, snow = SNOW, off, panes }: House): string {
  const dark = off ?? mix(wall, INK, 0.4);
  let s = rect(x + w * 0.68, base - h - roof * 0.85, w * 0.12, roof * 0.7, mix(wall, INK, 0.3));
  s += rect(x + w * 0.665, base - h - roof * 0.9, w * 0.15, roof * 0.12, snow, 4);
  s += rect(x, base - h, w, h, wall);
  s += poly([[x - w * 0.08, base - h], [x + w / 2, base - h - roof], [x + w * 1.08, base - h]], mix(wall, INK, 0.45));
  const edge: XY[] = [[x - w * 0.1, base - h + 2], [x + w / 2, base - h - roof - 6], [x + w * 1.1, base - h + 2]];
  for (let i = 6; i >= 0; i--) {
    const t = i / 6;
    const e = Math.abs(t - 0.5) * 2;
    edge.push([x + w * 0.04 + w * 0.92 * t, base - h - (1 - e) * roof * 0.8 + (i % 2 ? roof * 0.07 : 0)]);
  }
  s += poly(edge, snow);
  for (const [a, b, lit] of panes) {
    const px = x + w * a;
    const py = base - h + h * b - h * 0.02;
    s += `<g class="pane" data-lit="${lit}">`;
    s += rect(px, py, w * 0.2, h * 0.2, dark);
    s += rect(px, py, w * 0.2, h * 0.2, LAMP, 0, `class="glow" opacity="${lit}"`);
    s += line(`M${x + w * (a + 0.1)},${py} v${h * 0.2}`, wall, 2) + '</g>';
    s += rect(px - 3, base - h + h * b + h * 0.18, w * 0.2 + 6, 5, snow, 2);
  }
  return s;
}
