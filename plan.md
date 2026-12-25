# Christmas page: plan

Last updated: 24 December 2026
Status: **live at https://mokraizem-christmas.vercel.app. All text is final unless Mohammed changes it.**

## 1. Project rules

1. No git commands are run by Claude. After each step, Mohammed gets the commands to run.
2. Plan and stack are agreed before anything is built. This file stays up to date.
3. Cards, spacing and borders follow Apple's current design system (section 5).
4. Every section responds to the mouse: click, hover, double click, drag and so on (section 4).
5. Docker is the only environment. Node, npm and the server run in containers, never on the PC itself.
6. Anime.js, Motion, GSAP, Lenis and Three.js are all used, each where it fits best (section 3).
7. Nothing on the page may look or read like AI slop (section 6).

## 2. Concept

**One house, from 4:40 pm on Christmas Eve to 7:00 on Christmas morning.** Scrolling moves the clock. Each section is a moment in that evening with something to do in it, and what the visitor does is kept: the ornaments they hang are still on the tree the next morning.

Approved by Mohammed on 24 December 2026, with one addition: a fully dark section between the first and second, where a tree lights up while scrolling and "Merry Christmas" appears.

Assumed, easy to change:

- English, for family and friends.
- Sound is on by default (asked for by Mohammed). Browsers keep a page silent until the first click or key press, so the page shows a yellow "Play the music" button and starts at the first click anywhere. Turning it off is remembered.

The page speaks to possible clients since 25 December 2026. The gift message and the five card messages invite them to sign a contract with Mohammed, and were written by Claude at Mohammed's request. They offer websites and web apps, as shown by Mohammed's public GitHub projects. The note in the gift links to email, phone and GitHub, and every opened card shows the email address. All text and the contact details are in `src/content.ts`.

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
| 1 | 4:40 pm | A frosted window over the street | **Drag** wipes the frost. **Click** a street lamp. **Hold** breathes fog back. **Double click** the sill to knock the snow off | Canvas 2D, Anime.js |
| 2 | 5:00 pm | The town square, fully dark. Scrolling lights the tree from the bottom up, then the star, then the "Merry Christmas" sign | **Move** carries a lantern in the dark. **Drag** turns the tree. **Click** sends a new colour round the lights. **Double click** runs the lights again. **Click** a letter to switch it | Three.js, GSAP for the scroll, Anime.js for the lights |
| 3 | 5:30 pm | The tree at home and a box of ornaments | **Drag** ornaments onto the tree, or move ones already there. **Drag** empty space to turn it. **Click** a bulb. **Double click** an ornament to spin it | Three.js, Motion, Anime.js |
| 4 | 7:00 pm | Baking | **Click** the dough to cut. **Drag** over a biscuit to ice it. **Click** the band of the bag for another colour. **Double click** to take a bite. **Hover** or **click** the rolling pin | Anime.js |
| 5 | 8:30 pm | Cards hung on a string | **Hover** swings a card. **Drag** slides it. **Double click** opens it | Motion |
| 6 | 10:00 pm | Eight bells | **Hover** nudges, harder when faster. **Click** or keys 1 to 8 ring. **Double click** the beam replays | Motion, Web Audio |
| 7 | 11:55 pm | The house going to sleep | **Drag** the red hand, the same as scrolling. **Hover** a window to light it. **Double click** the moon at midnight to strike twelve | GSAP timeline, driven through Lenis |
| 8 | 7:00 am | The same tree in daylight, with one gift | **Click** "Open the gift", or **drag** the ribbon and **click** the lid. The tag says "To Client", the note inside invites them to work together and has email, phone and GitHub links. **Double click** the paper. **Drag** the tree to turn it | Three.js, Motion, Anime.js |

### What moves by itself

Added after the first review: the sections stood still until they were touched.

| # | Movement | Music (made in the browser, no sound files) |
|---|---|---|
| 1 | The mitten writes the title, then wipes the glass. Snow, and a truck bringing a tree home. Scrolling walks up to the glass | We Wish You a Merry Christmas |
| 2 | Snow, twinkling lights, the tree turns, letters jump as they light | O Christmas Tree |
| 3 | The box slides in, toys bob, the tree sways and twinkles | Deck the Halls |
| 4 | The tray slides in and steams, the pin rolls the dough, the cutter rocks | Jingle Bells |
| 5 | Cards are pulled in along the string and swing in the draught | We Wish You a Merry Christmas |
| 6 | The bells are let down and play the opening once by themselves | None: the visitor plays |
| 7 | Second hand, twinkling stars, a sleigh across the moon, snow from midnight | Silent Night, and the clock ticks |
| 8 | Dust in the sunlight, the present hops, the tree sways | Joy to the World |

All carols are traditional or from the 19th century, out of copyright. The things on the page also have their own small sounds.

Replaying the bells is a double click on the beam, not on a bell, because "Jingle Bells" needs the same bell three times in a row.

Rules for all sections:

- Each action has a visible cue in the scene, such as a clear patch already wiped in the frost. No instruction badges.
- Double click is always an extra. Nothing essential hides behind it.
- Everything also works by touch and by keyboard. Apple asks for a simple alternative to every gesture.
- On a phone one tap opens a card, and the other double clicks are double taps, paired up in `Scene.twice`. iPhone browsers do not send `dblclick` dependably. The captions say "tap" there.
- Touch is tested in WebKit, the engine of Safari on the iPhone, not only in Chromium.
- Hung ornaments are saved in the browser and used again in section 8.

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
| Rows of matching icon cards | Cards exist in section 5 only, as real greeting cards in different sizes |
| Glass as decoration | Glass on the toolbar only |
| The same fade-in everywhere | No scroll fade-ins. Things move because of a hand, the clock or a physical cause |
| Emoji, sparkles, stock or AI pictures | Drawn SVG and modelled objects made for this page |
| Vague copy, invented quotes | Short, plain lines. Messages come from Mohammed or are written at Mohammed's request |

Two rules pull against this one:

- **Apple's glass** can become decorative blur, so it is limited to one toolbar.
- **Five animation libraries** can become motion for its own sake. If removing an animation loses no information, response or part of the story, it is removed.

Check before each section is accepted: could this section belong to any other website? If yes, redo it.

Red on spruce green has a contrast of only 1.87:1, so red text never sits on green. The other text pairs in the palette measure 5.79:1 or higher.

## 7. Performance

- One loop: GSAP's ticker drives Lenis and the Three.js render. Lenis `autoRaf` stays off, or it would advance twice per frame.
- One WebGL context for sections 2, 3 and 8. Its picture is copied to a plain canvas in each section. It draws only when something changes and stops off screen. The trees now twinkle and turn, so they are drawn every frame while on screen.
- Each tree is one mesh and its bulbs are one instanced mesh. Pixel ratio is capped at 2.
- Page animations use `transform` and `opacity`. No animated blur, shadow or size.
- Each section starts when it comes near and is cleaned up when it leaves.
- `content-visibility` is not used around ScrollTrigger sections, because it breaks their position calculations.
- Fonts are served from the site itself, only the weights in use.
- Reduced motion is respected throughout. Lenis does it by default; the others are set up by us.

Measured on the finished build: 81 KB of JavaScript (gzipped) for the first section, under the 100 KB target. The 3D code is 152 KB with Anime.js included and is fetched in the background. Wheel-scrolling the whole page for 21 s used 7.5 s of script time, on a test machine without a graphics card. Frames per second still need a look on a real PC. Lenis is limited to 60 fps in Safari.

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

## 9. Folder structure

```
Christmas/
  plan.md
  Dockerfile, compose.yaml, nginx.conf, dev.bat
  package.json, package-lock.json, tsconfig.json, vite.config.ts
  src/
    index.html
    main.ts      list of sections, toolbar, clock
    content.ts   every word on the page
    core/        scroll, scene, saved state, sound, carols
    styles/      main.css
    fonts/       both typefaces and their licences
    art/         drawing helpers, houses, ornaments, card pictures
    three/       shared renderer, tree, 3D ornaments
    sections/    window, square, tree, baking, cards, bells, midnight, morning
    public/      icon
```

## 10. Steps

- [x] 0. Research and this plan
- [x] 1. Concept and design approved
- [x] 2. Docker setup
- [x] 3. Type, toolbar, scroll and clock
- [x] 4. All eight sections
- [x] 5. Keyboard, touch, reduced motion, phone and wide screens
- [x] 6. Production image built and tested
- [x] 7. Mohammed reviewed it on the PC
- [x] Online on Vercel. The project is linked to the GitHub repo, so each push to `main` updates the live page. Vercel builds it itself; Docker stays the only environment for local work
- [x] Movement and sound in every section
- [x] Name on the gift tag, "Open the gift" button, Mohammed's message inside
- [x] 8. Messages in `src/content.ts`

## 11. Decisions

| Date | Decision | By |
|---|---|---|
| 24 Dec 2026 | Project rules in section 1 | Mohammed |
| 24 Dec 2026 | Stack: Vite + TypeScript, no framework | Mohammed |
| 24 Dec 2026 | `dev.bat` holds all Docker commands | Mohammed |
| 24 Dec 2026 | Design approved, plus a dark section with a tree that lights on scroll and "Merry Christmas" | Mohammed |
| 24 Dec 2026 | More movement and sound | Mohammed |
| 24 Dec 2026 | The page ends on the gift. Its message is used word for word, red heart included. The name is never written in a commit message | Mohammed |
| 24 Dec 2026 | Published on Vercel as `mokraizem-christmas` | Mohammed |
| 25 Dec 2026 | The page is for possible clients: the tag says "To Client", new gift and card messages | Mohammed |
| 25 Dec 2026 | Contact by email, phone and GitHub, shown publicly on the page | Mohammed |

## 12. Sources

- Apple: [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Color](https://developer.apple.com/design/human-interface-guidelines/color), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [WWDC25 design system session](https://developer.apple.com/videos/play/wwdc2025/356/)
- Version 27 changes: [Cult of Mac](https://www.cultofmac.com/news/liquid-glass-changes-ios-27-macos-27), [Liquid Glass Design](https://liquidglassdesign.com/blog/ios-27-liquid-glass-changes)
- Libraries: [Anime.js](https://animejs.com/), [Motion](https://motion.dev/) and its [performance guide](https://motion.dev/docs/performance), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger), [GSAP licence](https://gsap.com/community/standard-license/), [Lenis](https://github.com/darkroomengineering/lenis), [Three.js](https://threejs.org/), [renderer discussion](https://discourse.threejs.org/t/understanding-about-webgpurenderer/86635)
- AI slop: [Supercharge Design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design), [925 Studios](https://www.925studios.co/blog/ai-slop-web-design-guide)
- Sizes were measured on 24 December 2026 by bundling each library with esbuild and gzip.
