import './styles/main.css';
import { name } from './content';
import { Scene, type Mount } from './core/scene';
import { ScrollTrigger, startScroll } from './core/scroll';
import { musicFor, startSound, toggleSound } from './core/sound';
import { state } from './core/state';
import { mount as mountWindow } from './sections/window';

interface Chapter {
  id: string;
  title: string;
  /** Minutes since midnight on 24 December. */
  time: number;
  /** Height of the section, in screens x 100. */
  length: number;
  ground: string;
  tone: 'light' | 'dark';
  load(): Promise<Mount>;
}

const at = (hours: number, minutes: number): number => hours * 60 + minutes;

const chapters: Chapter[] = [
  { id: 'window', title: 'Christmas Eve', time: at(16, 40), length: 170, ground: '#1f3b2d', tone: 'light', load: async () => mountWindow },
  { id: 'square', title: 'The tree in the square', time: at(17, 0), length: 440, ground: '#050908', tone: 'dark', load: async () => (await import('./sections/square')).mount },
  { id: 'tree', title: 'The tree at home', time: at(17, 30), length: 190, ground: '#942219', tone: 'dark', load: async () => (await import('./sections/tree')).mount },
  { id: 'baking', title: 'Baking', time: at(19, 0), length: 190, ground: '#f2b441', tone: 'light', load: async () => (await import('./sections/baking')).mount },
  { id: 'cards', title: 'The cards', time: at(20, 30), length: 170, ground: '#dce6e2', tone: 'light', load: async () => (await import('./sections/cards')).mount },
  { id: 'bells', title: 'The bells', time: at(22, 0), length: 170, ground: '#17302a', tone: 'dark', load: async () => (await import('./sections/bells')).mount },
  { id: 'midnight', title: 'Almost midnight', time: at(23, 55), length: 360, ground: '#0f1f24', tone: 'dark', load: async () => (await import('./sections/midnight')).mount },
  { id: 'morning', title: 'Christmas morning', time: at(31, 0), length: 220, ground: '#c9d8d3', tone: 'light', load: async () => (await import('./sections/morning')).mount },
  { id: 'name', title: name, time: at(31, 30), length: 150, ground: '#942219', tone: 'dark', load: async () => (await import('./sections/name')).mount },
];

const root = document.documentElement;
const evening = document.querySelector<HTMLElement>('#evening')!;
const tallScreen = matchMedia('(max-aspect-ratio: 9/10)');

interface Shown {
  chapter: Chapter;
  section: HTMLElement;
  pin: HTMLElement;
  scene: Scene | null;
  near: boolean;
}

const shown: Shown[] = chapters.map((chapter, index) => {
  const section = document.createElement('section');
  section.className = 'scene';
  section.id = chapter.id;
  section.style.setProperty('--length', String(chapter.length));
  section.style.setProperty('--ground', chapter.ground);
  section.style.setProperty('--focus', chapter.tone === 'dark' ? '#eef2f0' : '#17211b');
  const pin = document.createElement('div');
  pin.className = 'pin';
  const heading = document.createElement(index === 0 ? 'h1' : 'h2');
  heading.className = 'hidden';
  heading.textContent = chapter.title;
  pin.append(heading);
  section.append(pin);
  evening.append(section);
  return { chapter, section, pin, scene: null, near: false };
});

async function open(item: Shown): Promise<void> {
  if (item.scene) return;
  const scene = new Scene(item.section, item.pin, tallScreen.matches);
  item.scene = scene;
  const mount = await item.chapter.load();
  if (!scene.signal.aborted) await mount(scene);
}

// A section is built when it is within a screen and a half, so the first view stays light.
const approach = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = shown.find(({ section }) => section === entry.target)!;
      item.near = true;
      approach.unobserve(entry.target);
      void open(item);
    }
  },
  { rootMargin: '150% 0px' },
);

tallScreen.addEventListener('change', () => {
  root.classList.toggle('tall', tallScreen.matches);
  for (const item of shown) {
    item.scene?.end();
    item.scene = null;
    if (item.near) void open(item);
  }
  ScrollTrigger.refresh();
});

// Toolbar: the time, sound and motion.
const bar = document.createElement('div');
bar.className = 'bar';
const clock = document.createElement('time');
const sound = document.createElement('button');
const motion = document.createElement('button');
sound.type = motion.type = 'button';
sound.dataset.sound = '';
sound.onclick = toggleSound;
motion.onclick = () => state.set({ motion: !state.motion });
bar.append(clock, sound, motion);
document.body.prepend(bar);

function label(): void {
  const waiting = state.sound && !state.heard;
  sound.textContent = waiting ? 'Play music' : state.sound ? 'Sound on' : 'Sound off';
  sound.classList.toggle('waiting', waiting);
  motion.textContent = state.motion ? 'Motion on' : 'Motion off';
}
state.onChange(label);
label();

function tell(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

/** Scrolling moves the clock: the time of the scene on screen, running on while it hands over to the next. */
function updateBar(): void {
  const height = innerHeight;
  // The toolbar sits at the top on a wide screen and at the bottom on a tall one.
  const line = tallScreen.matches ? height - 40 : 50;
  for (let i = 0; i < shown.length; i++) {
    const { section, chapter } = shown[i]!;
    const box = section.getBoundingClientRect();
    if (box.bottom <= line && i < shown.length - 1) continue;
    bar.dataset.tone = chapter.tone;
    musicFor(chapter.id);
    const next = shown[i + 1]?.chapter;
    let minutes = chapter.time;
    if (chapter.id === 'midnight') {
      const through = Math.min(1, Math.max(0, -box.top / (box.height - height)) / 0.8);
      minutes += Math.round(through * 5);
    }
    const leaving = Math.min(1, Math.max(0, (height - box.bottom) / height));
    if (next && leaving > 0) minutes += Math.round(((next.time - minutes) * leaving) / 5) * 5;
    const text = tell(minutes);
    if (clock.textContent !== text) clock.textContent = text;
    return;
  }
}

root.classList.toggle('tall', tallScreen.matches);
startScroll();
startSound();
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: updateBar, onRefresh: updateBar });
updateBar();
shown.forEach(({ section }) => approach.observe(section));

// Fetch the 3D code while the visitor is busy with the window.
const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1500));
window.addEventListener('load', () => idle(() => void import('./sections/square')), { once: true });
