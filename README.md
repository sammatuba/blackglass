# Blackglass

**Dead Air** opens in Manila in 2030. A stolen phone, a familiar voice and a payment draft pull you into a family emergency. All contacts, payments and assistant actions are simulated. Progress stays in this browser.

Run `npm ci` and `npm run dev`, then open the URL printed by Vite. The app opens at a radio desk. Pick up the phone to enter Dead Air or use the monitor to browse the directory, tape archive and logbook. Keys 1–5 tune to the directory stations, 6 opens the tapes and Escape returns to the main channel or exits monitor zoom.

The monitor uses hash navigation so readers can share a link to a panel. The room paintings in `public/desk*.webp` are original AI-generated artwork. When changing either composition, check the corresponding screen and device coordinates in `src/app/pages/desk.css`.

## Working on the episode

- The episode runs in the shared glassOS device frame. Its lock-screen notifications, calls and app state live in `src/dead-air/phone.ts` and `Handset.tsx`. The voice, payment, contact and reporting interactions are simulations.
- Edit event transitions and decision feedback in `src/dead-air/story.ts`. Keep scene IDs stable for returning players. Saves contain the visited IDs and are validated against the available choices.
- Add interactive evidence in `Evidence.tsx`. Keep the text path playable without sound. The voice note uses the existing synthetic recording documented in `play/blackglass-phones/voice/PROVENANCE.md`.
- The street, badminton court, sewing room and breakfast scenes use original AI-generated illustrations. The scene setting selects the background and soundscape. Three.js adds rain when WebGL2 and motion are available. Ambient audio is opt-in.
- Run `npm test` for all branches, then `npm run build` and `npm run check:story` for two Chromium playthroughs. The latter needs a Playwright-compatible Chromium installation. Set `STORY_SHOTS` to retain title screenshots.

## Library

A suite of gamified, web-native learning experiences about AI safety, scam-readiness, and cyber-security — for the general public, culturally grounded in the Philippines, playable everywhere.

## Three Pillars, One Mission

Knowledge alone doesn't survive contact with a confident voice on the phone. Experience alone doesn't generalize. Concepts alone don't feel like anything. The pillars compound:

**PLAY — Story.** *BLACKGLASS*, the phone-anthology: Rashomon-structured interactive fiction where you live AI-powered deception from inside different family members' phones — and each phone is itself a different way of being fooled. Four anchors: clickbait in the family group chat, a voice-cloned distress call, a deepfake celebrity endorsement, and five weeks inside an algorithmic feed.

**TRAIN — Skills.** *Scam Radar*, the scam-readiness trainer: judge a live feed of messages (Scam / Legit / Verify first), then investigate narrative case files — inspect artifacts, gather clues, choose responses, live the consequences. Builds the reflexes: pause, verify through official channels, hang up, report, protect your family.

**LEARN — Mechanisms.** *Glassbox*, the explorable series: short, tinkerable models behind the stories. **01 · One in a Thousand** puts the scam economy on the table — change reach, cost, and conversion, then find the one lever that changes the business. The four legacy literacy games remain playable on the reference shelf:

- **Human-in-the-Loop** (v1.3) — when should humans override AI decisions?
- **Bias Bounty** (v1.1) — find hidden unfairness in AI systems
- **Hallucination Hunt** — detect fabricated facts in AI output
- **Risk Assessment Protocol** (v1.1) — map, measure, manage AI risks (NIST RMF)

Framework alignment: UNESCO AI Competency Framework, OECD AI Principles, NIST AI RMF, EU AI Act, Council of Europe.

## Structure

```
research/    what we know (frameworks, pedagogy, analysis)
world/       what we imagine (creative guardrails, ethical boundaries)
craft/       what we write and design (scene dossiers, drafts, handoffs)
play/        legacy vanilla apps (the anthology, Maya's Story, 4 literacy games)
src/         the platform (hub, shared engine, new games)
docs/        vision, game inventory, asset sources
archive/     what came before
```

## Running

**Legacy apps** (`play/*`): open any `index.html` in a browser. Zero dependencies, works via `file://`.

**Platform** (`src/`):

```bash
npm install
npm run dev      # dev server
npm run build    # production build → dist/
```

Cloudflare Workers serves https://blackglass.sammatuba.com/ from `dist/`. Build for the root path with `WORKERS_CI=true npm run build`. Run `npm test`, `npm run assets:budget` and `WORKERS_CI=true npm run check:story`. GitHub Actions is disabled.

Start `npx wrangler dev --local --port 8787` and run `node scripts/check-offline.mjs` in a second terminal. The check needs Chromium. It exercises the headers, offline app routes and embedded games. Large media downloads on first use. The [credits](public/CREDITS.txt) and reuse terms remain available offline.

Check the bundle with `npx wrangler deploy --dry-run`. An approved release uses `npx wrangler deploy`. The older GitHub Pages build uses a different base path.

## Docs

- [`docs/VISION.md`](docs/VISION.md) — the three-pillar vision and principles
- [`docs/GLASSBOX.md`](docs/GLASSBOX.md) — the explorable format and the One in a Thousand design record
- [`docs/GAMES.md`](docs/GAMES.md) — the full game inventory and idea backlog
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phases; Phase 4 = glassOS, the found-phone premium pass
- [`docs/ASSETS.md`](docs/ASSETS.md) — asset sources and rules (Kitbitz CC0 catalog, Gemini diegetic pipeline)
- [`CLAUDE.md`](CLAUDE.md) — working conventions for agents and collaborators
- [`world/guardrails.md`](world/guardrails.md) — ethical boundaries: depict deception, never enable it

## Tech

Platform: Vite + React + TypeScript + Tailwind v4, PWA, optional lazy-loaded Three.js. Legacy apps: vanilla HTML/CSS/JS, frozen. Shared state convention: `cgAI_` localStorage prefix. No accounts, no tracking — progress stays in your browser.

Made by [Sam Matuba](https://sammatuba.com).

## Credit and reuse

Links, reviews and short credited quotes are welcome. See the [reuse terms](LICENSE) before using original code or design assets.
