# Blackglass

**Dead Air** opens in Manila in 2030. A stolen phone, a familiar voice and a payment draft pull you into a family emergency. All contacts, payments and assistant actions are simulated. Progress stays in this browser.

Run `npm ci` and `npm run dev`, then open the URL printed by Vite. Choose **How to play** for a quick introduction, preview the recording or **Pick up phone**. Open **All games** for the activity library, grouped by stories, skills and AI concepts. **Radio desk** opens the original monitor, directory, tape archive and logbook. Keys 1–5 tune to the directory stations, 6 opens the tapes and Escape returns to the episode menu or exits monitor zoom.

The monitor uses hash navigation so shared links and refreshes work on GitHub Pages. The room paintings in `public/desk*.webp` are original AI-generated artwork. When changing either composition, check the corresponding screen and device coordinates in `src/app/pages/desk.css`.

The club investigation lets you compare a forwarded post with a saved page, check with a contact and decide what to send to the group. A last request at breakfast tests the same habit in a different situation. See the [route checks](docs/work/dead-air-second-ask.md) for spoilers and the [playtest guide](docs/work/dead-air-pacing.md) for observation instructions.

During play, **Story so far** shows the current question, a shortcut back to the relevant app and a chapter history. The guide is also visible beside the phone on desktop. At breakfast, **Replay the evidence** shows the illustrated timeline for your choices. Return to **My decisions** from the episode menu after finishing. Answering the radio desk phone after completion opens the saved ending. Starting a replay replaces the saved run.

## Branching storyboard

Choose **Storyboard** on the cover or open `#storyboard`. This tool contains spoilers. The three columns show the episode’s major choices and where they converge. Trace the current save, compare three sample runs or print the map. Highlighted steps belong to the selected run. Dashed steps can be skipped. Selecting an unvisited step opens an example path to it. **Inspect this route** lists the choices possible from that exact history. Jump to a checkpoint, select a past event to rewind, or follow a branch to see where it leads. Copy the URL to share a specific route. **Play from here** starts an isolated test at the selected scene. Exit to the storyboard to inspect the resulting route. On mobile use **Story so far → Storyboard**. Refreshing a test returns to the starting checkpoint.

The [printable storyboard](docs/work/dead-air-routes.pdf) traces three runs on separate A4 sheets. Regenerate it with `node scripts/print-storyboard.mjs` after the production build. The [plot and continuity notes](docs/work/dead-air-story-map.md) describe what each person knows. The scene inspector reads the event graph and applies the handset’s conditions, including consecutive events committed by one choice and earlier evidence saved without changing the current scene. Keep `src/dead-air/branches.ts`, `map.ts` and `guide.ts` aligned with new choices. The graph tests check for dead ends. The Chromium walkthrough checks whether the blocked thread actually exposes a usable next action.

## Working on the episode

- The episode runs in the shared glassOS device frame. Its lock-screen notifications, calls and app state live in `src/dead-air/phone.ts` and `Handset.tsx`. The voice, payment, contact and reporting interactions are simulations.
- Edit event transitions and decision feedback in `src/dead-air/story.ts`. Keep scene IDs stable for returning players. Saves contain the visited IDs and are validated against the available choices.
- Add interactive evidence in `Evidence.tsx`. Keep the text path playable without sound. The voice note uses the existing synthetic recording documented in `play/blackglass-phones/voice/PROVENANCE.md`.
- The cover, family photo, badminton court, sewing room and breakfast scenes use original AI-generated cut-paper illustrations in `public/paper-*.webp`. The scene setting selects the background and soundscape. Ambient audio is opt-in.
- Run `npm test` for story transitions and save restoration, then `npm run build` and `npm run check:story` for desktop and mobile Chromium playthroughs plus the independent phone-warning route. The latter needs a Playwright-compatible Chromium installation. Set `STORY_SHOTS` to retain scene screenshots.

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

The built site is a PWA (offline after first visit) and deploys to GitHub Pages via `bash scripts/deploy.sh` (`dist/` force-pushed to the `gh-pages` branch). GitHub Actions is a manual-only test-and-build check (`.github/workflows/ci.yml`) — no automatic runs on push. Legacy apps ship verbatim into `dist/legacy/` and are embedded from the hub.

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
