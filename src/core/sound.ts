import { state } from './state';
import { score, TUNES, type Note } from './tunes';

/** Everything heard on the page is made here, note by note. There are no sound files. */
interface Desk {
  audio: AudioContext;
  effects: GainNode;
  music: GainNode;
  wind: GainNode;
  hiss: AudioBuffer;
}
let desk: Desk | null = null;

function open(): Desk {
  const audio = new AudioContext();
  const out = audio.createDynamicsCompressor();
  out.connect(audio.destination);
  // A small room, so plucked notes do not stop dead.
  const room = audio.createConvolver();
  const tail = audio.createBuffer(2, audio.sampleRate * 1.6, audio.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = tail.getChannelData(side);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
  }
  room.buffer = tail;
  const wet = audio.createGain();
  wet.gain.value = 0.16;
  room.connect(wet).connect(out);
  const channel = (level: number): GainNode => {
    const gain = audio.createGain();
    gain.gain.value = level;
    gain.connect(out);
    gain.connect(room);
    return gain;
  };
  const hiss = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // Wind: hiss through a low filter that slowly opens and closes
  const wind = channel(0);
  const air = audio.createBufferSource();
  air.buffer = hiss;
  air.loop = true;
  const low = audio.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 420;
  low.Q.value = 3;
  const slow = audio.createOscillator();
  slow.frequency.value = 0.11;
  const depth = audio.createGain();
  depth.gain.value = 190;
  slow.connect(depth).connect(low.frequency);
  air.connect(low).connect(wind);
  air.start();
  slow.start();
  return { audio, effects: channel(0.9), music: channel(0), wind, hiss };
}

/** Browsers keep a page silent until the first click or key press, so this has to be called from one. */
export function wakeSound(): void {
  if (!state.sound) return;
  desk ??= open();
  void desk.audio.resume().then(() => {
    if (state.heard) return;
    state.set({ heard: true });
    change();
  });
}

/** Any first click will do, except on a sound button, which looks after itself. */
export function startSound(): void {
  const first = (event: Event): void => {
    if (!(event.target instanceof Element && event.target.closest('[data-sound]'))) wakeSound();
    if (state.heard) for (const type of ['pointerdown', 'pointerup', 'keydown']) window.removeEventListener(type, first, true);
  };
  for (const type of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(type, first, true);
  const follow = (): void => {
    if (!desk) return;
    if (state.sound && !document.hidden) void desk.audio.resume();
    else void desk.audio.suspend();
  };
  state.onChange(follow);
  document.addEventListener('visibilitychange', follow);
}

export function toggleSound(): void {
  if (state.sound && state.heard) return state.set({ sound: false });
  state.set({ sound: true });
  wakeSound();
}

// Music
let wanted = '';
let playing = '';
let timer = 0;
const OUTDOORS: Record<string, number> = { window: 0.05, square: 0.09, midnight: 0.08, name: 0.04 };

/** Tells the music which section is on screen. */
export function musicFor(section: string): void {
  if (section === wanted) return;
  wanted = section;
  change();
}

function change(): void {
  if (!desk || wanted === playing) return;
  playing = wanted;
  const { audio, music, wind } = desk;
  const now = audio.currentTime;
  wind.gain.setTargetAtTime(OUTDOORS[playing] ?? 0, now, 0.8);
  music.gain.setTargetAtTime(0, now, 0.18);
  window.clearInterval(timer);
  const tune = TUNES[playing];
  if (!tune) return;
  const { notes, beats } = score(tune);
  const beat = 60 / tune.pace;
  let start = now + 0.9;
  let next = 0;
  music.gain.setTargetAtTime(0.55, start - 0.1, 0.05);
  timer = window.setInterval(() => {
    // Notes are handed over a little ahead of time, so a busy page cannot make the tune stumble.
    for (;;) {
      const note: Note = notes[next]!;
      const when = start + note.beat * beat;
      if (when > audio.currentTime + 0.4) return;
      if (when > audio.currentTime - 0.05) pluck(note.frequency, note.level, when, music);
      if (++next === notes.length) {
        next = 0;
        start += beats * beat;
      }
    }
  }, 120);
}

type Partial = [ratio: number, level: number, seconds: number];
/** A struck bell: partials that are not quite in tune with each other, the high ones dying first. */
const BELL: Partial[] = [[0.5, 0.25, 3.2], [1, 0.6, 2.6], [1.19, 0.22, 1.9], [2, 0.3, 1.4], [2.74, 0.16, 0.9], [4.07, 0.08, 0.5]];
/** A tooth of a music box */
const TOOTH: Partial[] = [[1, 0.6, 1.5], [2.01, 0.12, 0.7], [5.4, 0.07, 0.16]];

function sound(partials: Partial[], frequency: number, level: number, when: number, to: GainNode): void {
  const { audio } = desk!;
  const at = Math.max(when, audio.currentTime);
  const out = audio.createGain();
  out.gain.value = level;
  out.connect(to);
  let left = partials.length;
  for (const [ratio, amount, seconds] of partials) {
    const tone = audio.createOscillator();
    const fade = audio.createGain();
    tone.frequency.value = frequency * ratio;
    fade.gain.setValueAtTime(0, at);
    fade.gain.linearRampToValueAtTime(amount, at + 0.004);
    fade.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    tone.connect(fade).connect(out);
    tone.start(at);
    tone.stop(at + seconds);
    tone.onended = () => --left || out.disconnect();
  }
}
const pluck = (frequency: number, level: number, when: number, to: GainNode): void => sound(TOOTH, frequency, level * 0.5, when, to);

const ready = (): boolean => state.sound && desk !== null;

export function strike(frequency: number, level = 1): void {
  if (ready()) sound(BELL, frequency, 0.26 * level, 0, desk!.effects);
}
/** One or more small notes, `gap` seconds apart. */
export function chime(frequencies: number[], gap = 0.07, level = 0.7): void {
  if (!ready()) return;
  frequencies.forEach((frequency, i) => pluck(frequency, level, desk!.audio.currentTime + i * gap, desk!.effects));
}

/** Hiss shaped into paper, crumbs, snow or cloth. */
function brush(frequency: number, seconds: number, level: number, delay = 0, narrow = 0.9): void {
  if (!ready()) return;
  const { audio, hiss, effects } = desk!;
  const at = audio.currentTime + delay;
  const source = audio.createBufferSource();
  source.buffer = hiss;
  const band = audio.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = frequency;
  band.Q.value = narrow;
  const fade = audio.createGain();
  fade.gain.setValueAtTime(0, at);
  fade.gain.linearRampToValueAtTime(level, at + Math.min(0.02, seconds / 4));
  fade.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  source.connect(band).connect(fade).connect(effects);
  source.start(at, Math.random() * 2, seconds);
  source.onended = () => fade.disconnect();
}
function thud(frequency: number, level: number): void {
  if (!ready()) return;
  const { audio, effects } = desk!;
  const at = audio.currentTime;
  const tone = audio.createOscillator();
  const fade = audio.createGain();
  tone.frequency.setValueAtTime(frequency, at);
  tone.frequency.exponentialRampToValueAtTime(frequency * 0.45, at + 0.14);
  fade.gain.setValueAtTime(level, at);
  fade.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
  tone.connect(fade).connect(effects);
  tone.start(at);
  tone.stop(at + 0.2);
  tone.onended = () => fade.disconnect();
}

let lastWipe = 0;
export const noise = {
  wipe(): void {
    const now = performance.now();
    if (now - lastWipe < 70) return;
    lastWipe = now;
    brush(1700 + Math.random() * 900, 0.13, 0.16, 0, 3);
  },
  click: (): void => brush(3200, 0.035, 0.7),
  tick: (loud: boolean): void => brush(loud ? 2600 : 2100, 0.03, 0.5, 0, 5),
  snow(): void {
    thud(120, 0.4);
    brush(700, 0.4, 0.4, 0.03);
  },
  cut(): void {
    thud(170, 0.5);
    brush(1500, 0.06, 0.3);
  },
  roll: (): void => [0, 0.42, 0.82].forEach((delay) => brush(260, 0.42, 0.7, delay, 1.4)),
  bite: (): void => [0, 0.05, 0.11, 0.15].forEach((delay) => brush(1500 + Math.random() * 1800, 0.05, 0.75, delay)),
  paper: (): void => brush(3000, 0.18, 0.3),
  crumple(): void {
    for (let i = 0; i < 14; i++) brush(1800 + Math.random() * 3500, 0.03 + Math.random() * 0.04, 0.3 + Math.random() * 0.4, Math.random() * 0.45);
  },
  ribbon: (): void => brush(1100, 0.5, 0.5),
  drop: (): void => thud(210, 0.4),
};
