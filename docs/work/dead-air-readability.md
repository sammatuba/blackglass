# Dead Air · reading and interaction review

**Editorial finding.** The old opening asked players to remember a damaged hem, a location, two orders, a breakfast promise and a fitting before explaining which ticket mattered. Merly now gives the task in her own words. Her first request names the navy fabric and the shared notes. The first decision only requires recognizing the right ticket.

## Cold read

A separate AI reviewer reconstructed the following from the revised player-facing text before being shown any answers. This is an editorial check. A first-time human player has yet to try the revised episode.

| Question | What the reviewer could explain | What still needed work |
| --- | --- | --- |
| Who am I helping? | Renz is my nephew. Merly sews his team’s jerseys. Joel is his doubles partner. | Readers may know the family relationships before recognizing the names. Keep the contact descriptions accessible. |
| Why am I in Notes? | Send Renz the navy fabric ticket for tomorrow. | Sending a message used to change apps immediately. Now it leaves the reply visible with an explicit link to Notes. |
| Whose money is at risk? | The stranger wants ₱18,500. My rent is ₱18,000. Merly holds ₱9,250 of the parents’ money for fabric. | The former ending put digital funds in a physical envelope. The revised ending keeps the balance in the wallet. |
| Why does the club post look plausible? | The post reuses a real June clip and a familiar amount. | The club post was described as a receipt. It now says what the attachment actually is. |
| What did I verify? | An independent call can check a voice or an order number. | Interrupted calls used to grant information the player could miss. A call must now reach its full transcript before it advances the verification path. |
| What is the final text asking? | The sender knows a genuine order number and wants a deposit. | Let the player see the message before introducing the options. |

## Interaction checks

- Keep the recorded voice and its English transcript aligned. The player can read without playing audio.
- Keep sending, opening an app and confirming a transaction separate. A player may leave a conversation, inspect a wallet draft and still ask for a photo.
- Display the payment receipt before ringing. A declined call cannot justify a claim that the player spoke to Renz.
- Delay follow-up actions until the incoming message has landed. Completed threads remain available. Opening the full call or tapping typing dots lets a faster reader move on.
- Keep the final SMS and decisions in reserved space to avoid moving the text as controls appear. Keep reduced-motion layouts still.

## Playable interface

The full-screen episode menu offers a captioned preview of the recording. The waveform comes from the same audio as the in-game note. The radio desk is available at `#desk`. During play, Story so far opens with the most recent chapter. The breakfast timeline starts at the beginning of the saved trail. An interrupted call cannot add a confirmation. The breakfast review includes the timeline, evidence and route-specific consequences. My decisions can reopen a finished run before replay.

## First-person validation still needed

Observe 3–5 first-time players on the same build. Use the [observation sheet](dead-air-observer.html). Record spontaneous rereads, returning to an app to find missing context, and interruptions that take attention away from a decision. After the run ask “Who had the fabric money?”, “Why did Renz need your help at the start?”, “How did you know where Renz was?” and “Which part went past before you finished reading?” Avoid supplying the answer in the question. Treat a wrong amount separately from a wrong understanding of who was paying whom.

## December 19 technical checks

The first automated desktop and reduced-motion mobile walkthroughs passed the new cover, preview, warning drafts and chapter navigation. The technical review then identified three orders of actions that needed more coverage. The follow-up checks use real saved trails in isolated Chromium contexts.

- Inspect a wallet draft, reach voicemail, and request the accident photo. The saved trail keeps both the source and the missed call. Unit tests also cover voicemail before opening Wallet.
- Call Coach Tess first, then open the forwarded post in the group. After reload, send the warning and verify that the final comparison includes the payment details.
- Open the radio desk from a completed run and answer the phone. The recorded ending stays intact. Explicit replay still resets progress.
- Existing message delivery timestamps migrate to the new storage key without replaying already delivered messages.

Chromium viewports ranged from 320 × 568 to 1536 × 960 and included short landscape layouts. The production build emitted a chunk-size warning. The automated accessibility scans found no serious or critical issues on the cover, family thread, chapter dialog, decision review, archive and on-air desk. These checks cover specific states of the simulated phone. Physical devices and first-time human play remain untested.

## Transfer pacing after player feedback

The previous confirmation appended controls under the draft. On a 375 × 667 viewport the Cancel button fell below the visible area. Confirming started a call after 1.8 seconds. Reporting sent the story to the family chat after 1.7 seconds, before the player had time to read the support response.

The wallet now separates review, receipt, follow-up and reporting. Check the payee, remaining balance and rent before deciding. The receipt offers the call and transfer help. Opening the call is optional. Ending or declining it leaves a written message from Renz and a route to support. The saved callback step records dismissal without assuming the player spoke to him. Previous saves can still go directly from payment to refund or report.

In the optional refund conversation, the sender asks for a code. Opening the wallet alert reveals its purpose and both choices. The report number stays on screen until the player leaves. Reading Merly’s family message starts the next scene.

For the next playthrough, observe whether the player can explain who received the money and how to find the report. Record when they leave the receipt, whether they notice the cancel option, and any point where they felt hurried.
