# The two explorables

An explorable is something you turn until it shows you how a thing works. There are two, and both arrive as messages from somebody, like everything else in the inbox. Rebuilt on December 23, 2026. The first versions were scrolling essays; they're in git before that date.

What we kept from *The Evolution of Trust* and explorabl.es: you play with the machine before anyone names it, and the surprise is yours.

## One in a Thousand

`/glassbox/one-in-a-thousand` · `src/games/glassbox/OneInAThousand.tsx`, `ledger-story.ts`, `town.ts`, `model.ts`

**Who needs you.** Nobody. The crew that called you sends tomorrow's sheet to the wrong number. He thinks you're Ma'am.

**What you do.** Pull their sliders, and he politely puts them back. Swap the voice (Pandesal) for a person (Rommel). Cross your family off the list, one name at a time, and watch the total fall by ₱18. Then pick what Merly's note says, and slide it down the road, from your gate to the whole town. There are a thousand windows, and each one stands for 25 homes, so one careful home costs them the same ₱18 as one name off the list.

**What you find out.** A call that fails 999 times in 1,000 still pays ₱450,000 a day when calls cost fifty centavos. Being careful one at a time costs them nothing. Rommel quits when about 14% of homes hang up and call back. Pandesal needs about 98%.

**What comes back.** "Mag-ingat sa scammer!" changes almost nothing. "Don't pick up if you don't know the number" works on them, and also on Renz, who was calling from Joel's phone. "Hang up first. Then we call" is the one that costs the family nothing.

**The model.** `profit = calls × (pick up × pay × ask − cost of a call)`. One in ten who pick up pays. Calling back stops 99 of 100 payments.

## The Feed Dial

`/glassbox/the-feed-dial` · `src/games/glassbox/TheFeedDial.tsx`, `feed-story.ts`, `feed-posts.ts`, `feed-model.ts`

**Who needs you.** Bea. "Tita, am I the problem?" She posted something cruel about people who fall for voices, and Merly hearted it.

**What you do.** Crank five weeks of her feed out of a cardboard box. Then turn its three knobs (fighting, new, explaining), crank again, and hand her one of the receipts.

**What you find out.** Nobody told her to be cruel. The feed paid for it and she slid. Turn the knobs and a different Bea comes out, usually short on rent.

**What it holds back.** While you turn the knobs, the paper shows what week one pays, never whether it covers the rent, because week one is always short. The rent shows when the roll runs out.

**The model.** Three kinds of post with fixed click rates (22%, 13%, 6%). Every day what people post moves 12% of the way toward what paid best. Thirty-five days.

## Rules for both

- The numbers are made up, round on purpose, and the last screen says so in one line.
- Crowds and pesos only. Nothing here says how a call is made, what's said on it, or what to buy.
- The models leave out reporting, bank holds and takedowns. All of those make the real sums better for us.
- They end on a question to take home, not a summary.

## Checks

`npm test` covers both models and both stories, including the numbers above. `node scripts/family-smoke.mjs feed ledger` plays them to the end at two sizes.

## Next, if there's a next

- **What survives a repost:** save, send and screenshot a picture until the clues are gone.
- **"That's AI" as an excuse:** a real recording nobody believes.
