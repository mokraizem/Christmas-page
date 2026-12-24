import { state } from './state';

let audio: AudioContext | null = null;

/** A struck bell: a few partials that are not quite in tune with each other, the high ones dying first. */
const PARTIALS: [ratio: number, level: number, seconds: number][] = [
  [0.5, 0.25, 3.2],
  [1, 0.6, 2.6],
  [1.19, 0.22, 1.9],
  [2, 0.3, 1.4],
  [2.74, 0.16, 0.9],
  [4.07, 0.08, 0.5],
];

export function strike(frequency: number, level = 1): void {
  if (!state.sound) return;
  audio ??= new AudioContext();
  void audio.resume();
  const now = audio.currentTime;
  const out = audio.createGain();
  out.gain.value = 0.22 * level;
  out.connect(audio.destination);
  for (const [ratio, amount, seconds] of PARTIALS) {
    const tone = audio.createOscillator();
    const fade = audio.createGain();
    tone.frequency.value = frequency * ratio;
    fade.gain.setValueAtTime(0, now);
    fade.gain.linearRampToValueAtTime(amount, now + 0.004);
    fade.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    tone.connect(fade).connect(out);
    tone.start(now);
    tone.stop(now + seconds);
  }
  window.setTimeout(() => out.disconnect(), 3500);
}
