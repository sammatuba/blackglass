import { Suspense, lazy, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import LegacyViewer from './app/pages/LegacyViewer'
import RouteBoot from './app/RouteBoot'
import { leaving } from './app/last'
import Stumble, { steady } from './app/Stumble'
import { hush } from './stories/sound'
import { ensureRoute, isRouteReady } from './app/prefetch'

const Tower = lazy(() => import('./tower/Tower'))
const Mahal = lazy(() => import('./stories/mahal'))
const Susunod = lazy(() => import('./stories/counter'))
const Malamig = lazy(() => import('./stories/malamig'))
const Turnover = lazy(() => import('./stories/turnover'))
const Kulang = lazy(() => import('./stories/kulang'))
const Siyete = lazy(() => import('./stories/siyete'))
const Tuldok = lazy(() => import('./stories/tuldok'))
const DeadAir = lazy(() => import('./dead-air'))
const Legit = lazy(() => import('./family/legit'))
const Sources = lazy(() => import('./family/sources'))
const AppSays = lazy(() => import('./family/app-says'))
const Denied = lazy(() => import('./family/denied'))
const Look = lazy(() => import('./family/look'))
const Barangay = lazy(() => import('./family/barangay'))
const Groups = lazy(() => import('./family/groups'))
const Phones = lazy(() => import('./games/blackglass'))
const Ledger = lazy(() => import('./games/glassbox/OneInAThousand'))
const Feed = lazy(() => import('./games/glassbox/TheFeedDial'))

/* pathname → the prefetch id of the chunk that route needs */
const ROUTE_MODULES: { pattern: RegExp; id: string }[] = [
  { pattern: /^\/(groups|legit|sources|app-says|denied|look|barangay)(\/|$)/, id: '$1' },
  { pattern: /^\/$/, id: 'tower' },
  { pattern: /^\/(dead-air|mahal|malamig|turnover|kulang|tuldok)(\/|$)/, id: '$1' },
  { pattern: /^\/susunod/, id: 'counter' },
  { pattern: /^\/alas-siyete/, id: 'siyete' },
  { pattern: /^\/blackglass(\/|$)/, id: 'phones' },
  { pattern: /^\/glassbox\/the-feed-dial/, id: 'feed' },
  { pattern: /^\/glassbox/, id: 'ledger' },
]

function destModule(pathname: string): string | null {
  const base = import.meta.env.BASE_URL
  const path = pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname
  for (const { pattern, id } of ROUTE_MODULES) {
    const hit = pattern.exec(path)
    if (hit) return id === '$1' ? hit[1] : id
  }
  return null
}

/* React Router v7 wraps navigation in startTransition, so a suspending
   destination keeps the previous page on screen — the Suspense fallback
   below only fires on cold deep links, never on in-app navigation, and no
   effect inside the retained tree can run while the transition is parked.

   The boot gate therefore listens where navigation is still urgent:
   history.pushState/replaceState fire synchronously inside the click, so
   the overlay's setState commits immediately (discrete priority) and the
   console boot covers the stale page while the chunk streams in. It lifts
   two frames after the chunk resolves, letting the router's transition
   commit the destination first. In-flight chunks are NOT ready (prefetch
   tracks requested vs resolved separately), so a click during a hover
   prefetch still gets feedback. */
function RouteBootGate() {
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let alive = true

    const show = (dest: string) => {
      if (!alive) return
      setPending(true)
      ensureRoute(dest)?.then(() => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (alive) setPending(false)
          }),
        )
      })
    }

    const wrap =
      (orig: History['pushState']) =>
      function (this: History, ...args: Parameters<History['pushState']>) {
        const result = orig.apply(this, args)
        try {
          const raw = args[2]
          const url = typeof raw === 'string' ? new URL(raw, location.href) : null
          const dest = url ? destModule(url.pathname) : null
          if (dest && !isRouteReady(dest)) show(dest)
        } catch {
          /* a malformed URL must never break navigation */
        }
        return result
      }

    const origPush = history.pushState
    const origReplace = history.replaceState
    history.pushState = wrap(origPush)
    history.replaceState = wrap(origReplace)
    return () => {
      alive = false
      history.pushState = origPush
      history.replaceState = origReplace
    }
  }, [])

  if (!pending) return null
  return (
    <div className="fixed inset-0 z-50 bg-[#05080a]">
      <RouteBoot />
    </div>
  )
}

/** Whose page this is. Its stylesheet only reaches what's inside (css-at-home.ts). */
const In = ({ page, children }: { page: string; children: ReactNode }) => <div data-in={page} className="contents">{children}</div>

/** Mounts beside a page that opened. */
function Steady() {
  const { key, pathname } = useLocation()
  useEffect(steady, [key])
  const how = useNavigationType()
  useLayoutEffect(() => {
    // The building finds its own place. Every other page starts at the top.
    if (pathname !== '/' && how !== 'POP') window.scrollTo(0, 0)
  }, [pathname, how])
  useEffect(() => () => {
    leaving(pathname)
    // Whatever's still ringing stays behind. The building's light switch comes in with you.
    if (pathname !== '/') hush()
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <RouteBootGate />
      <Stumble at={useLocation().pathname}><Suspense fallback={<RouteBoot />}>
        <Steady />
        <Routes>
          <Route path="/" element={<In page="tower"><Tower /></In>} />
          <Route path="/dead-air" element={<In page="dead-air"><DeadAir /></In>} />
          <Route path="/mahal" element={<In page="mahal"><Mahal /></In>} />
          <Route path="/susunod" element={<In page="counter"><Susunod /></In>} />
          <Route path="/malamig" element={<In page="malamig"><Malamig /></In>} />
          <Route path="/turnover" element={<In page="turnover"><Turnover /></In>} />
          <Route path="/kulang" element={<In page="kulang"><Kulang /></In>} />
          <Route path="/alas-siyete" element={<In page="siyete"><Siyete /></In>} />
          <Route path="/tuldok" element={<In page="tuldok"><Tuldok /></In>} />
          <Route path="/messages" element={<Navigate to="/" replace />} />
          <Route path="/legit" element={<In page="legit"><Legit /></In>} />
          <Route path="/sources" element={<In page="sources"><Sources /></In>} />
          <Route path="/app-says" element={<In page="app-says"><AppSays /></In>} />
          <Route path="/denied" element={<In page="denied"><Denied /></In>} />
          <Route path="/look" element={<In page="look"><Look /></In>} />
          <Route path="/barangay" element={<In page="barangay"><Barangay /></In>} />
          <Route path="/groups" element={<In page="groups"><Groups /></In>} />
          <Route path="/blackglass" element={<In page="blackglass"><Phones /></In>} />
          <Route path="/glassbox" element={<In page="ledger"><Ledger /></In>} />
          <Route path="/glassbox/one-in-a-thousand" element={<In page="ledger"><Ledger /></In>} />
          <Route path="/glassbox/the-feed-dial" element={<In page="feed"><Feed /></In>} />
          <Route path="/legacy/*" element={<LegacyViewer />} />
          {/* where older links used to go */}
          <Route path="/library" element={<Navigate to="/" replace />} />
          <Route path="/scam-radar/*" element={<Navigate to="/legit" replace />} />
          <Route path="/tell-exam" element={<Navigate to="/look" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense></Stumble>
    </>
  )
}
