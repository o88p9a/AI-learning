export interface ToolRisk {
  /** Returns text an outsider could have written: web pages, emails, issues. */
  readsUntrusted?: boolean
  readsPrivate?: boolean
  /** Sends data out or changes something. */
  acts?: boolean
}

/** Tracks what one session has touched, and stops the dangerous combination. */
export class SessionGuard {
  private untrusted = false
  private private = false

  check(risk: ToolRisk): 'allow' | 'needs approval' {
    const untrusted = this.untrusted || Boolean(risk.readsUntrusted)
    const secret = this.private || Boolean(risk.readsPrivate)
    if (risk.acts && untrusted && secret) return 'needs approval'
    this.untrusted = untrusted
    this.private = secret
    return 'allow'
  }
}
