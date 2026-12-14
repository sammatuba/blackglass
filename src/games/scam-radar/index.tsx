import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FAMILIES } from './families'
import { useRadar } from './state'
import { FeedGame } from './feed/FeedGame'
import { CASE_MAX, CASE_PLAYABLE, CaseOSGame } from './cases/CaseGame'
import { wallpaperHue } from '../../engine/os/Stage'
import { FadeIn } from '../../ui/FadeIn'

/* a locked phone per case — you pick up a device to work the case */
function MiniDevice({ wallpaper, done }: { wallpaper: string; done?: boolean }) {
  const hue = wallpaperHue(wallpaper)
  return (
    <span
      className="relative mt-1 block h-28 w-16 shrink-0 rounded-[0.9rem] border border-white/15 bg-[#05070d] p-[3px]"
      style={{
        boxShadow: `0 0 26px -2px hsl(${hue} 80% 60% / ${done ? 0.22 : 0.4}), 0 10px 22px -10px rgba(0,0,0,0.9)`,
      }}
      aria-hidden="true"
    >
      <span className={`relative block h-full w-full overflow-hidden rounded-[0.7rem] brightness-175 ${'wall-' + wallpaper}`}>
        <span className="absolute left-1/2 top-1 h-1.5 w-5 -translate-x-1/2 rounded-full bg-black/60" />
        {/* no lock glyph: every case is open from the first visit — the old
            🔒 was a false affordance on clickable content */}
        <span className={`absolute inset-0 grid place-items-center ${done ? 'text-lg text-emerald-300' : ''}`}>
          {done ? '✓' : ''}
        </span>
      </span>
    </span>
  )
}

type Mode = 'menu' | 'feed' | { caseId: string }

/* a worked case is any record present — including a 0-point completion
   (legacy saves hold `true`, new saves hold the best points) */
function isWorked(rec: boolean | number | undefined): boolean {
  return rec === true || typeof rec === 'number'
}

export default function ScamRadar() {
  const [mode, setMode] = useState<Mode>('menu')
  const totalScore = useRadar((s) => s.totalScore)
  const bestStreak = useRadar((s) => s.bestStreak)
  const bestSignal = useRadar((s) => s.bestRoundSignal)
  const casesDone = useRadar((s) => s.cases)
  const reset = useRadar((s) => s.reset)

  useEffect(() => {
    document.title = 'Scam Radar · BLACKGLASS'
  }, [])

  if (mode === 'feed') {
    return (
      <div className="desk-scene min-h-dvh">
        <FeedGame onExit={() => setMode('menu')} />
      </div>
    )
  }

  if (typeof mode === 'object') {
    const caseDef = CASE_PLAYABLE.find((c) => c.id === mode.caseId)
    if (caseDef) {
      return (
        <div className="desk-scene min-h-dvh">
          <CaseOSGame caseDef={caseDef} onExit={() => setMode('menu')} />
        </div>
      )
    }
  }

  return (
    <div className="desk-scene min-h-dvh">
      {mode === 'menu' ? (
        <div className="mx-auto w-full max-w-2xl px-5 pt-6 pb-16">
          <Link to="/#directory" className="text-sm text-ink-400 transition-colors hover:text-ink-100">
            ‹ Desk
          </Link>

          <FadeIn>
            <p className="mt-8 text-xs font-semibold tracking-[0.3em] text-train uppercase">Train</p>
            <h1 className="font-display mt-2 text-4xl font-semibold text-ink-100">Scam Radar</h1>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-400">
              The story made you the observer — this makes you the target, safely. Judge real-world
              messages, work full cases, learn the flags behind every verdict, and build the reflex
              that beats the scam: the pause.
            </p>
          </FadeIn>

          <FadeIn delay={0.06}>
            <div className="mt-5 flex gap-2 text-center">
              <div className="flex-1 rounded-xl border border-ink-700 bg-ink-800/70 p-3">
                <div className="font-display text-2xl font-semibold text-train tabular-nums">{totalScore}</div>
                <div className="mt-0.5 text-[10px] tracking-wide text-ink-400 uppercase">Radar score</div>
              </div>
              <div className="flex-1 rounded-xl border border-ink-700 bg-ink-800/70 p-3">
                <div className="font-display text-2xl font-semibold text-ink-100 tabular-nums">{bestStreak}×</div>
                <div className="mt-0.5 text-[10px] tracking-wide text-ink-400 uppercase">Best streak</div>
              </div>
              <div className="flex-1 rounded-xl border border-ink-700 bg-ink-800/70 p-3">
                <div className="font-display text-2xl font-semibold text-ink-100 tabular-nums">
                  {Object.values(casesDone).filter(isWorked).length}/{CASE_PLAYABLE.length}
                </div>
                <div className="mt-0.5 text-[10px] tracking-wide text-ink-400 uppercase">Cases worked</div>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <button
              type="button"
              onClick={() => setMode('feed')}
              className="group mt-6 flex w-full flex-col rounded-2xl border border-train/40 bg-gradient-to-br from-ink-800 to-ink-800/40 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-train"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-ink-100">Feed Triage</h2>
                <span className="rounded-full bg-train/15 px-2.5 py-1 text-[11px] font-bold text-train uppercase">
                  Play
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-400">
                Ten live messages: texts, emails, DMs, calls. Scam, Legit, or Verify first?
                Streaks multiply — wrong reads teach the flags.
              </p>
              <span className="mt-2 text-xs text-ink-400">
                {bestSignal > 0 ? `Best shift · signal ${bestSignal} · ` : ''}~4 min · keyboard-friendly (1 / 2 / 3)
              </span>
            </button>
          </FadeIn>

          <FadeIn delay={0.14}>
            <h2 className="mt-8 text-xs font-semibold tracking-[0.3em] text-ink-400 uppercase">Case files</h2>
            <div className="mt-3 space-y-3">
              {CASE_PLAYABLE.map((c) => {
                const rec = casesDone[c.id]
                const done = isWorked(rec)
                /* the unified stamp: best points over the case maximum —
                   the same /100 signal the whole suite grades on */
                const signal = typeof rec === 'number' ? Math.round((rec / CASE_MAX) * 100) : null
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setMode({ caseId: c.id })}
                    className="group flex w-full gap-4 rounded-2xl border border-ink-700 bg-ink-800/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-train/60"
                  >
                    <MiniDevice wallpaper={c.phone.wallpaper} done={done} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-bold tracking-[0.2em] text-train uppercase">
                          {c.level} <span className="ml-1 font-medium text-ink-400 normal-case">· glassOS</span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                            done ? 'bg-emerald-500/15 text-emerald-300' : 'bg-train/15 text-train'
                          }`}
                        >
                          {done ? (signal != null ? `✓ worked · signal ${signal}` : '✓ worked') : 'Pick up'}
                        </span>
                      </span>
                      <h3 className="font-display mt-1.5 text-xl font-semibold text-ink-100">{c.title}</h3>
                      <p className="text-xs font-medium text-train">{c.tagline}</p>
                      <p className="mt-2 text-sm leading-relaxed text-ink-400">{c.blurb}</p>
                      <span className="mt-2 block text-xs text-ink-400">{c.minutes}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </FadeIn>

          <FadeIn delay={0.18}>
            <h2 className="mt-10 text-xs font-semibold tracking-[0.3em] text-ink-400 uppercase">
              The six red-flag families
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {FAMILIES.map((f) => (
                <li key={f.id} className="rounded-xl border border-ink-700 bg-ink-800/50 p-3.5">
                  <div className="text-sm font-bold text-ink-100">
                    <span aria-hidden="true">{f.icon}</span> {f.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-400">{f.hint}</p>
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.2}>
            {/* the thread back to the stories — every flag here is a
                moment in the anthology, lived from the inside */}
            <div className="mt-10 rounded-2xl border border-play/30 bg-play/8 p-4">
              <p className="text-[11px] font-bold tracking-[0.25em] text-play uppercase">Where these flags live</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-300">
                Every flag on this desk is a moment in the anthology — the cloned voice, the deepfake
                pitch, the drift. Live them from the inside, then come back and read them cold.
              </p>
              <Link
                to="/blackglass"
                className="mt-2 inline-block text-sm font-semibold text-play underline-offset-4 hover:underline"
              >
                Play the anthology →
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.22}>
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Reset your radar score, streaks, and mastery?')) reset()
                }}
                className="text-xs text-ink-400 underline-offset-4 transition-colors hover:text-ink-100 hover:underline"
              >
                Reset progress
              </button>
              <p className="mt-3 text-[11px] text-ink-400">
                Every scenario is fictional. Names, numbers, and links are invented for training.
              </p>
            </div>
          </FadeIn>
        </div>
      ) : null}
    </div>
  )
}
