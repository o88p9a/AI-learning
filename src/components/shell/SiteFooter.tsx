const REPOSITORY = 'https://github.com/o88p9a/AI-learning'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Your progress stays in this browser. Nothing is sent anywhere unless you play a video, or answer aloud in
        a browser that recognises speech online.
      </p>
      <nav aria-label="About this site">
        <a href="#/progress">Your progress</a>
        <a href={`${REPOSITORY}/issues/new`}>Report a mistake</a>
        <a href={REPOSITORY}>Source code</a>
      </nav>
    </footer>
  )
}
