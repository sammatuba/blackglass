# Voice provenance

Every depicted person is fictional. No real person's voice was recorded or cloned.
Each voice was invented with ElevenLabs voice design on 2026-12-22 and chosen by ear
by the project owner. The clips were made on a paid plan that includes a commercial licence.

| file | who (fictional) | model | notes |
|---|---|---|---|
| `renz-real.mp3` | Renz, the voice note you hear first | `eleven_ttv_v4` | first half of the approved audition |
| `renz-fake.mp3` | "Renz", the scam voice note | `eleven_ttv_v4` | second half of the same take, so the two voices match |
| `renz-fake-short.mp3` | "Renz" in Scam Radar's voice case | `eleven_ttv_v4` | first seven seconds of `renz-fake.mp3` |
| `renz-voicemail.mp3` | Renz's voicemail | `eleven_v4` | the beep is a synthesized tone |
| `renz-pickup.mp3` | Renz, answering his own phone | `eleven_v4` | |
| `lina-call.mp3` | Ate Lina, his mother | `eleven_ttv_v4` | approved audition |
| `joel-call.mp3` | Joel, his doubles partner | `eleven_ttv_v4` | approved audition |
| `renz-fake-where.mp3`, `renz-fake-stay.mp3`, `renz-fake-scared.mp3` | "Renz", answering your questions on the first call | `eleven_v4` | one take each; no mention of money in any recording |
| `renz-bakery`, `renz-pandesal`, `renz-greeting` | Renz's two short voice messages and his voicemail in the two calls | `eleven_v4` | one take; the beep is a synthesized tone |
| `fake-*` | "Renz" on the first call, one turn per file | `eleven_ttv_v4`, `eleven_v4` | from the approved audition, plus one new take for `fake-early` and `fake-missed` |
| `second-*` | the real Renz on the second call, one turn per file | `eleven_v4` | same voice as the fake |
| `lina-1` to `-4`, `joel-1` to `-4`, `merly-1` to `-5`, `pickup-1` to `-4` | the family's calls, one turn per file | as above | the same recordings, cut between sentences so you can answer |
| `night-street.mp3` | nobody: crickets and a far-off tricycle | `eleven_text_to_sound_v3` | plays behind the two calls |

- Voice ids and full takes: `craft/dead-air/auditions/`. Script and subtitles: `src/dead-air/voices.ts`,
  and `src/dead-air/calls/talk.ts` for the two calls. `scripts/cut-voices.sh` cuts the takes into turns.
- Clips are mono 64 kbps MP3 with matched loudness. After changing one, run `npm run assets:sync`
  and check the line timings in `voices.ts`.
- `renz-clone.mp3` and `joy-note.mp3` were deleted on 2026-12-22 for sounding robotic (Tagalog read
  by an American English voice). `_reference/_renz-base.wav`, `scripts/tts/gen-renz.py` and
  `scripts/tts/gen-joy.py` made them and are no longer used. Joy's message shows its caption
  until a new voice is approved.
