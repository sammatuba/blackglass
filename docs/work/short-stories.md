# One building at night

*Started 1 January 2027. Replaces the shape in `one-family.md`; the family and their canon stay.*

Blackglass is a set of short stories about different ways of being fooled. They all happen in or around one tower in Manila. Nobody has to know anybody. If you've read two of them you'll recognise a door, a noise or a number now and then, and that's all the connection there is.

## The building

The front page is the tower itself, seen from across the street. Windows come on, spell the name, and go to sleep. The ones that stay lit are stories. You scroll from the sky down to the street, and everything in Blackglass is behind a window somewhere.

The sky is how far you've got. It's nine in the evening when you arrive and it gets lighter with every story you finish. Nothing says so.

One rule covers the whole interface: **if it's lit, you can touch it.** Talk happens on dark glass. Your answers are lit panes. So are the things on the table.

## The stories

| Where | Title | What it's about | You are | It's told as |
|---|---|---|---|---|
| 20C | Dead Air | a copied voice | Tita | phone calls |
| 19F | Mahal | love, from the inside | 2206, who types to her | a work screen, read by a bad translator |
| Bank, ground floor | Susunod | a withdrawal under orders | the teller | a queue, then a form five months later |
| 3F | Malamig | a job abroad | the brother in charge of the ice | a videoke screen |
| Lobby | Turnover | a flat rented to five people | the guard | a logbook |
| Laundry, mezzanine | Kulang | paid tasks | Rhea | an app that's fun to use |
| 11A | Alas-siyete | a dead man's voice, used kindly | the one who types what he says | a call at seven every evening |
| 15D | Tuldok | being taken for a machine | a copywriter | a paragraph you can break |

The family's exercises, the two explorables and the other phones keep their pages. Each has a window.

### When

2030 is the family's year. Everything new happens in the following few months.

- Friday 30 August 2030: the payday queue in *Susunod*. The form is Thursday 30 January 2031.
- Monday 13 January to Tuesday 11 February 2031: *Mahal*. On Monday 3 February, 2206 fills in for 1874 in a group chat.
- Saturday 25 January 2031: the party in *Malamig*.
- Saturday 1 February 2031: *Turnover*, seven to seven.
- 29 January to 5 February 2031: *Kulang*. It's the same group chat. Whoever 2206 pretended to be says the same line in it.
- *Alas-siyete* is a run of evenings in November 2030.
- *Tuldok* is one weekday morning, 12 March 2031.

## How they're written

These come from reading what was wrong with the old scripts line by line, next to 285 accounts of things that really happened to people.

1. At most one outcome in three ends on a joke or a sting.
2. By the third message the lead wants something today that has nothing to do with the scam. The scam is the quickest way to get it.
3. A third of what's said before the turn never matters again.
4. Nobody forgives the player in the same scene. Somebody is still angry at the end.
5. Everyone we like gets one unattractive minute, and it isn't made charming.
6. Arguments mostly fail.
7. Nobody says what it's about. No closing question.
8. Time is written. Each story has one flurry, one very late answer, one interruption, and one silence with nothing to tap. No two stories stop at the same place or for the same length: some for six seconds, one for twenty. Frightened and angry people don't wait their turn, so their lines land on top of the last one. If the gaps between lines are all alike, the reader hears a metronome and stops believing anybody.
9. A motif gets one plant and one payoff.
10. Options aren't symmetrical, and don't come in threes by habit. One changes nothing. One hurts somebody who wasn't there.
11. No two stories open, move or end the same way.
12. Tagalog first, said aloud. The English is a flatter subtitle.
13. Everyone types with their own hand.
14. Each story has one detail nobody would make up. Exact figures only where somebody counted or paid.

### Who owns what

Four people who'd never seen the building read all eight stories side by side. The same moves kept turning up, and that's what sounded synthetic. Each one now belongs to one or two stories. Don't use them anywhere else.

| The move | Belongs to |
|---|---|
| "Have you eaten?" and a late "Opo" | *Mahal* |
| "Po" gives somebody away | *Mahal*. In *Dead Air* it means he's hurt |
| An older woman knows, and doesn't say | *Malamig* and *Mahal*. Lola doesn't know. Mrs. Evangelista is angry |
| Somebody you hurt asks about your body | *Malamig*'s jacket. *Turnover*'s feet, because it's the thief asking |
| You end up in somebody else's chair | *Mahal* and *Kulang* |
| The last thing you do is shut the object | *Turnover*'s logbook |
| A mother who texts without any punctuation | *Kulang*. *Tuldok*'s Mama puts a full stop after everything |
| A person you wronged leaves you something | *Mahal*'s fare, *Turnover*'s rice |
| A coffin | *Susunod* |
| The one shout | Ronnel, in *Turnover* |
| The longest silence | *Kulang*, 1:41 AM |
| Putting the phone down is the last thing you do | *Dead Air*, *The app says* and *One in a Thousand*, where it means not answering him |

Four more read the family's pieces, the explorables and the phones the same way, each followed by someone who argued with them. They'd send all of it to a friend except *The Feed Dial*, where nothing said how Bea could see the dial. She says so now.

Two facts that are easy to get wrong: in *Alas-siyete*, Gab is the one typing and "Tita" is Dodong's mother, which you only learn when Lola complains about her. In *Kulang*, Nanay gets her teeth only if Rhea vouches for Bella, and `money.test.ts` adds up every peso.

Also: no invented sender, number or brand may match a real one. No message is complete enough to reuse. See `world/guardrails.md`.

## What every screen shares

- `src/stories/tell.ts` runs a story. `useTale.ts` keeps its time and its place.
- `src/stories/room.tsx` is the frame: the way back to the building, the sound switch, the English switch, and what happens when a story is over.
- `src/stories/night.css` is the look: the colours, the type, `.pane` for an answer.
- Archivo, on its width axis, is the building's lettering and the only interface face. A story may bring one more, for a thing in it (ballpen, a videoke caption).

### The rooms

The building is the look. In January 2027 the project owner compared three front pages, picked the tower, and asked for everything inside to match it. So you don't leave the building when you go in.

- **You go in through the window.** The one you tap grows until you're in the room (`src/tower/enter.ts`). With reduced motion it's a plain cut.
- **You stay in the room you saw.** *Dead Air*'s phone is in the orange living room, *Mahal*'s sheet is on a monitor in the blue office, *Malamig*'s videoke is a TV at the party, *Kulang*'s app is in the laundry shop, and the ten phones are on Ate Merly's table. While the family talks, their window stays lit at the top.
- **The room is drawn like the window.** Flat shapes, one light, one shadow side, black bars (`#05080a`). No blur, no gloss. Take the wall colours from `light(id)` in `src/tower/scenes.tsx`, and the faces and hands from there too. `<Scene hide="you"/>` leaves out the person you are.
- **The room follows the story.** Lamps go off, people leave, it gets late.
- **White is something you say. Amber is something you do.** That includes opening, going back and sending a file. A text you're about to send is white. A softer amber is for what you could do, a full one for what needs you now.
- **The name at the top is the name under the window,** with its unit.
- **How bright:** somewhere near 23 to 35 out of 100 on average, dark at the edges, with what you can answer the brightest thing there. A late night can go lower. A white page or a pink app can go higher.

Different on purpose: *Alas-siyete*'s dark city, *Susunod*'s counter, *Tuldok*'s page, *Turnover*'s logbook, the barangay's purple court, and how each one ends. The people are still drawn in several styles. That's the next thing to fix.

### Everywhere

Everything works at 320 px wide, with a keyboard, with a screen reader, with the sound off and with reduced motion. Nothing you tap is under 44 px and nothing you read is under 12 px.

## Sources

`research/true-accounts.md` has 99 of the 285 accounts, each with its link and how much of it was read, and says which details have no account behind them. Reddit isn't among them: it blocks automated readers. They're inspiration. Nobody in the stories is any of those people, and nobody's words are used.
