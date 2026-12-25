import { useEffect } from 'react'
import { AttentionLesson } from './lessons/attention/AttentionLesson'
import { LESSON_ID } from './lessons/attention/sections'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'
import { TrendsPage } from './trends/TrendsPage'

export function App() {
  const [page, section] = useHashRoute()
  const isLesson = page === LESSON_ID
  const isTrends = page === 'trends'

  useEffect(() => {
    document.title = isLesson
      ? 'How attention works | AI Learning'
      : isTrends
        ? 'Where AI is going | AI Learning'
        : 'AI Learning'
    if (!section) window.scrollTo(0, 0)
  }, [isLesson, isTrends, section])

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
        ) : isTrends ? (
          <TrendsPage section={section} />
        ) : (
          <Home />
        )}
      </main>
    </>
  )
}
