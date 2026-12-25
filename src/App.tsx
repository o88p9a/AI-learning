import { Suspense, useEffect } from 'react'
import { DrillDownProvider } from './components/drill/DrillDown'
import { CourseMenu } from './components/CourseMenu'
import { findLesson } from './lessons/registry'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'
import { PAGES } from './pages/pages'

export function App() {
  const [page, section, step] = useHashRoute()
  const lesson = findLesson(page)
  const other = PAGES.find(({ id }) => id === page)
  const title = (lesson ?? other)?.title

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
        <Suspense fallback={<p className="page">Loading…</p>}>
          {lesson ? (
            <lesson.Component key={lesson.id} />
          ) : other ? (
            <other.Component section={section} step={step} />
          ) : (
            <Home />
          )}
        </Suspense>
      </main>
    </DrillDownProvider>
  )
}
