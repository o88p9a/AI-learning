import { Component, type ReactNode } from 'react'

/** Keeps the header and menu working when a page fails to load or crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page message-page">
        <h1>This page did not load</h1>
        <p>
          The connection may have dropped, or the site was updated while this tab was open. Reload to
          get the current version. Your saved progress is not affected.
        </p>
        <div className="row">
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a className="button quiet" href="#/">
            Go to the home page
          </a>
        </div>
      </div>
    )
  }
}
