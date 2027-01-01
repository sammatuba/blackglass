# The two explorables

An explorable is something you turn until it shows you how a thing works. There are two. Each has a window in the building, and both happen on the same night: Saturday, August 3, 2030. Rewritten in January 2027. The December versions and the scrolling essays before them are in git.

What we kept from *The Evolution of Trust* and explorabl.es: you play with the machine before anyone names it, and the surprise is yours.

## One in a Thousand

`/glassbox/one-in-a-thousand` · 18F · `src/games/glassbox/OneInAThousand.tsx`, words `ledger-words.ts`, story `ledger-story.ts`, town `town.ts`, sums `model.ts`

**Who's on the phone.** Somebody known only as 1322. He sends tomorrow's calling sheet to his boss, on the wrong number: yours.

**What you do.** Pull his numbers around, and watch him put every one back. Swap the made voice (Boses) for a person (Rommel). Cross somebody you love off the list, and he goes looking for the missing ₱18. Then pick what Merly's note says, and slide it down the road, from your gate to the whole town. There are a thousand windows, and each one stands for 25 homes.

**What you find out.** A call that fails 999 times in 1,000 still pays ₱450,000 a day when calls cost fifty centavos. Being careful one at a time costs them ₱18. Rommel quits when about 14% of homes hang up and call back. Boses needs about 98%.

**What comes back.** Four weeks later, on August 31. "Mag-ingat sa scammer!" changes almost nothing. "Don't pick up if you don't know the number" works on them, and also on somebody who really needed you. Then his thread, unread all month, and the town going dark one window at a time. Whoever paid stays lit.

**The model.** `profit = calls × (pick up × pay × ask − cost of a call)`. One in ten who pick up pays. Calling back stops 99 of 100 payments.

## The Feed Dial

`/glassbox/the-feed-dial` · 6D · `src/games/glassbox/TheFeedDial.tsx`, words `feed-words.ts`, posts `feed-posts.ts`, story `feed-story.ts`, sums `feed-model.ts`

**Who's asking.** Bea. She's left a borrowed test unit at your door with five weeks of her feed on it. It goes back on Monday.

**What you do.** Scroll her feed to the bottom. The last post is about Tita Merly, who hearted it. Then the unit's one dial lights up: thirteen clicks, from explaining, through new, to fighting. Turn it, read what comes, and hand it back set to the August you want her to have.

**What you find out.** Nobody told her to be cruel. The feed paid for it and she slid. Every click towards fighting pays more, and the rent only fits at the angry end.

**What it holds back.** The meter says what a week pays, never whether it's enough. The rent is Bea's to say. On Monday she knows which post your thumb stayed on longest, and nothing on the screen ever said it was counting.

**The model.** Three kinds of post with fixed click rates (22%, 13%, 6%). Every day what people post moves 12% of the way toward what paid best. Thirty-five days.

## Rules for both

- The numbers are made up and round on purpose.
- Crowds and pesos only. Nothing here says how a call is made, what's said on it, or what to buy.
- The models leave out reporting, bank holds and takedowns. All of those make the real sums better for us.
- They end on a person, not a summary.

## Checks

`npm test` covers both models and both stories, including the numbers above. `node scripts/family-smoke.mjs feed ledger` plays them to the end at two sizes.

## Next, if there's a next

- **What survives a repost:** save, send and screenshot a picture until the clues are gone.
- **"That's AI" as an excuse:** a real recording nobody believes.
