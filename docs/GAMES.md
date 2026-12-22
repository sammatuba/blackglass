# What's in Blackglass

One family, one inbox. You're Bunso, the youngest of three sisters in Manila, and Tita to everyone else. The plan and the canon are in [`docs/work/one-family.md`](work/one-family.md). The design of each exercise is in [`craft/family/briefs.md`](../craft/family/briefs.md).

There is no registry file. The menu is the list of threads in `src/family/threads.ts`, and the routes are in `src/App.tsx`. Keep this page in step with those two.

## Playable now

| Name | Route | Who needs you | What you do | What stays with you | Code |
|---|---|---|---|---|---|
| **Dead Air** | `/` | Renz | Answer the same call twice. The first time it's a lie, the second time it's him | Ask who can go and see him | `src/dead-air/` |
| **Messages** | `/messages` | Everyone | Open a thread. Their last message is your progress | | `src/family/Inbox.tsx` |
| **Legit Ba ’To?** | `/legit` | Ate Merly | Answer a day of forwards while people wait on you | Check by a road the message didn't give you, and let the real ones through | `src/family/legit/` |
| **May Source Ba?** | `/sources` | Renz | Save a report before 8 AM | Open the source. Asking the machine again isn't checking | `src/family/sources/` |
| **Sabi ng App** | `/app-says` | Ate Lina | Follow, check or ignore an assistant for a week | Ask what it could possibly know, and what happens if it's wrong | `src/family/app-says/` |
| **Denied** | `/denied` | Joel | Change one answer at a time until the app says yes | When a machine says no, change one thing, then find a person | `src/family/denied/` |
| **Sino’ng Nag-post?** | `/look` | Maya | Look closely at a picture, or ask where it came from | Looking finds some of them. Asking finds them all | `src/family/look/` |
| **Barangay Meeting** | `/barangay` | Kap | Choose the conditions, then live with them for a month | Ask who can say "mali", and who has to listen | `src/family/barangay/` |
| **One in a Thousand** | `/glassbox/one-in-a-thousand` | ••7012, by mistake | Run the caller's numbers | Why they'll call again | `src/games/glassbox/` |
| **The Feed Dial** | `/glassbox/the-feed-dial` | Bea | Turn the feed's dials | What it's paid to show you | `src/games/glassbox/` |
| **The other phones** | `/blackglass` | The family group | Hold ten phones over four nights | Nobody could see it from one phone | `src/games/blackglass/` |
| **For groups and classrooms** | `/groups` | Teachers, parents | Print it, play one, talk | A family plan for the fridge | `src/family/groups/` |

Nothing in the story links to `/groups`, because the link made it smell of school (an AI first-time player and a reviewer both said so). Give group leaders the address.

## Behind old links only

The first versions still open at `/legacy/<app>` and ship word for word from `play/`. They aren't in Messages.

| App | Replaced by |
|---|---|
| `blackglass-phones` | The other phones |
| `blackglass` (Maya's Story) | Nothing. A long read, still worth keeping |
| `human-in-the-loop` | Sabi ng App |
| `bias-bounty-lite` | Denied |
| `hallucination-hunt` | May Source Ba? |
| `risk-assessment-protocol` | Barangay Meeting |

`/scam-radar` now opens Legit Ba ’To?, `/tell-exam` opens Sino’ng Nag-post?, and `/library` opens Messages. The code for Scam Radar, Tell Exam, the radio desk and the forms version of Dead Air is in git before December 23, 2026.

## Rules for adding one

1. Someone in the family needs something, and it's a thread before it's a game.
2. One thing to put your hands on. No how-to, no score, no lesson on the screen.
3. Every choice is something a sensible, loving person might do. Refusing something real has a price too.
4. What you did comes back as something that happened to them.
5. The model is a pure file with tests. The screen is a separate file.
6. It plays to the end in `node scripts/family-smoke.mjs <id>`.
7. Content obeys `world/guardrails.md`: fictional brands and numbers, never a usable scam script.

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
