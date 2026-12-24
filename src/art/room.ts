import { INK, mix, poly, line, rect } from './draw';

/** The living room wall and floor. It runs far past the stage so wide screens are filled. */
export function room(day: boolean, floorY: number, H: number): string {
  const [wall, floor, board] = day ? ['#c9d8d3', '#aebfb9', '#e4ece8'] : ['#942219', '#741a14', '#a92b20'];
  let s = rect(-3000, -2000, 8000, 5000, wall);
  s += rect(-3000, floorY, 8000, H + 2000, floor);
  s += rect(-3000, floorY - 22, 8000, 22, board) + rect(-3000, floorY - 2, 8000, 5, mix(wall, INK, 0.35));
  return s;
}

/** Morning light through the window, falling across the wall and the floor. */
export function sunbeam(): string {
  return (
    poly([[330, -300], [690, -300], [1010, 760], [560, 760]], '#dee8e3') +
    poly([[560, 760], [1010, 760], [1140, 1100], [640, 1100]], '#c3d3cd') +
    line('M508,-300 L783,760', '#c9d8d3', 16) +
    line('M380,300 L870,300', '#c9d8d3', 16)
  );
}
