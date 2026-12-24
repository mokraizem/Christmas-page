/** Old carols, all long out of copyright, written as note and length in beats. */
export interface Tune {
  /** Beats a minute. */
  pace: number;
  beats: number;
  /** Beats before the first full bar. */
  pickup: number;
  /** Semitones up or down. */
  shift: number;
  melody: string;
  /** One chord for each bar. */
  chords: string;
}

const weWish: Tune = {
  pace: 132, beats: 3, pickup: 1, shift: 0,
  melody: `D4 1 G4 1 G4 .5 A4 .5 G4 .5 F#4 .5 E4 1 E4 1 E4 1 A4 1 A4 .5 B4 .5 A4 .5 G4 .5 F#4 1 D4 1 D4 1 B4 1 B4 .5 C5 .5 B4 .5 A4 .5 G4 1 E4 1 D4 .5 D4 .5 E4 1 A4 1 F#4 1 G4 2
    D4 1 G4 1 G4 1 G4 1 F#4 2 F#4 1 G4 1 F#4 1 E4 1 D4 2 A4 1 B4 1 A4 1 G4 1 D5 1 D4 1 D4 .5 D4 .5 E4 1 A4 1 F#4 1 G4 2`,
  chords: 'G C A D G Em D G G D A D G G D G',
};
const tannenbaum: Tune = {
  pace: 88, beats: 3, pickup: 1, shift: 0,
  melody: `C4 1 F4 .75 F4 .25 F4 1 G4 1 A4 .75 A4 .25 A4 1.5 A4 .5 G4 .5 A4 .5 Bb4 1 E4 1 G4 1 F4 1
    C4 1 F4 .75 F4 .25 F4 1 G4 1 A4 .75 A4 .25 A4 1.5 A4 .5 G4 .5 A4 .5 Bb4 1 E4 1 G4 1 F4 1
    C5 .5 C5 .5 A4 1 D5 1.5 C5 .5 C5 .5 Bb4 .5 Bb4 1 Bb4 .5 Bb4 .5 G4 1 C5 1.5 Bb4 .5 Bb4 .5 A4 .5 A4 1
    C4 1 F4 .75 F4 .25 F4 1 G4 1 A4 .75 A4 .25 A4 1.5 A4 .5 G4 .5 A4 .5 Bb4 1 E4 1 G4 1 F4 1`,
  chords: 'F F C F F F C F F Gm C F F F C F',
};
const deckTheHalls: Tune = {
  pace: 138, beats: 4, pickup: 0, shift: 0,
  melody: `C5 1.5 Bb4 .5 A4 1 G4 1 F4 1 G4 1 A4 1 F4 1 G4 .5 A4 .5 Bb4 .5 G4 .5 A4 1.5 G4 .5 F4 1 E4 1 F4 2
    C5 1.5 Bb4 .5 A4 1 G4 1 F4 1 G4 1 A4 1 F4 1 G4 .5 A4 .5 Bb4 .5 G4 .5 A4 1.5 G4 .5 F4 1 E4 1 F4 2
    G4 1.5 A4 .5 Bb4 1 G4 1 A4 1.5 Bb4 .5 C5 1 G4 1 A4 .5 B4 .5 C5 1 D5 .5 E5 .5 F5 1 E5 1 D5 1 C5 2
    C5 1.5 Bb4 .5 A4 1 G4 1 F4 1 G4 1 A4 1 F4 1 D5 .5 D5 .5 D5 .5 D5 .5 C5 1.5 Bb4 .5 A4 1 G4 1 F4 2`,
  chords: 'F F C F F F C F C F F C F F Bb F',
};
const jingleBells: Tune = {
  pace: 168, beats: 4, pickup: 0, shift: 5,
  melody: `G3 1 E4 1 D4 1 C4 1 G3 3 G3 .5 G3 .5 G3 1 E4 1 D4 1 C4 1 A3 4 A3 1 F4 1 E4 1 D4 1 B3 4 G4 1 G4 1 F4 1 D4 1 E4 4
    G3 1 E4 1 D4 1 C4 1 G3 4 G3 1 E4 1 D4 1 C4 1 A3 3 A3 1 A3 1 F4 1 E4 1 D4 1 G4 1 G4 1 G4 1 G4 1 A4 1 G4 1 F4 1 D4 1 C4 2 G4 2
    E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2
    E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 G4 1 G4 1 F4 1 D4 1 C4 4`,
  chords: 'C C C F F G G C C C C F F G G C C C C C F C G G C C C C F C G C',
};
const silentNight: Tune = {
  pace: 80, beats: 3, pickup: 0, shift: 0,
  melody: `G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3
    A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1.5 G4 .5 E4 1 G4 1.5 F4 .5 D4 1 C4 3 C4 3`,
  chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
};
const joyToTheWorld: Tune = {
  pace: 92, beats: 2, pickup: 0, shift: 2,
  melody: `C5 1 B4 .75 A4 .25 G4 1.5 F4 .5 E4 1 D4 1 C4 1.5 G4 .5 A4 1.5 A4 .5 B4 1.5 B4 .5 C5 1.5 C5 .5 C5 .5 B4 .5 A4 .5 G4 .5 G4 .75 F4 .25 E4 .5 C5 .5
    C5 .5 B4 .5 A4 .5 G4 .5 G4 .75 F4 .25 E4 .5 E4 .5 E4 .5 E4 .5 E4 .5 E4 .25 F4 .25 G4 1.5 F4 .25 E4 .25 D4 .5 D4 .5 D4 .5 D4 .25 E4 .25 F4 1.5 E4 .25 D4 .25
    C4 .5 C5 1 A4 .5 G4 .75 F4 .25 E4 .5 F4 .5 E4 1 D4 1 C4 2`,
  chords: 'C C G C F G C C C C C C C G G C C G C',
};

/** What plays in each section. The bells are left to the visitor. */
export const TUNES: Record<string, Tune | undefined> = {
  window: weWish,
  square: tannenbaum,
  tree: deckTheHalls,
  baking: jingleBells,
  cards: weWish,
  midnight: silentNight,
  morning: joyToTheWorld,
  name: silentNight,
};

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function pitch(name: string): number {
  const bend = name.includes('#') ? 1 : name.includes('b') ? -1 : 0;
  return STEPS[name[0]!]! + bend;
}
const hertz = (semitones: number): number => 440 * 2 ** ((semitones - 57) / 12);

export interface Note {
  beat: number;
  frequency: number;
  level: number;
}

/** Melody an octave up, as a music box has it, over a bass note and two chord notes in each bar. */
export function score(tune: Tune): { notes: Note[]; beats: number } {
  const notes: Note[] = [];
  const words = tune.melody.trim().split(/\s+/);
  let beat = 0;
  for (let i = 0; i < words.length; i += 2) {
    const name = words[i]!;
    const octave = Number(name.at(-1));
    notes.push({ beat, frequency: hertz(pitch(name) + octave * 12 + 12 + tune.shift), level: 0.5 });
    beat += Number(words[i + 1]);
  }
  tune.chords.split(' ').forEach((chord, bar) => {
    const root = pitch(chord.replace('m', '')) + 36 + tune.shift;
    const third = chord.endsWith('m') ? 15 : 16;
    const start = tune.pickup + bar * tune.beats;
    notes.push({ beat: start, frequency: hertz(root), level: 0.34 });
    const rest = tune.beats === 3 ? [1, 2] : tune.beats === 4 ? [1, 2, 3] : [1];
    rest.forEach((after, k) => notes.push({ beat: start + after, frequency: hertz(root + (k % 2 ? 19 : third)), level: 0.17 }));
  });
  // A breath before it starts again
  return { notes: notes.sort((a, b) => a.beat - b.beat), beats: beat + tune.beats };
}
