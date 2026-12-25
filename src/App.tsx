import { Suspense, useEffect } from 'react'
import { DrillDownProvider } from './components/drill/DrillDown'
import { CourseMenu } from './components/CourseMenu'
import { findLesson } from './lessons/registry'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'

export function App() {
  const [page, section] = useHashRoute()
  const lesson = findLesson(page)
  const title = lesson?.title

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
        <CourseMenu current={lesson} />
      </header>
      <main>
        {lesson ? (
          <Suspense fallback={<p className="page">Loading lesson…</p>}>
            <lesson.Component key={lesson.id} />
          </Suspense>
        ) : (
          <Home />
        )}
      </main>
    </DrillDownProvider>
  )
}
