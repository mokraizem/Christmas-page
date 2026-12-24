/** Small helpers that write cut-paper shapes as SVG text. */

export const SPRUCE = '#1f3b2d';
export const RED = '#b3261e';
export const LAMP = '#f2b441';
export const SNOW = '#eef2f0';
export const INK = '#17211b';
export const BRASS = '#d9962b';
export const RUST = '#d9562b';

export type XY = [x: number, y: number];

export const n = (value: number): string => String(Math.round(value * 10) / 10);

export const poly = (points: XY[], fill: string, more = ''): string =>
  `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${fill}" ${more}/>`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, more = ''): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}" fill="${fill}" ${more}/>`;
export const circle = (x: number, y: number, r: number, fill: string, more = ''): string =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
export const path = (d: string, fill = 'none', more = ''): string => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d: string, stroke: string, width: number, more = ''): string =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const group = (inside: string, transform = '', more = ''): string =>
  `<g${transform ? ` transform="${transform}"` : ''} ${more}>${inside}</g>`;
export const words = (text: string, x: number, y: number, size: number, fill: string, anchor = 'start', more = ''): string =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" fill="${fill}" text-anchor="${anchor}" ${more}>${text}</text>`;

export function mix(a: string, b: string, amount: number): string {
  const part = (colour: string, i: number): number => parseInt(colour.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
}

export function star(x: number, y: number, outer: number, inner: number, points = 5): XY[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 ? inner : outer;
    return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
  });
}

/** The same scene every visit: a repeatable stand-in for Math.random. */
export function dice(seed: number): (from?: number, to?: number) => number {
  let s = seed;
  return (from = 0, to = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from);
  };
}

export const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));

export const mitten = (colour = RED): string => {
  const d = 'M-34,70 C-44,20 -46,-20 -34,-52 C-24,-78 18,-80 30,-54 C36,-40 38,-24 38,-8 C48,-22 66,-24 70,-10 C74,6 54,30 40,44 L36,70 Z';
  return (
    path(d, mix(colour, INK, 0.45), 'transform="translate(7,8)"') +
    path(d, colour) +
    rect(-42, 66, 86, 30, SNOW, 10) +
    line('M-22,72 V90 M-6,72 V90 M10,72 V90 M26,72 V90', '#c3cfca', 4)
  );
};
