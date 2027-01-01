/* Route chunk warm-up.

   App.tsx lazy-loads every game behind a single Suspense boundary, and
   React Router v7 wraps navigation in startTransition — a suspending
   destination keeps the stale page on screen and never shows the
   fallback. The App's boot gate (RouteBootGate) therefore needs to know
   two different states, which this module tracks separately:
   - requested: a fetch is in flight (NOT warm — a click during it still
     deserves the boot screen)
   - ready: the chunk resolved and the module can mount instantly
   Threads call prefetchRoute() on hover/focus; the inbox warms everything
   once when the browser goes idle. */

const loaders: Record<string, () => Promise<unknown>> = {
  tower: () => import('../tower/Tower'),
  mahal: () => import('../stories/mahal'),
  counter: () => import('../stories/counter'),
  malamig: () => import('../stories/malamig'),
  turnover: () => import('../stories/turnover'),
  kulang: () => import('../stories/kulang'),
  siyete: () => import('../stories/siyete'),
  tuldok: () => import('../stories/tuldok'),
  'dead-air': () => import('../dead-air'),
  groups: () => import('../family/groups'),
  legit: () => import('../family/legit'),
  sources: () => import('../family/sources'),
  'app-says': () => import('../family/app-says'),
  denied: () => import('../family/denied'),
  look: () => import('../family/look'),
  barangay: () => import('../family/barangay'),
  phones: () => import('../games/blackglass'),
  ledger: () => import('../games/glassbox/OneInAThousand'),
  feed: () => import('../games/glassbox/TheFeedDial'),
}

const inflight = new Map<string, Promise<unknown>>()
const ready = new Set<string>()

/** start loading a route's chunk now; safe to call repeatedly, and a
    failed warm-up can be retried later */
export function prefetchRoute(id: string): void {
  const load = loaders[id]
  if (!load || ready.has(id) || inflight.has(id)) return
  const p = load().then(
    () => {
      ready.add(id)
      inflight.delete(id)
    },
    () => inflight.delete(id),
  )
  inflight.set(id, p)
}

/** the chunk has RESOLVED — the module mounts instantly */
export function isRouteReady(id: string): boolean {
  return ready.has(id)
}

/** prefetch and hand back the in-flight promise (undefined when ready) */
export function ensureRoute(id: string): Promise<unknown> | undefined {
  prefetchRoute(id)
  return inflight.get(id)
}

export function warmAllRoutes(): void {
  for (const id of Object.keys(loaders)) prefetchRoute(id)
}

/** schedule the full warm-up for when the browser is idle; a plain timer
    covers engines without requestIdleCallback. */
export function warmRoutesWhenIdle(timeoutMs = 3000): void {
  const w = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
  }
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(() => warmAllRoutes(), { timeout: timeoutMs })
  } else {
    window.setTimeout(warmAllRoutes, 800)
  }
}
