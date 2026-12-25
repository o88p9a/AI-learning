/** Hours after midnight for a small day of changes, and how soon each way of listening sees them. */
export interface DayEvent {
  id: string
  hour: number
  name: string
  kind: 'edit' | 'access' | 'delete'
  /** The source sent the event, but it never arrived. */
  lost?: boolean
}

export const DAY: readonly DayEvent[] = [
  { id: 'edit', hour: 9.25, name: 'The refund rule is edited', kind: 'edit' },
  {
    id: 'lost',
    hour: 11.5,
    name: 'The price list is edited, but the event gets lost',
    kind: 'edit',
    lost: true,
  },
  { id: 'access', hour: 13.75, name: 'The bonus plan is limited to HR', kind: 'access' },
  { id: 'delete', hour: 16.4, name: 'A page with a wrong phone number is deleted', kind: 'delete' },
]

export type Way = 'events' | 'edited' | 'full'

const EVENT_DELAY = 1 / 60
const NIGHT = 26

/** Hours until the copy is right again, or null if this never happens. */
export function noticedAfter(event: DayEvent, ways: ReadonlySet<Way>): number | null {
  const delays: number[] = []
  if (ways.has('events') && !event.lost) delays.push(EVENT_DELAY)
  // “Pages edited since 9:00” lists neither deleted pages nor pages with new permissions.
  if (ways.has('edited') && event.kind === 'edit')
    delays.push(Math.floor(event.hour) + 1 - event.hour)
  if (ways.has('full')) delays.push(NIGHT - event.hour)
  return delays.length ? Math.min(...delays) : null
}

/** Rows to rewrite after a change, for the two ways to store who may read a passage. */
export function rowsToWrite(
  change: 'person' | 'folder',
  stored: 'people' | 'groups',
  passages: { visibleToGroup: number; inFolder: number },
): number {
  if (change === 'folder') return passages.inFolder
  return stored === 'people' ? passages.visibleToGroup : 1
}
