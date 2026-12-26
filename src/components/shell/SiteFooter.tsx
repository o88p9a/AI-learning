import { useAccountState } from '../../account/AccountContext'

const REPOSITORY = 'https://github.com/o88p9a/AI-learning'

export function SiteFooter() {
  const account = useAccountState()
  return (
    <footer className="site-footer">
      <p>
        {account?.kind === 'member'
          ? 'Your progress and study sessions are saved in your account. Nothing else is sent anywhere unless you play a video, or answer aloud in a browser that recognises speech online.'
          : `Your progress stays in this browser. Nothing is sent anywhere unless you ${account ? 'sign in, ' : ''}play a video, or answer aloud in a browser that recognises speech online.`}
      </p>
      <nav aria-label="About this site">
        <a href="#/progress">Your progress</a>
        {account && <a href="privacy.html">Privacy</a>}
        <a href={`${REPOSITORY}/issues/new`}>Report a mistake</a>
        <a href={REPOSITORY}>Source code</a>
      </nav>
    </footer>
  )
}
