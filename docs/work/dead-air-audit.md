# Dead Air · creative and gameplay audit

19 December 2026 · main aaf7262 plus existing local edits · local build

**Recommendation — rework the club handoff before scaling the episode format.** Keep the desk, fabric errand, missed call and breakfast. The most interesting question is whether someone who protects Renz’s family can independently protect a group of strangers.

## What earns its place

**Game direction.** On the 390 × 844 desk, the orange phone action remains distinct among four labeled objects. The rainy skyline and warm studio give the phone a physical home. Start observation here. Record hesitation between “Pick up phone” and “Answer phone” before changing either. The first ticket is useful practice because a wrong selection gets a human explanation and an immediate retry. The voicemail is the strongest playable beat. The first sensible move fails, but Renz leaves a clue about Joel that rewards listening or reading.

**Narrative.** Keep Merly’s explanation about the promise Renz made when his father was ill. It makes her near-payment understandable. The rent envelope gives the two routes different mornings without taking away breakfast from the player who paid. The seventh pandesal answers a small request made before the emergency. Keep that payoff and the silence at the table. The deadline, reservation and alarm all follow the club climax. Watch for people tapping through this stretch. If they do, let Merly book the slot when the player confirms the ticket and preserve the conversation about being afraid to call home.

**Learning.** The emergency lets players choose among a photo, a payment draft, calls and reporting. The second incident reuses a real amount and authentic footage in a false context. That is a strong test of whether players distinguish familiarity from authority. A direct call to Tess is excellent independent evidence. Page comparison should remain optional.

## Prioritized work

Independent MEOS review 20261219T121108Z returned **rework**. Fix the two call defects first. Capture an observed baseline before changing the club guidance. The tracker now links the preserved M8.4a packet separately.

| Severity | Location | Failure and evidence | Correction and acceptance check |
| --- | --- | --- | --- |
| High | src/dead-air/Handset.tsx:108–133,293 | Direct payment calls dial in the same render as the payment update. The outgoing missed-call logic can replace incoming recovery dialogue with voicemail. Found by code review. The desktop test calls Renz before paying. | Separate incoming calls from outgoing logic. Pay without calling first, accept and assert that Renz says he is safe and advises reporting. Repeat after voicemail. |
| High | src/dead-air/Handset.tsx:265–270, 162–168 and src/dead-air/Club.tsx:82–86 | Renz names Tess immediately. Only the copy has a report control. Only the June post can be attached. The mobile shortcut below produced a confident written correction without reading either post. Completion cannot demonstrate independent source selection. | Let Renz ask whether to pay. Offer the Tess hint on request. Give both posts the same preview and attach controls. Allow a warning based on the call alone. If the player selects the copy, have Bea question the new payment details and allow correction. Verify both routes and an incorrect attachment without forcing a tour of the apps. |
| Medium | src/dead-air/Handset.tsx:155–157,238–250 | The only reply supplies the entire family rule. | Have Lina ask what to do when nobody answers. Let the player propose a fallback and have the family respond. Check that the pinned agreement matches the exchange. |
| Release check | README.md:7,14 and CLAUDE.md:199 | Generated scene and desk art conflicts with the documented CC0 sourcing rule. | Resolve the policy and record provenance before release or replace affected assets. |
| Medium | src/dead-air/Handset.tsx:113–116, 135–144, 226 and src/dead-air/story.ts:127–131 | Dialing commits the outcome before the conversation finishes. An immediate hang-up can credit a confirmation or a warning. Calling Merly also creates an outgoing text in the family thread. | Track contact separately from delivery of the crucial line. Keep instant transcript access and explicit skip. Test early hang-up, resume and completed calls. Show a call record for a spoken warning. |
| Medium | src/dead-air/index.tsx:126–131 and src/dead-air/story.ts:113–134 | “What stayed with you?” immediately supplies four to six answers. On the direct mobile route it asks the family to agree on a rule they just pinned. | Lead with one consequence and a prompt to recall what made a source trustworthy. Keep the complete decision history expandable and recovery actions visible. Check paid and prevention endings against the actual path. |
| Low | src/app/pages/Hub.tsx:91 and src/dead-air/story.ts:3 | The desk reads 21:46 while a fresh handset starts at 21:32. The desk also stays fixed on resume. | Use the active story clock or label the desk time as the broadcast time. Verify fresh start, pause and morning. |

## Evidence and release sequence

1. **Baseline.** Production build passed with a bundle size warning. All 128 tests passed. Chromium completed desktop payment, code disclosure and recovery at 1440 × 900 and mobile prevention via Joel at 390 × 844 with reduced motion. The scripts also covered reload, reporting, replay and desk navigation. Reviewed mobile captures of the desk, court call and breakfast.
2. **Additional mobile probe.** After warning Merly, send the question about other requests. Go straight home, open Contacts, call Tess and hang up immediately. Attach the June post and send. Skip reporting, reserve the roll and continue to breakfast. The reflection credited checking with Tess and warning the team. Neither club page was opened. Preserve this shortcut as a regression case when revising the handoff.
3. **Observe before tuning.** Use the [pacing sheet](dead-air-pacing.md) with 3–5 fresh players. Capture their first unprompted move after the club request and ask why they trusted that source after breakfast. Separate spontaneous choices from repeats of Renz’s instruction. If the first obstacle is navigation, fix it first. Change one variable at a time and repeat with fresh players.
4. **Expansion decision.** Proceed to episode two when players can independently name a trusted route for a new request, the fabric errand still matters to them at breakfast and ordinary first visits fit the 10–15 minute target without navigation delays. Record route-specific medians and ranges. A small sample guides iteration. It cannot establish lasting behavior change. No human timing or emotional response was measured in this audit.
