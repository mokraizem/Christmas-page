import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { state } from './state';

gsap.registerPlugin(ScrollTrigger);
// The address bar on phones changes the height all the time. Scenes use svh, so it can be ignored.
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;

function apply(): void {
  if (state.motion && !lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
  } else if (!state.motion && lenis) {
    lenis.destroy();
    lenis = null;
  }
}

export function startScroll(): void {
  // One loop for the whole page: GSAP's ticker moves Lenis, and every scene hangs on the same ticker.
  gsap.ticker.add((seconds) => lenis?.raf(seconds * 1000));
  gsap.ticker.lagSmoothing(0);
  apply();
  state.onChange(apply);
}

export function scrollTo(y: number, immediate = false): void {
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.6, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
}

export function holdScroll(hold: boolean): void {
  if (hold) lenis?.stop();
  else lenis?.start();
}

export { gsap, ScrollTrigger };
