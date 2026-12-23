# Blackglass

A family in Manila, 2030. Someone calls with your nephew's voice, and it isn't him. Eleven days later the same voice calls again, and it is.

**Dead Air** is that story, played on a phone in about twelve minutes. After it, your **Messages** fill up with people who need you: a sister who no longer trusts anything, a report due at eight with six footnotes nobody opened, an app that keeps saying no. Each one takes about five minutes and leaves one habit you could use tonight.

Everything is simulated. Nothing here calls, texts or pays anyone real. There are no accounts, and progress stays in this browser.

## Run it

```bash
npm ci
npm run dev      # then open the address it prints
npm test         # the stories and models
npm run build    # to dist/
```

With a build running (`npm run preview`), the browser checks play everything the way a person would:

```bash
STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/calls-smoke.mjs     # Dead Air, every scene
STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/family-smoke.mjs    # everything in Messages, to its end
```

On a busy computer add `JOBS=2`. `KEYS=1` plays by keyboard only, `LEAVE=1` keeps closing the page and coming back, and `SHOTS=<folder>` keeps a picture of each screen. `bash scripts/smoke-suite.sh` serves the build and runs both.

The site is a PWA (it works offline after the first visit) and goes to GitHub Pages with `bash scripts/deploy.sh`. Actions is a manual check only.

## Where things are

```
src/dead-air/        the story. calls/story.ts is the plot, calls/talk.ts is every conversation
src/family/          Messages, the six exercises, and the page for groups
src/games/           the other phones, One in a Thousand, The Feed Dial
src/engine/          the phone itself
play/                the first versions, frozen. Old /legacy links open them
craft/ world/ research/   the writing, the boundaries, what we know
docs/                what's in it, the plan, the assets
```

## Read next

- [`docs/work/one-family.md`](docs/work/one-family.md): the plan, the canon, and the rules every piece follows
- [`docs/GAMES.md`](docs/GAMES.md): what's playable and how to add one
- [`craft/dead-air/treatment.md`](craft/dead-air/treatment.md): the story behind the story
- [`docs/ASSETS.md`](docs/ASSETS.md): where every picture and voice came from
- [`world/guardrails.md`](world/guardrails.md): show deception, never enable it
- [`CLAUDE.md`](CLAUDE.md): how to work on this

Made by [Sam Matuba](https://sammatuba.com).
