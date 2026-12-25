import { Suspense, useEffect } from 'react'
import { DrillDownProvider } from './components/drill/DrillDown'
import { findLesson } from './lessons/registry'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'
import { TrendsPage } from './trends/TrendsPage'

export function App() {
  const [page, section] = useHashRoute()
  const lesson = findLesson(page)
  const isTrends = page === 'trends'
  const title = isTrends ? 'Where AI is going' : lesson?.title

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
        {lesson ? (
          <Suspense fallback={<p className="page">Loading lesson…</p>}>
            <lesson.Component key={lesson.id} />
          </Suspense>
        ) : isTrends ? (
          <TrendsPage section={section} />
        ) : (
          <Home />
        )}
      </main>
    </DrillDownProvider>
  )
}
