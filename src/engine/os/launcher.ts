/**
 * The home launcher's pure layout math — M8.2 THE IPHONE PASS.
 * Takes a case's ordered app list and the device grid (IOS_HOME_GRID) and
 * returns pages, cells and the dock. No React, no DOM: the same function
 * renders every phone's home and the unit tests exercise the edge cases.
 */
import { IOS_HOME_GRID } from './ios/metrics'
import { visibleMessages } from './runtime'
import type { AppId, CaseOS, OSState } from './types'

export interface LauncherApp {
  id: AppId
  badge?: number
}

export interface LauncherCell {
  id: AppId
  badge?: number
  row: number
  column: number
}

export interface LauncherPage {
  /** row-major cells of length columns × rows; null = empty slot */
  cells: (LauncherCell | null)[]
}

export interface LauncherLayout {
  /** grid pages (excluding the dock) */
  pages: LauncherPage[]
  dock: LauncherApp[]
}

export interface LauncherGrid {
  columns: number
  rows: number
  dock: number
}

/**
 * The home's ordered app list for a case — the single input the layout math
 * consumes. Every phone's home is data-driven from its case's threads (an
 * assistant thread promotes the assistant app) plus the live badges, so the
 * whole launcher stays testable against every case definition.
 */
export function homeAppsFor(
  threads: { service: string }[],
  badges: { notes?: number; messages?: number } = {},
  /** apps with nothing in them. They aren't there until there is. */
  empty: AppId[] = [],
): LauncherApp[] {
  // The ones that are always there come last, in the dock, so nothing moves when another one turns up.
  const all: LauncherApp[] = [
    { id: 'gallery' },
    { id: 'phone' },
    ...(threads.some((t) => t.service === 'assistant') ? [{ id: 'assistant' as const }] : []),
    { id: 'browser' },
    { id: 'messages', badge: badges.messages },
    { id: 'contacts' },
    { id: 'notes', badge: badges.notes },
    { id: 'settings' },
  ]
  return all.filter((a) => !empty.includes(a.id))
}

/** Which apps would open on an empty screen right now. */
export function emptyApps(c: CaseOS, os: OSState): AppId[] {
  const written = (assistant: boolean) => c.threads.some((t) => (t.service === 'assistant') === assistant
    && (visibleMessages(os, t.id).length > 0 || c.replies.some((r) => r.threadId === t.id && !os.sentReplies.includes(r.id) && (!r.requires || os.flags[r.requires]))))
  const has: Record<AppId, boolean> = {
    gallery: c.photos.some((p) => !p.requires || !!os.flags[p.requires]),
    phone: !!c.voicemails?.length || !!c.recents?.length,
    assistant: written(true),
    browser: c.pages.some((p) => os.inspected.includes(p.id)),
    messages: written(false),
    contacts: c.contacts.length > 0,
    notes: c.notes.length > 0 || os.evidence.length > 0,
    settings: true,
  }
  return (Object.keys(has) as AppId[]).filter((id) => !has[id])
}

const DEFAULT_GRID: LauncherGrid = {
  columns: IOS_HOME_GRID.columns,
  rows: IOS_HOME_GRID.rows,
  dock: IOS_HOME_GRID.dock,
}

/**
 * Lay out a case's apps: the leading apps fill the grid pages (row-major),
 * the trailing `grid.dock` apps dock. A list that fits the dock entirely
 * leaves the grid empty — the caller decides whether that's sensible.
 */
export function buildLauncherLayout(
  apps: LauncherApp[],
  grid: LauncherGrid = DEFAULT_GRID,
): LauncherLayout {
  const capacity = grid.columns * grid.rows
  const gridApps = apps.slice(0, Math.max(0, apps.length - grid.dock))
  const dock = apps.slice(Math.max(0, apps.length - grid.dock)).map(({ id, badge }) => ({ id, badge }))

  const pages: LauncherPage[] = []
  for (let start = 0; start < gridApps.length; start += capacity) {
    const slice = gridApps.slice(start, start + capacity)
    const cells: (LauncherCell | null)[] = Array.from({ length: capacity }, () => null)
    slice.forEach((app, index) => {
      cells[index] = {
        id: app.id,
        badge: app.badge,
        row: Math.floor(index / grid.columns),
        column: index % grid.columns,
      }
    })
    pages.push({ cells })
  }
  if (pages.length === 0) pages.push({ cells: Array.from({ length: capacity }, () => null) })

  return { pages, dock }
}

/** how many page dots the launcher shows (iOS hides dots for a single page) */
export function pageCount(layout: LauncherLayout): number {
  return layout.pages.length
}

export function showPageDots(layout: LauncherLayout): boolean {
  return pageCount(layout) > 1
}
