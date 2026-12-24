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
const QUIET = 'christmas-quiet';

function read(): Hung[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(saved) ? (saved as Hung[]) : null;
  } catch {
    return null;
  }
}

function wasQuiet(): boolean {
  try {
    return localStorage.getItem(QUIET) === 'yes';
  } catch {
    return false;
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

export const state = {
  /** On unless the visitor turned it off last time. Browsers still wait for the first click. */
  sound: !wasQuiet(),
  /** True once the browser has let the page make a sound. */
  heard: false,
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  hung: read(),

  set(change: Partial<{ sound: boolean; heard: boolean; motion: boolean }>): void {
    Object.assign(state, change);
    if (change.sound !== undefined) {
      try {
        localStorage.setItem(QUIET, change.sound ? 'no' : 'yes');
      } catch {
        // Not remembered, then.
      }
    }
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
