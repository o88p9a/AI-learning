import { useEffect } from 'react'
import { AttentionLesson } from './lessons/attention/AttentionLesson'
import { LESSON_ID } from './lessons/attention/sections'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'

export function App() {
  const [page, section] = useHashRoute()
  const isLesson = page === LESSON_ID

  useEffect(() => {
    document.title = isLesson ? 'How attention works | AI Learning' : 'AI Learning'
    if (!section) window.scrollTo(0, 0)
  }, [isLesson, section])

  return (
    <>
      <header className="site-header">
        <a className="site-name" href="#/">
          AI Learning
        </a>
      </header>
      <main>{isLesson ? <AttentionLesson section={section} /> : <Home />}</main>
    </>
  )
}
