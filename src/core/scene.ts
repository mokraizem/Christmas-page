import { gsap, ScrollTrigger } from './scroll';
import { state } from './state';

export interface Point {
  x: number;
  y: number;
}
export interface Place {
  x: number;
  y: number;
  w: number;
  h?: number;
}
export interface DragHandlers {
  /** Return false to leave this press alone. */
  start?(at: Point, event: PointerEvent): boolean | void;
  move?(at: Point, event: PointerEvent): void;
  /** `moved` is false for a plain click. */
  end?(at: Point, moved: boolean, event: PointerEvent): void;
}

const SVG = 'http://www.w3.org/2000/svg';

/**
 * One section of the page. Everything in it is placed on a stage of 1440 x 900 units,
 * or 600 x 1060 on a tall screen. The art is drawn past the stage edges, so other shapes of
 * screen show more of the scene instead of cutting it.
 */
export class Scene {
  readonly stage: HTMLElement;
  readonly W: number;
  readonly H: number;
  readonly signal: AbortSignal;
  active = false;
  private readonly ender = new AbortController();
  private readonly whenActive: ((on: boolean) => void)[] = [];

  constructor(
    readonly section: HTMLElement,
    readonly pin: HTMLElement,
    readonly tall: boolean,
  ) {
    this.W = tall ? 600 : 1440;
    this.H = tall ? 1060 : 900;
    this.signal = this.ender.signal;
    this.stage = document.createElement('div');
    this.stage.className = 'stage';
    pin.append(this.stage);
    const watcher = new IntersectionObserver(([entry]) => {
      this.active = entry!.isIntersecting;
      this.whenActive.forEach((tell) => tell(this.active));
    });
    watcher.observe(pin);
    this.cleanup(() => watcher.disconnect());
  }

  cleanup(undo: () => void): void {
    this.signal.addEventListener('abort', undo, { once: true });
  }
  end(): void {
    this.ender.abort();
    this.stage.remove();
  }

  /** Picks the wide or the tall value. */
  pick<T>(wide: T, tall: T): T {
    return this.tall ? tall : wide;
  }

  onActive(tell: (on: boolean) => void): void {
    this.whenActive.push(tell);
    tell(this.active);
  }

  /** Runs once per frame, only while the scene is on screen. */
  frame(step: (seconds: number, delta: number) => void): void {
    const tick = (time: number, delta: number): void => step(time, Math.min(delta, 50) / 1000);
    let on = false;
    this.onActive((active) => {
      if (active === on) return;
      on = active;
      if (on) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    this.cleanup(() => gsap.ticker.remove(tick));
  }

  /** Calls back with 0 to 1 while the section scrolls past. */
  scrub(step: (progress: number) => void): ScrollTrigger {
    const trigger = ScrollTrigger.create({
      trigger: this.section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => step(self.progress),
      onRefresh: (self) => step(self.progress),
    });
    this.cleanup(() => trigger.kill());
    step(trigger.progress);
    return trigger;
  }

  /** Calls back with 0 to 1 while the section comes up from below. Without motion it is simply there. */
  arrive(step: (progress: number) => void): void {
    const tell = (progress: number): void => step(state.motion ? progress : 1);
    const trigger = ScrollTrigger.create({
      trigger: this.section,
      start: 'top 85%',
      end: 'top top',
      onUpdate: (self) => tell(self.progress),
      onRefresh: (self) => tell(self.progress),
    });
    this.cleanup(() => trigger.kill());
    this.cleanup(state.onChange(() => tell(trigger.progress)));
    tell(trigger.progress);
  }

  svg(markup: string, name = 'art'): SVGSVGElement {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${this.W} ${this.H}`);
    svg.setAttribute('class', name);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = markup;
    this.stage.append(svg);
    return svg;
  }

  place(element: HTMLElement | SVGElement, { x, y, w, h }: Place): void {
    Object.assign(element.style, {
      left: `${(x / this.W) * 100}%`,
      top: `${(y / this.H) * 100}%`,
      width: `${(w / this.W) * 100}%`,
      ...(h === undefined ? {} : { height: `${(h / this.H) * 100}%` }),
    });
  }

  html<K extends keyof HTMLElementTagNameMap>(tag: K, name: string, place?: Place): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    element.className = name;
    if (place) this.place(element, place);
    this.stage.append(element);
    return element;
  }

  say(text: string, wide: Place, tall: Place, colour: string): HTMLParagraphElement {
    const line = this.html('p', 'say', this.pick(wide, tall));
    line.textContent = text;
    line.style.color = colour;
    return line;
  }

  /** A button for the keyboard and for screen readers, over something that is only drawn. */
  key(label: string, place: Place, act: () => void): HTMLButtonElement {
    const button = this.html('button', 'key', place);
    button.type = 'button';
    button.textContent = label;
    this.on(button, 'click', act);
    return button;
  }

  on<K extends keyof GlobalEventHandlersEventMap>(
    target: EventTarget,
    type: K,
    act: (event: GlobalEventHandlersEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ): void {
    target.addEventListener(type, act as EventListener, { ...options, signal: this.signal });
  }

  /**
   * A double click, or two quick taps. Phones do not send `dblclick` dependably, so taps are paired
   * up here and the browser's own event only counts when it comes from a mouse.
   */
  twice(target: Element, act: (event: MouseEvent) => void): void {
    let fingers = false;
    let down: PointerEvent | null = null;
    let first: PointerEvent | null = null;
    const apart = (a: PointerEvent, b: PointerEvent): number => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    this.on(target, 'pointerdown', (event) => {
      fingers = event.pointerType !== 'mouse';
      down = fingers && event.isPrimary ? event : null;
    });
    this.on(target, 'pointercancel', () => (down = first = null));
    this.on(target, 'pointerup', (event) => {
      if (!down || down.pointerId !== event.pointerId) return;
      const tap = apart(down, event) < 12;
      down = null;
      if (!tap) return void (first = null);
      if (first && event.timeStamp - first.timeStamp < 450 && apart(first, event) < 40) {
        first = null;
        // After the drag handlers have heard this tap too, as with a mouse.
        window.setTimeout(() => !this.signal.aborted && act(event));
      } else first = event;
    });
    this.on(target, 'dblclick', (event) => !fingers && act(event));
  }

  /** Where a pointer is, in stage units. */
  point(event: { clientX: number; clientY: number }): Point {
    const box = this.stage.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * this.W,
      y: ((event.clientY - box.top) / box.height) * this.H,
    };
  }

  drag(target: Element, act: DragHandlers): void {
    this.keepTouch(target);
    this.on(target, 'pointerdown', (down) => {
      if (down.button !== 0 || !down.isPrimary) return;
      const from = this.point(down);
      if (act.start?.(from, down) === false) return;
      let moved = false;
      let last = from;
      const over = new AbortController();
      const signal = AbortSignal.any([over.signal, this.signal]);
      document.documentElement.classList.add('grabbing');
      window.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerId !== down.pointerId) return;
          last = this.point(event);
          moved ||= Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) > 5;
          if (moved) act.move?.(last, event);
        },
        { signal },
      );
      const finish = (event: PointerEvent): void => {
        if (event.pointerId !== down.pointerId) return;
        over.abort();
        document.documentElement.classList.remove('grabbing');
        act.end?.(last, moved, event);
      };
      window.addEventListener('pointerup', finish, { signal });
      window.addEventListener('pointercancel', finish, { signal });
    });
  }

  /**
   * Browsers ignore `touch-action` on shapes inside an SVG, so the page would scroll away under a
   * dragged ornament. This does the same by hand: `hold` keeps every touch, `sideways` keeps the
   * ones that set off more across than down.
   */
  private keepTouch(target: Element): void {
    let from: Touch | null = null;
    let ours: boolean | null = null;
    this.on(target, 'touchstart', ({ touches }) => {
      from = touches[0]!;
      ours = target.classList.contains('hold') || null;
    }, { passive: true });
    this.on(target, 'touchmove', (event) => {
      const now = event.touches[0]!;
      if (from) ours ??= Math.abs(now.clientX - from.clientX) > Math.abs(now.clientY - from.clientY);
      if (ours && event.cancelable) event.preventDefault();
    }, { passive: false });
  }

  /** Enter and Space on a drawn control, with its name for screen readers. */
  control(element: SVGElement, label: string, act: () => void): void {
    element.setAttribute('role', 'button');
    element.setAttribute('tabindex', '0');
    element.setAttribute('aria-label', label);
    element.closest('svg')?.removeAttribute('aria-hidden');
    this.on(element, 'keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      act();
    });
  }

  get moving(): boolean {
    return state.motion;
  }
}

export type Mount = (scene: Scene) => void | Promise<void>;
