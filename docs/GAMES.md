# What's in Blackglass

A building at night. Every window that's lit is a short story about a different way of being fooled, and the building is the only menu. The plan and the look are in [`docs/work/short-stories.md`](work/short-stories.md). The Santos family's canon is in [`docs/work/one-family.md`](work/one-family.md).

The list everything else reads is `src/tower/windows.ts`: each window's address, name and route, in the order somebody who keeps saying yes will read them. Routes are in `src/App.tsx`. Keep this page in step with those two.

## The stories

| Window | Name | Route | What it's about | What you hold | Code |
|---|---|---|---|---|---|
| 20C | **Dead Air** | `/dead-air` | a copied voice, twice | a phone | `src/dead-air/` |
| 3F | **Malamig** | `/malamig` | a job abroad | a videoke remote | `src/stories/malamig/` |
| Bank | **Susunod** | `/susunod` | a withdrawal under orders | a teller's counter | `src/stories/counter/` |
| 11A | **Alas-siyete** | `/alas-siyete` | a dead man's voice, used kindly | a call at seven every evening | `src/stories/siyete/` |
| 19F | **Mahal** | `/mahal` | love, from the inside | a work screen with a bad translator | `src/stories/mahal/` |
| Lobby | **Turnover** | `/turnover` | one flat rented to five people | a logbook | `src/stories/turnover/` |
| Mezzanine | **Kulang** | `/kulang` | paid tasks | an app that's fun to use | `src/stories/kulang/` |
| 15D | **Tuldok** | `/tuldok` | being taken for a machine | a paragraph | `src/stories/tuldok/` |

They don't depend on each other and can be read in any order. A door, a number or a noise from one turns up in another now and then. The one real link is *Mahal* to *Kulang*: what you typed as 2206 is said again in Rhea's group chat.

## The family

| Window | Who | Route | What you do | Code |
|---|---|---|---|---|
| 7B | Ate Merly | `/legit` | Do a shop's receipts while she keeps asking what's real | `src/family/legit/` |
| 9E | Renz | `/sources` | Pull at the footnotes of his report before 8 AM | `src/family/sources/` |
| 9E | Ate Lina | `/app-says` | Turn an app's advice over, four days running, or don't | `src/family/app-says/` |
| 5H | Joel | `/denied` | Get him back on the app that threw him off | `src/family/denied/` |
| 10B | Maya | `/look` | Look closely at six printouts, then try telling somebody | `src/family/look/` |
| Street | Kap. Boy | `/barangay` | Hold the stamp for a month | `src/family/barangay/` |
| 6D | Bea | `/glassbox/the-feed-dial` | Turn the one dial of her feed | `src/games/glassbox/` |
| 18F | Unknown number | `/glassbox/one-in-a-thousand` | Pull at the sheet of somebody who thinks you're his boss | `src/games/glassbox/` |
| 7B | Ten phones | `/blackglass` | Read ten phones from four days, late at night | `src/games/blackglass/` |
| 2F | For a group | `/groups` | A page for a class, a parish or a barangay | `src/family/groups/` |

`/messages` and `/library` go to the building. So do addresses that don't exist.

## Behind old links only

The first versions still open at `/legacy/<app>` and ship word for word from `play/`. No window leads to them.

| App | Replaced by |
|---|---|
| `blackglass-phones` | Ten phones |
| `blackglass` (Maya's Story) | Nothing. A long read, still worth keeping |
| `human-in-the-loop` | Ate Lina |
| `bias-bounty-lite` | Joel |
| `hallucination-hunt` | Renz |
| `risk-assessment-protocol` | Kap. Boy |

`/scam-radar` opens Ate Merly and `/tell-exam` opens Maya. The Messages menu, Scam Radar, Tell Exam, the radio desk and the first Dead Air are in git: Messages before 1 January 2027, the rest before 23 December 2026.

## Adding a story

1. Start from something that happened to somebody. `research/true-accounts.md` is where ours came from.
2. Write `story.ts` first: a generator that yields lines, scenes and questions (`src/stories/tell.ts`). `src/stories/all.test.ts` walks every way through it and fails on a dead end.
3. Then find what it's held in. No two stories use the same thing, and none of them is a chat with buttons under it.
4. Add its window in `src/tower/windows.ts` and draw what's behind it in `src/tower/scenes.tsx`. That drawing is also the room the story happens in, so mark the parts the story draws for itself with `data-part`.
5. `src/stories/BUILDING.md` has the frame, the sound and the checks.
6. It plays to its end in `node scripts/family-smoke.mjs <id>`.
7. It obeys `world/guardrails.md`: made-up brands and numbers, and nothing anybody could use.

## Idea backlog (from `research/card-game-brainstorming.md`)

Evaluated but unbuilt concepts, kept visible as roadmap seeds:

- **TRAINING DAY** — deck-builder about preparing people (not systems) for AI encounters.
- **THE BLACK BOX** — simulation of a model's inner life; peek inside without illusions.
- **DEEPFAKE DETECTIVE** — social deduction: who at the table is synthetic?
- **DECISION BOUNDARY** — tile-laying where every placement encodes a policy choice.
- **ACCOUNTABILITY CHAIN** — trace a harm backwards through its human decisions.
- **ALGORITHMIC SOCIETY** — society-scale simulation of recommender feedback loops.
- **THE OVERSIGHT COMMITTEE** — negotiation game about auditing under uncertainty.
- **AI LITERACY QUEST** — narrative campaign stitching all the literacy skills together.
- **PROMPT WARS** — adversarial prompt-crafting duel.
- **SYNTHETIC TRUST** — relationship-building game where one participant may be AI.

Mechanic innovations worth carrying into any port: probabilistic dice+cards, transparent overlay cards, journal-legacy, ARG real-world integration.
