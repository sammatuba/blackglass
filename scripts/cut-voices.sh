#!/usr/bin/env bash
# Cuts the approved recordings into the short turns the two calls are played in
# (src/dead-air/calls/talk.ts). Each source gets one gain, so a voice keeps its
# own louds and quiets. The few turns too soft for a phone speaker are lifted to -22.
# Cut points sit in the silences between sentences.
# Usage: bash scripts/cut-voices.sh && npm run assets:sync
set -euo pipefail
cd "$(dirname "$0")/.."
from=craft/dead-air/auditions
to=play/blackglass-phones/voice

cut() { # name source start end gain(dB)
  local len; len=$(awk "BEGIN{print $4-$3}")
  ffmpeg -v error -y -ss "$3" -t "$len" -i "$from/$2.mp3" -ac 1 -ar 44100 \
    -af "volume=$5dB,alimiter=limit=0.84:level=false,afade=t=in:d=0.012,afade=t=out:st=$(awk "BEGIN{print $len-0.05}"):d=0.05" \
    -b:a 80k "$to/$1.mp3"
}
loud() { # source start end -> LUFS
  ffmpeg -hide_banner -nostats -ss "$2" -t "$(awk "BEGIN{print $3-$2}")" -i "$from/$1.mp3" -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}'
}
gain() { awk "BEGIN{print $1-($(loud "$2" "$3" "$4"))}"; } # target source start end

g=$(gain -18 take-short-notes 0.7 11.25)
cut renz-bakery   take-short-notes 0.70 5.78 "$g" &
cut renz-pandesal take-short-notes 6.62 11.25 "$g" &

# The first call. The caller is lying.
g=$(gain -20.8 renz 21.95 39.7)
cut fake-hello renz 22.20 24.98 "$g" &
cut fake-crash renz 25.18 29.05 "$g" &
cut fake-okay  renz 29.08 33.70 "$g" &
# Reworded on 1 January 2027, when the lines that sounded translated went.
cut renz-fake-scared take-words-fake 0.30 7.76 "$(gain -20.8 take-words-fake 0.3 7.76)" &
cut fake-mama        take-words-fake 9.15 16.00 "$(gain -22 take-words-fake 9.15 16)" &
g=$(gain -20.8 take-fake-answers 0 10)
cut fake-early  take-fake-answers 0.02 3.40 "$g" &
cut fake-missed take-fake-answers 5.22 10.00 "$g" &

cut lina-1 lina 0.00 1.75 "$(gain -18.6 lina 0 16.7)" &
cut lina-2 lina 1.80 8.15 "$(gain -18.6 lina 0 16.7)" &
cut lina-3 take-words-lina 0.02 3.76 "$(gain -18.6 take-words-lina 0 8.9)" &
cut lina-4 take-words-lina 4.25 8.85 "$(gain -18.6 take-words-lina 0 8.9)" &
g=$(gain -18.6 joel 0 14.9)
cut joel-1 joel 0.00 1.26 "$g" &
cut joel-2 joel 1.28 5.86 "$g" &
cut joel-3 joel 5.94 10.18 "$g" &
cut joel-4 joel 10.22 12.05 "$g" &
g=$(gain -19.6 pickup 0 17.2)
cut pickup-1 pickup 0.00 3.80 "$g" &
cut pickup-2 pickup 4.38 8.40 "$g" &
cut pickup-3 pickup 8.76 13.40 "$(gain -22 pickup 8.76 13.4)" &
cut pickup-4 pickup 13.70 17.28 "$(gain -22 pickup 13.7 17.28)" &
g=$(gain -20 merly 0 20.9)
cut merly-1 take-words-merly 0.02 2.32 "$(gain -20 take-words-merly 0 2.32)" &
cut merly-2 merly 2.24 7.10 "$g" &
cut merly-3 merly 7.18 9.66 "$g" &
cut merly-4 merly 9.94 14.23 "$g" &
cut merly-5 merly 14.23 20.92 "$g" &

# The second call. He's telling the truth.
g=$(gain -20.8 second-call 0 21.2)
cut second-hello    second-call 0.10 2.90 "$g" &
cut second-hit      second-call 3.06 8.20 "$g" &
cut second-barangay second-call 8.36 12.40 "$g" &
cut second-know     take-words-renz 0.12 3.68 "$(gain -22 take-words-renz 0.12 3.68)" &
cut second-tanod    take-second-tanod 0.14 5.20 "$(gain -20.8 take-second-tanod 0.14 5.2)" &
g=$(gain -20.8 take-real-answers 0 18.4)
cut second-phone  take-real-answers 0.06 2.05 "$g" &
cut second-word   take-real-answers 3.00 6.32 "$g" &
cut second-come   take-real-answers 7.42 10.00 "$g" &
# A message on its own, not part of a call, so it gets its own level.
cut second-missed take-real-answers 11.30 18.40 "$(gain -21.3 take-real-answers 11.3 18.4)" &
cut second-mama   take-mama 0.10 3.12 "$(gain -20.8 take-mama 0 3.1)" &

# Breakfast. He's across the table, half awake.
g=$(gain -19 take-breakfast 0 14.3)
cut table-guess   take-words-renz 5.42 9.10 "$(gain -19 take-words-renz 5.42 9.1)" &
cut table-sure    take-breakfast 3.78 6.60 "$g" &
cut table-promise take-breakfast 6.88 8.12 "$(gain -21 take-breakfast 6.88 8.12)" &
cut table-word    take-word 0.12 3.30 "$(gain -19 take-word 0.12 3.3)" &
cut table-duster  take-breakfast 11.27 14.32 "$g" &
g=$(gain -22 take-question 0.1 12.6)
cut table-honest  take-question 0.08 3.12 "$(gain -21.5 take-question 0.08 3.12)" &
cut table-gone    take-words-renz 10.56 13.44 "$(gain -21.5 take-words-renz 10.56 13.44)" &
# The barangay hall.
g=$(gain -20 take-hall 0 4.5)
cut hall-duster take-hall 0.00 2.52 "$(gain -21 take-hall 0 2.52)" &
cut hall-home   take-hall 3.09 4.56 "$g" &
# Voice messages: from the hall, the other recording at breakfast, the last morning.
cut renz-okay  take-hall 5.09 9.18 "$(gain -19 take-hall 5.1 9.1)" &
cut renz-again take-hall 9.42 13.84 "$(gain -18 take-hall 9.5 13.8)" &
g=$(gain -18 take-last 0 16)
cut _bread     take-last 0.00 6.92 "$g" &
cut sure-why   take-last 7.30 11.42 "$(gain -19.6 take-last 7.3 11.4)" &
cut sure-okay  take-last 11.56 15.92 "$(gain -19.6 take-last 11.6 15.9)" &

# Tita. The first six are from the audition she was cast on. She goes from a shout
# to an admission in one take, so each turn is kept between -22 and -17.5.
say() { # name source start end gain(dB)
  cut "tita-$1" "$2" "$3" "$4" "$(awk "BEGIN{l=$(loud "$2" "$3" "$4"); t=l+$5; if(t<-22) t=-22; if(t>-17.5) t=-17.5; print t-l}")"
}
g=$(gain -19.5 tita-2 0 17.8)
say whose      tita-2  0.00  2.06 "$g" &
say where      tita-2  3.19  3.97 "$g" &
say hurt       tita-2  4.29  5.24 "$g" &
say duster     tita-2  7.85 10.34 "$g" &
say lina-crash tita-2 10.65 14.12 "$g" &
g=$(gain -19.5 take-tita-first 0 25.4)
say practice   take-tita-first  0.08  1.85 "$g" &
say back       take-tita-first  4.62  7.02 "$g" &
say lina-who   take-tita-first  7.46  9.72 "$g" &
say lina-voice take-tita-first 10.25 14.72 "$g" &
say lina-bye   take-tita-first 15.14 17.68 "$g" &
say joel-with  take-tita-first 18.30 20.15 "$g" &
say joel-sure  take-tita-first 20.52 22.55 "$g" &
wait
g=$(gain -19 take-tita-family 0 36.5)
say renz-crash   take-tita-family  0.00  2.12 "$g" &
say renz-paid-a  take-tita-family  3.17  6.32 "$g" &
say renz-voice-b take-tita-family  7.43  8.60 "$g" &
say renz-called  take-tita-family  9.60 12.66 "$g" &
say renz-paid-b  take-tita-family 13.48 16.38 "$g" &
say renz-voice-a take-tita-family 17.20 19.70 "$g" &
say renz-who     take-tita-family 20.70 21.65 "$g" &
say merly-sent   take-tita-family 22.80 24.64 "$g" &
say merly-paid   take-tita-family 25.66 28.65 "$g" &
say merly-heard  take-tita-family 33.86 36.45 "$g" &
wait
g=$(gain -20 take-tita-table 0 28)
say one       take-tita-table  0.08  0.92 "$g" &
say sure      take-tita-table  2.15  2.80 "$g" &
say down      take-tita-table  3.73  5.32 "$g" &
say callback  take-tita-table  6.11  8.53 "$g" &
say two       take-tita-table  9.25 10.20 "$g" &
say switch    take-tita-table 11.21 12.74 "$g" &
say leave     take-tita-table 13.45 15.55 "$g" &
say told      take-tita-table 23.40 24.60 "$g" &
say up        take-tita-table 25.33 26.37 "$g" &
say para-sure take-tita-table 27.11 27.97 "$g" &
g=$(gain -20 take-tita-second 0 16.8)
say whose-2  take-tita-second  0.10  2.55 "$g" &
say real     take-tita-second  3.90  5.06 "$g" &
say where-2  take-tita-second  6.03  6.90 "$g" &
say our-word take-tita-second 10.33 11.40 "$g" &
say come     take-tita-second 12.26 13.45 "$g" &
g=$(gain -19.5 take-words-tita 0 19.3)
say mama       take-words-tita  0.02  1.40 "$g" &
say mama-2     take-words-tita  3.66  5.12 "$g" &
say joel-tell  take-pakausap  0.04  1.46 "$(gain -19.5 take-pakausap 0.04 1.46)" &
say merly-stop take-words-tita  9.56 12.08 "$g" &
say merly-yes  take-words-tita 12.70 15.88 "$g" &
say give-word  take-words-tita 16.56 19.30 "$g" &
say back-2   take-tita-second 14.27 16.76 "$g" &
wait

# The bread, without its two openings ("Good news", "Bad news"). Every cut is in a silence.
ffmpeg -v error -y -i "$to/_bread.mp3" -filter_complex "[0]asplit=3[a][b][c];[a]atrim=0:0.70,asetpts=N/SR/TB[a1];[b]atrim=1.70:4.10,asetpts=N/SR/TB[b1];[c]atrim=5.55:6.92,asetpts=N/SR/TB[c1];[a1][b1][c1]concat=n=3:v=0:a=1" -ac 1 -b:a 80k "$to/renz-bread.mp3"
rm "$to/_bread.mp3"

# The network, when his phone's in pieces. On a phone line, like everybody has heard it.
ffmpeg -v error -y -ss 0.05 -t 3.95 -i "$from/take-network.mp3" -af "highpass=f=300,lowpass=f=3400,volume=$(gain -21 take-network 0 4)dB,alimiter=limit=0.84:level=false,afade=t=out:st=3.85:d=0.1" -ac 1 -ar 44100 -b:a 80k "$to/network.mp3"

# Crickets and a far-off tricycle. It dips at both ends so the loop has no seam.
ffmpeg -v error -y -i "$from/take-night-street.mp3" -ac 1 -ar 32000 -af "volume=4dB,afade=t=in:d=1.6,afade=t=out:st=28.4:d=1.6" -b:a 48k "$to/night-street.mp3"
