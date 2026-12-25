export interface Change {
  id: string
  /** Missing when the document was deleted or is no longer shared with us. */
  document?: { title: string; body: string; groups: string[]; updatedAt: string }
}

export interface Source {
  name: string
  changesSince(cursor: string | null): Promise<{ changes: Change[]; next: string; more: boolean }>
}

export interface Store {
  cursor(source: string): Promise<string | null>
  /** Saves the changes and the new cursor together, or neither of them. */
  commit(source: string, changes: Change[], cursor: string): Promise<void>
}

/** Reads everything that changed since last time. Safe to run twice. */
export async function syncSource(source: Source, store: Store) {
  let cursor = await store.cursor(source.name)
  let more = true
  const count = { saved: 0, deleted: 0 }

  while (more) {
    const page = await source.changesSince(cursor)
    await store.commit(source.name, page.changes, page.next)
    for (const change of page.changes) {
      if (change.document) count.saved++
      else count.deleted++
    }
    cursor = page.next
    more = page.more
  }
  return count
}

/** The safety net: compares full lists, because events and cursors can miss things. */
export function findDrift(inSource: Map<string, string>, inStore: Map<string, string>) {
  return {
    missing: [...inSource.keys()].filter((id) => !inStore.has(id)),
    outdated: [...inSource]
      .filter(([id, v]) => inStore.has(id) && inStore.get(id) !== v)
      .map(([id]) => id),
    orphaned: [...inStore.keys()].filter((id) => !inSource.has(id)),
  }
}
