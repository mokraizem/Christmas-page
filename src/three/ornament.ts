import {
  BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DataTexture, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry,
  Mesh, MeshBasicMaterial, MeshToonMaterial, NearestFilter, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import type { OrnamentKind } from '../core/state';

// Two tones and a hard edge between them, like the paper shapes around the tree.
const tones = new DataTexture(new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 3, 1);
tones.minFilter = tones.magFilter = NearestFilter;
tones.needsUpdate = true;

const paints = new Map<string, MeshToonMaterial>();
export function paint(colour: string): MeshToonMaterial {
  let found = paints.get(colour);
  if (!found) paints.set(colour, (found = new MeshToonMaterial({ color: new Color(colour), gradientMap: tones })));
  return found;
}

const shapes = new Map<string, BufferGeometry>();
function shape(name: string, make: () => BufferGeometry): BufferGeometry {
  let found = shapes.get(name);
  if (!found) shapes.set(name, (found = make()));
  return found;
}

/** A pointed star with a ridge along each arm. */
export function starGeometry(outer: number, inner: number, depth: number): BufferGeometry {
  const corner = (i: number): number[] => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    return [r * Math.cos(angle), r * Math.sin(angle), 0];
  };
  const points: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = corner(i);
    const b = corner((i + 1) % 10);
    points.push(...a, ...b, 0, 0, depth, ...b, ...a, 0, 0, -depth);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const cap = (): BufferGeometry => shape('cap', () => new CylinderGeometry(0.17, 0.17, 0.26, 10).translate(0, 1.08, 0));
const eye = (): BufferGeometry => shape('eye', () => new SphereGeometry(0.1, 8, 6).translate(-0.5, 0.42, 0.24));

/** The same six ornaments as art/ornament.ts, of radius 1. */
export function ornament3d(kind: OrnamentKind, colour: string): Group {
  const group = new Group();
  const add = (geometry: BufferGeometry, fill: string): void => void group.add(new Mesh(geometry, paint(fill)));
  const gold = '#f2b441';
  if (kind === 'ball' || kind === 'band') add(shape('ball', () => new SphereGeometry(1, 28, 20)), colour);
  if (kind === 'band') {
    const zigzag = shape('zigzag', () => {
      const points = Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const y = i % 2 ? 0.2 : -0.2;
        const r = Math.sqrt(1 - y * y) * 1.01;
        return new Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
      });
      return new TubeGeometry(new CatmullRomCurve3(points, true, 'catmullrom', 0.05), 144, 0.08, 5, true);
    });
    add(zigzag, colour === '#eef2f0' ? '#b3261e' : '#eef2f0');
  }
  if (kind === 'drop') {
    add(
      shape('drop', () => {
        const outline = [[0, -1.7], [0.2, -1.25], [0.45, -0.7], [0.68, -0.1], [0.72, 0.3], [0.58, 0.7], [0.3, 0.98], [0, 1.1]];
        return new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 24);
      }),
      colour,
    );
  }
  if (kind === 'star') add(shape('star', () => starGeometry(1.25, 0.55, 0.4)), colour);
  if (kind === 'bird') {
    add(
      shape('bird', () => {
        const s = new Shape();
        s.moveTo(-1.3, 0.1);
        s.lineTo(-0.85, 0.42);
        s.bezierCurveTo(-0.5, 1.1, 0.3, 0.9, 0.45, 0.25);
        s.lineTo(1.6, 0.7);
        s.lineTo(1.35, -0.05);
        s.bezierCurveTo(0.9, -0.9, -0.6, -1, -0.85, 0.05);
        s.closePath();
        return new ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -0.18);
      }),
      colour,
    );
    add(eye(), '#eef2f0');
  }
  if (kind === 'drum') {
    add(shape('drum', () => new CylinderGeometry(0.95, 0.95, 1.5, 24)), colour);
    add(shape('hoop-top', () => new CylinderGeometry(1.05, 1.05, 0.28, 24).translate(0, 0.78, 0)), gold);
    add(shape('hoop-foot', () => new CylinderGeometry(1.05, 1.05, 0.28, 24).translate(0, -0.78, 0)), gold);
  }
  if (kind !== 'star' && kind !== 'bird') add(cap(), gold);
  // The thread it hangs by
  group.add(new Mesh(shape('thread', () => new CylinderGeometry(0.035, 0.035, 0.7, 5).translate(0, 1.5, 0)), thread));
  return group;
}
const thread = new MeshBasicMaterial({ color: '#f2b441' });
