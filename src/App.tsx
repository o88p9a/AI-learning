import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { useAccount } from './account/AccountContext'
import { DrillDownProvider } from './components/drill/DrillDown'
import { CourseNav } from './components/shell/CourseNav'
import { ErrorBoundary } from './components/shell/ErrorBoundary'
import { SideLayout } from './components/shell/SideLayout'
import { SiteFooter } from './components/shell/SiteFooter'
import { SiteHeader } from './components/shell/SiteHeader'
import { useHashRoute } from './lib/useHashRoute'
import { findLesson } from './lessons/registry'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { PathPage } from './pages/PathPage'
import { ProgressPage } from './pages/ProgressPage'
import { PAGES } from './pages/pages'

const AccountPage = lazy(() => import('./account/AccountPage'))

export function App() {
  const [page, section, step] = useHashRoute()
  const lesson = findLesson(page)
  const other = PAGES.find(({ id }) => id === page)
  const account = useAccount()
  const { title, content } = resolve()
  const main = useRef<HTMLElement>(null)
  const shown = useRef(page)

  function resolve(): { title?: string; content: ReactNode } {
    if (lesson) return { title: lesson.title, content: <lesson.Component key={lesson.id} /> }
    if (other)
      return { title: other.title, content: <other.Component section={section} step={step} /> }
    if (page === undefined) return { content: <Home /> }
    if (page === 'path') return { title: 'All lessons', content: <PathPage stage={section} /> }
    if (page === 'progress') return { title: 'Your progress', content: <ProgressPage /> }
    if (page === 'account' && account)
      return { title: 'Your account', content: <AccountPage account={account} section={section} token={step} /> }
    return { title: 'Page not found', content: <NotFound page={page} /> }
  }

  useEffect(() => {
    document.title = title ? `${title} | AI Learning` : 'AI Learning'
  }, [title])

  useEffect(() => {
    if (!section) window.scrollTo(0, 0)
  }, [page, section])

  useEffect(() => {
    // A link to another page moves the keyboard there too, as a page load would.
    if (shown.current !== page) main.current?.focus({ preventScroll: true })
    shown.current = page
  }, [page])

  const body = (
    <ErrorBoundary key={page}>
      <Suspense fallback={<Loading />}>{content}</Suspense>
    </ErrorBoundary>
  )

  return (
    <DrillDownProvider>
      <button type="button" className="skip-link" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <SiteHeader page={page} lesson={lesson} />
      <main ref={main} tabIndex={-1}>
        {lesson ? <SideLayout nav={<CourseNav current={lesson} />}>{body}</SideLayout> : body}
      </main>
      <SiteFooter />
    </DrillDownProvider>
  )
}

/** Holds the page's place, so the footer does not jump up while a lesson loads. */
function Loading() {
  return (
    <div className="page loading" role="status">
      <span className="visually-hidden">Loading</span>
      <span />
      <span />
      <span />
    </div>
  )
}
