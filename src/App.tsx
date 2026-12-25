import { lazy, Suspense, useEffect } from 'react'
import { DrillDownProvider } from './components/drill/DrillDown'
import { findLesson } from './lessons/registry'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'

const TrendsPage = lazy(() =>
  import('./trends/TrendsPage').then((module) => ({ default: module.TrendsPage })),
)

export function App() {
  const [page, section] = useHashRoute()
  const lesson = findLesson(page)
  const title = lesson?.title ?? (page === 'trends' ? 'Where AI is going' : undefined)

  useEffect(() => {
    document.title = title ? `${title} | AI Learning` : 'AI Learning'
  }, [title])

  useEffect(() => {
    if (!section) window.scrollTo(0, 0)
  }, [page, section])

  return (
    <DrillDownProvider>
      <header className="site-header">
        <a className="site-name" href="#/">
          AI Learning
        </a>
      </header>
      <main>
        <Suspense fallback={<p className="page">Loading…</p>}>
          {lesson ? (
            <lesson.Component key={lesson.id} />
          ) : page === 'trends' ? (
            <TrendsPage section={section} />
          ) : (
            <Home />
          )}
        </Suspense>
      </main>
    </DrillDownProvider>
  )
}
