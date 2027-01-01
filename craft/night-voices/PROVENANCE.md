# Night building: voices and sounds

Everything here was generated on 1 January 2027 with ElevenLabs. Nobody real was recorded or cloned, and everyone depicted is fictional. **The project owner picked Lola (Lola Basyang) and Dodong (Jepoy) by ear the same day, from the samples in `auditions/`.** Nobody has approved the others by ear yet, or Lola's own lines, which were recorded after she was picked. Those were checked by transcript only, which says whether the words are right and nothing about whether the voice is.

## Voices

Library voices, model `eleven_v4`, one take each. Lola has two: what's in the story, and the same lines again in `lola-1-spare` to `lola-6-spare`, in case one sounds wrong. Her first recording, in another voice (Aling Loleng), is in git up to 38f2fc4. The takes are in this folder. `scripts/cut-night-voices.py` cuts them into turns and puts the phone line on them.

| Take | Who | Voice | Goes to |
|---|---|---|---|
| `lola-1` to `lola-6` | Lola, *Alas-siyete* | Lola Basyang, `S9EY1qVDizdxKWghP5FL` | `public/sound/siyete/l-*` |
| `dodong-1` to `dodong-3` | the voice she's called with every evening | Jepoy, `fxMN95BMmBhLyhygg0gt` | `public/sound/siyete/d-*` |
| `dodong-old` | Dodong himself, in old voice messages | the same | `public/sound/siyete/o-*` |
| `tess` | Tess, *Mahal* | Aila Comla, `YO4FCJWLoJBiKbw204V3` | `public/sound/mahal/tess.mp3` |
| `bank-guard` | the guard, *Susunod* | Tatang Luis Gonzales, `s2eGmuqaEBjTQPWzMapp` | `public/sound/counter/guard-*` |
| `bank-dennis` | Sir Dennis, behind you | Arcel, `wfC9TpCSCTGAwxF7hSNi` | `public/sound/counter/dennis-*` |
| `bank-queue` | a man in the queue | Luigi, `XfrpynvzEP8gcG1UgOVl` | `matagal`, `kanina`, `ano` |
| `bank-window-2` | the teller beside you | Starla, `nAjIdBO5jCaTG1W0RTrz` | `barya`, `balance` |
| `bank-jun` | the messenger, coming back | Kuya Pido, `pYLnPtqixk3dFRmqxS7W` | `jun` |
| `bank-norma` | Mrs. Evangelista, one word | Nanay Avelina Gonzales, `HXiggO6rHDAxWaFMzhB7` | `meron` |

In *Susunod* you hear only the people you can't see from your chair, and one word from the woman at your window. She says it while two other people are talking.

The two Dodongs are one voice on purpose. In the story the calls are made from his messages.

## Rooms and small sounds

`public/sound/`. Rooms are `eleven_text_to_sound_v3`, 20 to 24 seconds, made to loop. All were asked for with no music and no intelligible speech.

| File | What it is |
|---|---|
| `city`, `street`, `bus`, `lobby`, `laundry`, `bank`, `office`, `desk`, `hub`, `party`, `lola` | the place you're in. `lola` is her house, heard down the line |
| `supper` | what's left on the line while she eats |
| `switch`, `pen`, `tear`, `number`, `notes`, `bell`, `score`, `shutter`, `ringtone`, `chicken`, `coin`, `short`, `stamp`, `detent`, `slide` | one thing each |
| `ballad`, `novelty` | videoke backing tracks, `eleven_music_v2_5`, no words, not after any real song |
| `precy` | a neighbour singing at the party, heard only from the street, `eleven_music_v2_5`, words written for it |

Made through ElevenLabs' hosted MCP server, which charged half price during its launch offer. The balance was 19,374 of 40,000 credits used on 1 January. Lola's second recording, later that day, was charged about 1.3 credits a character instead of about half a credit, and her transcript cost 703 credits against an estimate of 39. Check the balance, not the estimate.

If a sound can't play, every line still shows as text and the story carries on.
