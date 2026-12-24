# Christmas page: plan

Last updated: 24 December 2026
Status: **stack agreed. Docker setup is ready. The concept and the open questions in section 2 still need Mohammed's answer before any section is built.**

## 1. Project rules

1. No git commands are run by Claude. After each step, Mohammed gets the commands to run.
2. Plan and stack are agreed before anything is built. This file stays up to date.
3. Cards, spacing and borders follow Apple's current design system (section 5).
4. Every section responds to the mouse: click, hover, double click, drag and so on (section 4).
5. Docker is the only environment. Node, npm and the server run in containers, never on the PC itself.
6. Anime.js, Motion, GSAP, Lenis and Three.js are all used, each where it fits best (section 3).
7. Nothing on the page may look or read like AI slop (section 6).

## 2. Concept

**One house, from 4:40 pm on Christmas Eve to 7:00 on Christmas morning.** Scrolling moves the clock. Each section is a moment in that evening with one thing to do in it, and what the visitor does is kept: the ornaments they hang are still on the tree the next morning.

This is a proposal. It gives every animation a reason to exist, and it is hard to mistake for a template.

Still needed from Mohammed:

- Who will open the page: family, friends, a partner, customers?
- When it must be ready. If it is for tomorrow, build only sections 1, 2 and 7 first.
- Real messages and names for the cards, and the note inside the gift. None will be invented.
- Language: English, Arabic or both. Arabic needs a right-to-left layout and a different typeface, so it must be known before building.
- Sound: yes or no. It would start muted either way.

## 3. Stack

### Options

| | A. Vite + TypeScript | B. Vite + React | C. Astro |
|---|---|---|---|
| Fit | One page made of custom scenes | Pages with a lot of changing interface state | Many mostly static pages |
| Added weight | None | About 69 KB gzipped for React | None by default |
| The five libraries | All have a plain JavaScript API | Motion is strongest here; the others need cleanup code in every component | Same as A, inside page scripts |
| Drawback | We write our own small section structure | Two systems updating the page | Structure this page does not need |

**Agreed: A.** The page is mostly scenes and gestures, not forms or data.

### Versions (npm, 24 December 2026)

| Package | Version | Licence |
|---|---|---|
| vite | 8.4.6 | MIT |
| typescript | 7.1.2 | Apache-2.0 |
| three | 0.188.0 | MIT |
| gsap | 3.15.1 | Free, including plugins and commercial sites. Not for no-code animation builders that compete with Webflow |
| animejs | 5.1.0 | MIT |
| motion | 15.0.3 | MIT. Motion+ is paid and not needed |
| lenis | 1.3.32 | MIT |
| Node (container) | 26 LTS | |

The Anime.js website's version list still stops at 4.0.0 while npm has 5.1.0. Check its API against the types in the installed package, not the website.

### Who does what

The libraries overlap: three of them can drag, three can react to scroll, and several can split text. The rule is to **pick by what causes the movement**.

| Cause | Owner | Not used from it |
|---|---|---|
| The page scrolls | **Lenis** smooths the scroll position | Its snap add-on |
| Scroll position changes a scene | **GSAP** with ScrollTrigger | Draggable, ScrollSmoother, SplitText |
| A hand moves an object on the page | **Motion**: hover, press, drag, springs | Its scroll and layout features |
| A drawing plays or changes shape | **Anime.js**: SVG drawing, morphing, staggered sequences | Draggable, onScroll, layout |
| The object is 3D | **Three.js** | WebGPU build |

Two libraries never animate the same property of the same element.

Anime.js also has an official Three.js adapter that addresses single instances of an instanced mesh. It will run the tree lights. Tested with these versions: it works.

### Measured size (gzipped, only the parts we use)

| Part | Size | Loaded |
|---|---|---|
| Lenis + GSAP + ScrollTrigger | 52 KB | At start |
| Anime.js: SVG, text, Three.js adapter | 29 KB | At start |
| Motion: hover, press, drag, springs | 39 KB | Before the cards section |
| Three.js, WebGL renderer | 138 KB | While the visitor is in section 1 |

The Three.js WebGPU build measures 230 KB, and a maintainer says swapping renderers alone brings no speed gain. WebGL is the right choice for one tree.

## 4. Sections

| # | Time | Scene | Mouse | Runs on |
|---|---|---|---|---|
| 1 | 4:40 pm | A frosted window over the street | **Drag** wipes the frost. **Click** a street lamp to light it. **Hold** to breathe fog back. **Double click** the sill to knock the snow off | Anime.js for the drawn street, Canvas 2D for the frost |
| 2 | 5:30 pm | The tree and a box of ornaments | **Drag** ornaments onto branches. **Drag** empty space to turn the tree. **Click** a bulb to switch it. **Double click** an ornament to spin it | Three.js, Anime.js for the lights |
| 3 | 7:00 pm | Baking tray | **Click** to cut a biscuit. **Drag** to pipe icing. **Double click** to take a bite | Anime.js path morphing and drawing |
| 4 | 8:30 pm | Cards hung on a string | **Hover** swings a card. **Drag** slides it along the string. **Double click** opens it to read | Motion |
| 5 | 10:00 pm | A rack of eight bells | **Hover** nudges a bell by the speed of the pointer. **Click** rings it. **Double click** replays what was just played | Motion springs, Web Audio |
| 6 | 11:55 pm | The house going to sleep | **Drag** the clock hand and the night moves with it, the same as scrolling. **Hover** a window to light it. **Double click** at midnight to strike twelve | GSAP timeline, driven through Lenis |
| 7 | 7:00 am | The same tree in daylight, with one gift | **Drag** the ribbon to untie it. **Click** the lid. **Double click** the paper to crumple it | Three.js, same scene as section 2 |

Rules for all sections:

- Each action has a visible cue in the scene, such as a clear patch already wiped in the frost. No instruction badges.
- Double click is always an extra. Nothing essential hides behind it.
- Everything also works by touch and by keyboard. Apple asks for a simple alternative to every gesture.
- Hung ornaments are saved in the browser and used again in section 7.

## 5. Apple design rules

Sources: the Human Interface Guidelines pages on Materials, Layout (updated 9 September 2026), Color and Accessibility, and the WWDC25 session "Get to know the new design system".

### What Apple says

- Liquid Glass is a layer for **controls and navigation only**. "Don't use Liquid Glass in the content layer."
- Use glass and tinted glass sparingly. Tint only the main action.
- Nested shapes are concentric: inner radius = outer radius − padding. Capsule radius = half the height.
- Hierarchy comes from layout and grouping, not from extra borders and backgrounds.
- Default control size is 44 × 44 pt on iPhone and iPad, 28 × 28 pt on Mac.
- About 12 pt of padding around controls with a visible shape, about 24 pt around those without.
- Text contrast is at least 4.5:1, or 3:1 for large or bold text.
- With Reduce Motion on: less bounce, fades instead of movement, no animated depth or blur.
- The version 27 systems kept Liquid Glass and made it more legible, with a user setting from clear to tinted. macOS 27 made window corners consistent. Reports also describe a darker edge around glass; that detail comes from the press, not from Apple.

### What we do with it

| Item | Value | Basis |
|---|---|---|
| Glass | One small toolbar: time, sound, motion. Nowhere else | Apple |
| Cards | Opaque paper. No glass, no blur | Apple |
| Card radius | 28 px outside. With 12 px padding, the inside is 16 px | Apple's formula, our numbers |
| Buttons | Capsules, at least 44 px high | Apple |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 72, 112 px | Ours. Apple publishes no general web scale |
| Borders | None on cards. A hairline only where two surfaces of the same colour meet | Apple's principle |
| Body text | 17 px or larger | Apple |

Apple's design system is written for apps, so the numbers marked as ours are translations for the web.

## 6. Keeping it away from AI slop

"AI slop" means low-quality content produced in bulk with AI. On websites it shows as a set of default choices nobody made on purpose.

| Usual sign | On this page |
|---|---|
| Purple and blue gradients, neon glow | Flat colours from the scene: spruce `#1F3B2D`, wrapping red `#B3261E`, lamp yellow `#F2B441`, snow `#EEF2F0`, ink `#17211B` |
| Inter, or a large italic serif | Grenze Gotisch for titles, close to old carol sheets, with Atkinson Hyperlegible Next for reading. To be judged on screen before it is final |
| Badge, centred headline, two buttons | The page opens on the frosted window. The first thing to do is wipe it |
| Rows of matching icon cards | Cards exist in section 4 only, as real greeting cards in different sizes |
| Glass as decoration | Glass on the toolbar only |
| The same fade-in everywhere | No scroll fade-ins. Things move because of a hand, the clock or a physical cause |
| Emoji, sparkles, stock or AI pictures | Drawn SVG and modelled objects made for this page |
| Vague copy, invented quotes | Short, plain lines. Messages come from Mohammed or are left out |

Two rules pull against this one:

- **Apple's glass** can become decorative blur, so it is limited to one toolbar.
- **Five animation libraries** can become motion for its own sake. If removing an animation loses no information, response or part of the story, it is removed.

Check before each section is accepted: could this section belong to any other website? If yes, redo it.

Red on spruce green has a contrast of only 1.87:1, so red text never sits on green. The other text pairs in the palette measure 5.79:1 or higher.

## 7. Performance

- One loop: GSAP's ticker drives Lenis and the Three.js render. Lenis `autoRaf` stays off, or it would advance twice per frame.
- One Three.js canvas, shared by sections 2 and 7. It draws only when something changes and stops off screen.
- Needles, bulbs and ornaments are instanced meshes. Pixel ratio is capped at 2.
- Page animations use `transform` and `opacity`. No animated blur, shadow or size.
- Each section starts when it comes near and is cleaned up when it leaves.
- `content-visibility` is not used around ScrollTrigger sections, because it breaks their position calculations.
- Fonts are served from the site itself, only the weights in use.
- Reduced motion is respected throughout. Lenis does it by default; the others are set up by us.

Targets, to be measured on the finished build: under 100 KB of JavaScript before the first interaction, 60 frames per second on a normal laptop, largest paint under 2.5 s. Lenis is limited to 60 fps in Safari.

## 8. Docker

- One Dockerfile with three stages: `dev` (Node 26, Vite), `build`, and `prod` (nginx serving the built files).
- In development the container reads `src/` directly from the project folder, and Vite checks it for changes every 300 ms because Windows does not send change events into containers. Edits reach the page after both `up` and `start`.
- Changes outside `src/`, such as `package.json`, need `.\dev restart`.
- `node_modules` stays in the container. The lockfile is kept in the project folder so installs are repeatable.
- Needed on the PC: Docker Desktop, running.

Commands, run in PowerShell from the project folder:

| Command | What it does |
|---|---|
| `.\dev up` | Runs the app and stays attached. http://localhost:5173 |
| `.\dev start` | Runs the app in the background |
| `.\dev stop` | Stops the containers without deleting them |
| `.\dev restart` | Rebuilds and restarts in the background |
| `.\dev down` | Stops and deletes the containers, keeps volumes |
| `.\dev logs` | Follows the output |
| `.\dev status` | Lists the containers |
| `.\dev test` | Checks types and makes a production build |
| `.\dev prod` | Runs the production version. http://localhost:8080 |
| `.\dev shell` | Opens a terminal in the running container |

The app has no database or volumes, so `down` loses nothing.

## 9. Planned folder structure

```
Christmas/
  plan.md
  Dockerfile
  compose.yaml
  .dockerignore
  .gitignore
  .gitattributes
  dev.bat
  nginx.conf
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  src/
    index.html
    main.ts
    fonts/
    core/        loop, scroll, saved state, reduced motion
    styles/      tokens, base
    sections/    window, tree, baking, cards, bells, midnight, morning
    three/       renderer, tree scene
```

## 10. Steps

- [x] 0. Research and this plan
- [ ] 1. Mohammed agrees the concept and the open questions (stack agreed)
- [x] 2. Docker setup and an empty page that runs
- [ ] 3. Design tokens, type, toolbar, scroll and clock
- [ ] 4. Section 1, the window. Mohammed reviews the look before the rest is built
- [ ] 5. Section 2, the tree
- [ ] 6. Section 7, the morning
- [ ] 7. Section 4, the cards
- [ ] 8. Section 3, baking
- [ ] 9. Section 5, the bells
- [ ] 10. Section 6, midnight
- [ ] 11. Keyboard, touch, reduced motion, small screens
- [ ] 12. Performance measurements and slop review
- [ ] 13. Production image

Sections 1, 2 and 7 come first because together they already make a complete, smaller page.

## 11. Decisions

| Date | Decision | By |
|---|---|---|
| 24 Dec 2026 | Project rules in section 1 | Mohammed |
| 24 Dec 2026 | Stack: Vite + TypeScript, no framework | Mohammed |
| 24 Dec 2026 | `dev.bat` holds all Docker commands | Mohammed |
| Open | Concept and section list | |

## 12. Sources

- Apple: [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Color](https://developer.apple.com/design/human-interface-guidelines/color), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [WWDC25 design system session](https://developer.apple.com/videos/play/wwdc2025/356/)
- Version 27 changes: [Cult of Mac](https://www.cultofmac.com/news/liquid-glass-changes-ios-27-macos-27), [Liquid Glass Design](https://liquidglassdesign.com/blog/ios-27-liquid-glass-changes)
- Libraries: [Anime.js](https://animejs.com/), [Motion](https://motion.dev/) and its [performance guide](https://motion.dev/docs/performance), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger), [GSAP licence](https://gsap.com/community/standard-license/), [Lenis](https://github.com/darkroomengineering/lenis), [Three.js](https://threejs.org/), [renderer discussion](https://discourse.threejs.org/t/understanding-about-webgpurenderer/86635)
- AI slop: [Supercharge Design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design), [925 Studios](https://www.925studios.co/blog/ai-slop-web-design-guide)
- Sizes were measured on 24 December 2026 by bundling each library with esbuild and gzip.
