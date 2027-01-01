# Blackglass

One tower in Manila, nine in the evening. Most of its windows are dark. Behind each one that's still lit is a short story about a different way of being fooled.

In **Dead Air** the same call comes twice: the first time it's a lie, and the second time it's really your nephew. In **Kulang** an app pays you for grabbing orders, and you're always a little short. In **Turnover** one flat has been rented to five people, and you're the guard in the lobby. The stories don't connect, apart from a cameo here and there. The Santos family's six exercises, two models you can take apart and ten phones on a kitchen table each have a window too.

Play it at https://blackglass.sammatuba.com/.

Everything is simulated. Nothing here calls, texts or pays anyone real. There are no accounts, and progress stays in this browser.

## Run it

```bash
npm ci
npm run dev      # then open the address it prints
npm test         # the stories and models
npm run build    # to dist/
```

With a build running, `bash scripts/smoke-suite.sh` plays everything the way a person would, coming in through the building. To run one check at a time, start `npm run preview` and use:

```bash
STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/calls-smoke.mjs     # Dead Air, every scene
STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/family-smoke.mjs    # every other window, to its end
```

On a busy computer add `JOBS=2`. `KEYS=1` plays by keyboard only, `LEAVE=1` keeps closing the page and coming back, and `SHOTS=<folder>` keeps a picture of each screen.

## Put it online

It goes to two places, and each needs its own build, because the address is part of it. Neither happens by itself: GitHub Actions is a manual check only. Deploy from a clean checkout of a commit, since both build whatever is in the folder.

- **https://blackglass.sammatuba.com/** is a Cloudflare Worker that serves `dist/`. Run `WORKERS_CI=true npm run build`, then `npx wrangler deploy`. Before that, `npx wrangler dev --local --port 8787` serves the same build with its real headers, and `node scripts/check-offline.mjs` checks them, the older games and playing offline.
- **https://sammatuba.github.io/blackglass/** is GitHub Pages. Run `bash scripts/deploy.sh`.

It's a PWA, so it works offline after the first visit.

## Where things are

```
src/tower/           the building, and what's behind each window
src/stories/         the seven newer stories, and how a story runs
src/dead-air/        calls/story.ts is the plot, calls/talk.ts is every conversation
src/family/          the six exercises, and the page for groups
src/games/           the ten phones, One in a Thousand, The Feed Dial
src/engine/          the phone itself
play/                the first versions, frozen. Old /legacy links open them
craft/ world/ research/   the writing, the boundaries, what we know
docs/                what's in it, the plan, the assets
```

## Read next

- [`docs/work/short-stories.md`](docs/work/short-stories.md): the plan, the writing laws and the look
- [`src/stories/BUILDING.md`](src/stories/BUILDING.md): how to build a story's screens
- [`research/true-accounts.md`](research/true-accounts.md): what really happened to people, behind each story
- [`docs/work/one-family.md`](docs/work/one-family.md): who the Santos family are
- [`docs/GAMES.md`](docs/GAMES.md): what's playable and how to add one
- [`docs/ASSETS.md`](docs/ASSETS.md): where every picture, voice and sound came from
- [`world/guardrails.md`](world/guardrails.md): show deception, never enable it
- [`CLAUDE.md`](CLAUDE.md): how to work on this

Made by [Sam Matuba](https://sammatuba.com).

## Credit and reuse

Links, reviews and short credited quotes are welcome. See the [credits](public/CREDITS.txt), and the [reuse terms](LICENSE) before using original code or design assets.
