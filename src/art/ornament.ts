import type { OrnamentKind } from '../core/state';
import { INK, LAMP, SNOW, circle, line, mix, n, path, poly, rect, star } from './draw';

/** An ornament of radius r, centred on 0,0. The three/ folder has the same shapes in 3D. */
export function ornament(kind: OrnamentKind, r: number, colour: string, hook = true): string {
  const dark = mix(colour, INK, 0.38);
  let s = hook ? line(`M0,${n(-r * 1.1)} V${n(-r * 1.75)}`, LAMP, Math.max(1.5, r * 0.07)) : '';
  const p = (x: number, y: number): string => `${n(x * r)},${n(y * r)}`;
  if (kind === 'ball') {
    const c = Math.cos(-0.85);
    const q = Math.sin(-0.85);
    s += circle(0, 0, r, colour);
    s += path(`M${p(c, q)} A${n(r)},${n(r)} 0 0 1 ${p(-c, -q)} A${n(r * 1.35)},${n(r * 1.35)} 0 0 0 ${p(c, q)}Z`, dark);
    s += circle(-r * 0.42, -r * 0.45, r * 0.16, mix(colour, SNOW, 0.75));
  }
  if (kind === 'band') {
    s += circle(0, 0, r, colour) + path(`M${p(-1, 0)} A${n(r)},${n(r)} 0 0 0 ${p(1, 0)}Z`, dark);
    s += path(
      `M${p(-0.97, -0.25)} L${p(-0.66, 0.2)} L${p(-0.33, -0.25)} L${p(0, 0.2)} L${p(0.33, -0.25)} L${p(0.66, 0.2)} L${p(0.97, -0.25)}`,
      'none',
      `stroke="${colour === SNOW ? '#b3261e' : SNOW}" stroke-width="${n(r * 0.17)}" stroke-linejoin="round"`,
    );
  }
  if (kind === 'drop') {
    s += path(`M${p(0, -1.1)} C${p(1.2, -0.5)} ${p(0.7, 0.6)} ${p(0, 1.7)} C${p(-0.7, 0.6)} ${p(-1.2, -0.5)} ${p(0, -1.1)}Z`, colour);
    s += path(`M${p(0, -1.1)} C${p(1.2, -0.5)} ${p(0.7, 0.6)} ${p(0, 1.7)}Z`, dark);
  }
  if (kind === 'star') {
    const points = star(0, 0, r * 1.25, r * 0.55);
    s += poly(points, colour);
    for (let i = 0; i < 10; i += 2) s += poly([[0, 0], points[i]!, points[(i + 1) % 10]!], dark);
  }
  if (kind === 'bird') {
    s += path(
      `M${p(-1.3, -0.1)} L${p(-0.85, -0.42)} C${p(-0.5, -1.1)} ${p(0.3, -0.9)} ${p(0.45, -0.25)} L${p(1.6, -0.7)} L${p(1.35, 0.05)} C${p(0.9, 0.9)} ${p(-0.6, 1)} ${p(-0.85, -0.05)}Z`,
      colour,
    );
    s += path(`M${p(-0.2, 0)} C${p(0.1, -0.5)} ${p(0.8, -0.3)} ${p(1.1, -0.2)} C${p(0.8, 0.5)} ${p(0.1, 0.5)} ${p(-0.2, 0)}Z`, dark);
    s += circle(-r * 0.5, -r * 0.42, r * 0.09, SNOW);
  }
  if (kind === 'drum') {
    s += rect(-r * 0.95, -r * 0.75, r * 1.9, r * 1.5, colour, r * 0.12);
    s += line(`M${p(-0.9, -0.5)} L${p(-0.45, 0.5)} L${p(0, -0.5)} L${p(0.45, 0.5)} L${p(0.9, -0.5)}`, SNOW, r * 0.12);
    s += rect(-r * 1.05, -r * 0.95, r * 2.1, r * 0.3, LAMP, r * 0.08) + rect(-r * 1.05, r * 0.65, r * 2.1, r * 0.3, LAMP, r * 0.08);
  }
  if (kind !== 'star' && kind !== 'bird') s += rect(-r * 0.17, -r * 1.22, r * 0.34, r * 0.26, LAMP, r * 0.05);
  return s;
}
