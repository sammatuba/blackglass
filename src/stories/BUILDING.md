# Building a story's screen

Read, in this order: `docs/work/short-stories.md`, `tell.ts`, `useTale.ts`, `room.tsx`, `night.css`, `sound.ts`, then your story's `story.ts` from top to bottom, comments too. Look at `src/tower/` to see the world it sits in.

**What's yours:** everything in your story's folder except `story.ts` and its tests. Replace the stub `index.tsx`. Don't touch anything outside the folder. If the shared frame can't do what you need, say so in your report instead of changing it.

**The words aren't finished.** Dialogue in `story.ts` is still being edited while you work. Never copy a line into your code, and never test for one. Key things off `k`, `who`, `as`, ids and the view.

**How it's wired**
- `useTale(id, tale, start, {running})` keeps time and place. `log` is every line so far, `view` is how things stand, `asks` is what can be picked now, `pick(id)` picks it, `hurry()` skips a wait somebody has finished reading, `over` means it's finished, `again()` starts it over.
- Wrap everything in `<Story id over again>`. It gives you the bar at the top, English on and off, and the ending. Your content is its children and fills `.rm-body`.
- `<Panes options={asks} onPick={pick}/>` draws the answers. You may lay out or draw answers your own way if the story calls for it, but **if it's lit you can touch it, and if you can touch it it's lit**, everywhere.
- White is something you say, amber is something you do. Pass `warm={o=>o.as==='do'}`.
- The English under a line has class `en`, so the switch can hide it. `<Words tl en/>` does that.
- Sound: `useRoomTone(file, level)`, `hit(file)`, `useVoice(file, key)`. Files are in `public/sound`: tones `city hub bank office party street lobby laundry lola desk bus`; music `ballad novelty precy`; single sounds `switch pen number notes bell score shutter ringtone supper tear chicken coin short`. Some may not have arrived yet. A missing file must never break or stall anything.

**What it has to be**
- Show, don't state. No explaining text, no how-to, no captions about what's going on, no score, no moral. If somebody wouldn't know what to do next, change the thing, don't label it.
- One clear next thing at every moment. Nobody should ever wonder if it froze, except in the silences the script writes on purpose, and even then something in the room is still moving.
- The room is the one in the window: same walls, same light, flat shapes, black bars, no blur. `docs/work/short-stories.md` has the rules under "The rooms", and `scenes.tsx` exports the walls (`light`), faces and hands.
- No cream paper, no terracotta and teal, no serif display type, no glassy gradients, no rounded cards with soft shadows, no emoji as decoration. This is Manila at night: tube light, wet street, aircon drip, cheap plastic, ballpen. Draw things in SVG, CSS or canvas. Give people posture and clothes, not avatar busts.
- 320, 390 and 1280 px wide, and a short 1280x640 window: nothing cut off, nothing overlapping, no sideways scroll, the answers always reachable. The page itself never scrolls, only parts of it.
- A phone on its side, 844x390, which is also a laptop zoomed to 200% (640x400): what's said goes on one side and your answers on the other. If the last thing said can't be read whole, it isn't done. Two layouts must never both apply at some height in between.
- Works by keyboard alone. New lines are announced (`role="log"`, `aria-live="polite"`), decoration is `aria-hidden`. Nothing tappable under 44 px, nothing readable under 12 px, text contrast at least 4.5:1. With reduced motion everything still happens, it just doesn't move. With the sound off nothing is lost.
- Your stylesheet only reaches your own page, so class names can be as plain as you like. The build does that (`css-at-home.ts`), by the folder the file is in. Animation names are still shared by everybody: start yours with your own two letters.
- The building loads every page while somebody looks at it, so the browser checks come in through it (`scripts/front-door.mjs`). `DIRECT=1` opens the address instead.
- Small. No new packages. Keep it to a few files, short comments, in the style of the code around it: compact, plain names, comments that say why in everyday words.

**Checking it.** A dev server is already running at http://127.0.0.1:5199/blackglass/. Don't start another, and don't stop it. Drive it with playwright-core from a script in your scratch folder (`createRequire('/home/sammatuba/projects/ps/blackglass/')`). `localStorage.cgAI_glassos_pace = 8` makes waits eight times shorter. Play it to the end at least six times picking at random, with every ending reached at least once, and look at your own screenshots of every kind of moment at every size, then fix what's ugly. Run axe-core on several moments. Run `npx tsc --noEmit` and `npx vitest run src/stories`. Close every browser you open. Never run git, never install anything, never leave a process running.

**Type.** Archivo for the interface. For things in the world, already installed: `@fontsource/reenie-beanie`, `@fontsource/covered-by-your-grace`, `@fontsource/patrick-hand`. Import only what you use, in your own folder.

**One link between two stories.** On 3 February in *Mahal* the player picks who to be in a group chat. *Mahal* writes that id (`Joy`, `Len`, `Mark` or `Bernie`) to `localStorage.cgAI_vip7`. *Kulang* reads it once when it opens (`Joy`, `Sis Len`, `Kuya Mark`, `Bernie`; `Joy` if there's nothing there or storage is closed).
