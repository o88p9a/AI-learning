import { lazy, Suspense, useEffect } from 'react'
import { AttentionLesson } from './lessons/attention/AttentionLesson'
import { LESSON_ID } from './lessons/attention/sections'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'
import { TrendsPage } from './trends/TrendsPage'

const DesignPages = lazy(() => import('./exercises/DesignPages'))

export function App() {
  const [page, section, step] = useHashRoute()
  const isLesson = page === LESSON_ID
  const isDesign = page === 'design'
  const isTrends = page === 'trends'

  useEffect(() => {
    document.title = isLesson
      ? 'How attention works | AI Learning'
      : isDesign
        ? 'Design AI systems | AI Learning'
        : isTrends
          ? 'Where AI is going | AI Learning'
          : 'AI Learning'
    if (!section) window.scrollTo(0, 0)
  }, [isLesson, isDesign, isTrends, section])

  return (
    <>
      <header className="site-header">
        <a className="site-name" href="#/">
          AI Learning
        </a>
      </header>
      <main>
        {isLesson ? (
          <AttentionLesson section={section} />
        ) : isDesign ? (
          <Suspense fallback={<p className="page">Loading the exercises…</p>}>
            <DesignPages id={section} step={step} />
          </Suspense>
        ) : isTrends ? (
          <TrendsPage section={section} />
        ) : (
          <Home />
        )}
      </main>
    </>
  )
}
