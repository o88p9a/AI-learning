import type { ReactNode } from 'react'

/** A page with an outline beside it. The outline is hidden where the page needs all the room. */
export function SideLayout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className="side-layout">
      <div className="side-panel side-outline">{nav}</div>
      <div className="side-main">{children}</div>
    </div>
  )
}
