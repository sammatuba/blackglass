import { Suspense, lazy, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import LegacyViewer from './app/pages/LegacyViewer'
import RouteBoot from './app/RouteBoot'
import Stumble, { steady } from './app/Stumble'
import { ensureRoute, isRouteReady } from './app/prefetch'

const DeadAir = lazy(() => import('./dead-air'))
const Inbox = lazy(() => import('./family/Inbox'))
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
  { pattern: /^\/(messages|groups|legit|sources|app-says|denied|look|barangay)(\/|$)/, id: '$1' },
  { pattern: /^\/(dead-air)?$/, id: 'dead-air' },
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
    <div className="fixed inset-0 z-50 bg-[#fff6e5]">
      <RouteBoot />
    </div>
  )
}

/** Mounts beside a page that opened. */
function Steady() {
  const { key } = useLocation()
  useEffect(steady, [key])
  return null
}

export default function App() {
  return (
    <>
      <RouteBootGate />
      <Stumble><Suspense fallback={<RouteBoot />}>
        <Steady />
        <Routes>
          <Route path="/" element={<DeadAir />} />
          <Route path="/messages" element={<Inbox />} />
          <Route path="/legit" element={<Legit />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/app-says" element={<AppSays />} />
          <Route path="/denied" element={<Denied />} />
          <Route path="/look" element={<Look />} />
          <Route path="/barangay" element={<Barangay />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/blackglass" element={<Phones />} />
          <Route path="/glassbox" element={<Ledger />} />
          <Route path="/glassbox/one-in-a-thousand" element={<Ledger />} />
          <Route path="/glassbox/the-feed-dial" element={<Feed />} />
          <Route path="/legacy/*" element={<LegacyViewer />} />
          {/* where older links used to go */}
          <Route path="/library" element={<Navigate to="/messages" replace />} />
          <Route path="/scam-radar/*" element={<Navigate to="/legit" replace />} />
          <Route path="/tell-exam" element={<Navigate to="/look" replace />} />
          <Route path="*" element={<DeadAir />} />
        </Routes>
      </Suspense></Stumble>
    </>
  )
}
