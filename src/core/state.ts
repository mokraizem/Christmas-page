/** What the visitor chose or did, kept for this visit and the next. */

export interface Hung {
  kind: OrnamentKind;
  colour: string;
  size: number;
  /** Position on the tree, in tree units, before the tree is turned. */
  at: [number, number, number];
}
export type OrnamentKind = 'ball' | 'band' | 'drop' | 'star' | 'bird' | 'drum';

const KEY = 'christmas-tree-1';

function read(): Hung[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(saved) ? (saved as Hung[]) : null;
  } catch {
    return null;
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

export const state = {
  sound: false,
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  hung: read(),

  set(change: Partial<{ sound: boolean; motion: boolean }>): void {
    Object.assign(state, change);
    listeners.forEach((listener) => listener());
  },
  onChange(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  saveTree(hung: Hung[]): void {
    state.hung = hung;
    try {
      localStorage.setItem(KEY, JSON.stringify(hung));
    } catch {
      // Private windows can refuse storage. The tree still lasts for this visit.
    }
  },
};
