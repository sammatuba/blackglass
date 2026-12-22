# Dead Air pacing review

The goal for this milestone is a coherent first visit designed for 10–15 minutes. The [episode guide](../EPISODES.md) defines pacing and observation criteria for subsequent stories. Existing library games are outside this milestone.

The first independent review requested rework. The changes now preserve a late page report and a source inspection after voicemail, keep the legacy loss ending separate, and correct recent calls and 10 PM timestamps. Local verification after those fixes passed 128 tests, the production build and the desktop and mobile story walkthroughs. The walkthroughs exercise a payment and recovery, independent verification through Joel, reporting before and after the warning, reloading, and replay.

Next, observe new players through breakfast and review their timing and understanding before applying the format to another episode. The duration is an estimate pending that observation.

## Proposed priority · 2026-12-19

Test Dead Air before expanding the library or resuming M8.4a. The pending Messages work lives in the anthology apps. Dead Air uses its own handset. Revisit that priority if the immediate goal becomes an anthology release.

Observe 3–5 first-time players across mobile and desktop. Start at the episode menu with “Play as you normally would.” Record time to pick up the phone separately, including any voice preview or desk visit. Avoid coaching. After breakfast ask “What made you trust that source?” and “What would you do if another group sent a collection link?”

| Run / device | Desk | Promise | Crisis | Protection or recovery | Club | Breakfast and reflection | Total in phone / route | Evidence used, stalls, prompts and final answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | |

Prioritize repeated navigation stalls first. If players navigate easily but follow labels without understanding why a source is independent, revise the club evidence and retest. If players apply the habit unaided and pacing holds, outline the next episode. Flag any unobserved route as untested.

## P1 facilitator guide

1. Open [the observer sheet](dead-air-observer.html) in one ordinary browser tab on a separate screen. Use the same browser and file location throughout. Keep only anonymous observations. Ask permission to take notes and let the player stop at any time.
2. Serve the current build with `npm run preview -- --host 127.0.0.1 --port 4175 --strictPort` after building. Open [Dead Air](http://127.0.0.1:4175/blackglass/) in a fresh private browser session on the host. Close all player private windows between runs. For a physical phone connected by USB, use browser port forwarding to the host port 4175. Identify emulation in the notes if used.
3. Begin timing when the episode menu is visible. Note use of the voice preview, radio desk and Story so far. Use the successive event buttons as each event happens. Keep the device awake. Pause for external interruptions only. For an early exit pause immediately, choose Stopped early and record the reason. The export separates partial time from completed phone time.
4. Choose Recovery if the player sent the simulated ₱18,500 and Prevention otherwise. Avoid steering players to fill a missing route. End timing when the player finishes reading the reflection. Use the questions on the observer sheet. Ask about the club when discussing trust, and record what the player remembers of the breakfast promise.
5. Save each run and export after each session. Each JSON is cumulative, so use the latest export per observer only. Notes persist locally in that browser profile when supported. Keep the sheet private. Share only de-identified results.

### Decision after 3–5 first visits

Report count, median and range by route, device coverage, unfinished runs and where time went. Quote the player's rationale separately from what the game instructed. In particular, a call to Tess after Renz suggests it counts as guided unless independent reasoning is evident. Check whether the new scenario answer identifies an independently sourced contact and a fallback if unavailable. Treat missing evidence as unknown. Use the priority rules above before changing the episode.

## Message pacing baseline

The first human sessions will include staged chat delivery. No human P0 observations were collected before this change. Use one build for the cohort. Start each participant in a new private session so earlier messages have no saved arrival times. Let players discover the typing bubble shortcut themselves. Record whether they used it, left a conversation while waiting, missed a reply or scrolled back. Include natural typing time in section totals.

## The second ask · observation notes

Use the [updated route sheet](dead-air-second-ask.md) out of view of the participant. For this build, record whether the player used the optional hint, inspected the handles or dates, or called directly. Capture the difference between warning without a link, attaching the June post and withdrawing the new collection. Observe which fallback they propose when the family gets no answer.

Leave the last SMS unannounced. Keep the timer running through the bakery scene and reflection. Note the first action on the SMS and any change of mind. The observer sheet includes the order number and unrelated collection questions. If someone relied on a familiar fact, record the reasoning before explaining the exercise. Keep observations from earlier builds separate.
