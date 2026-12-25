import { useState } from 'react'

interface Props {
  id: string
  title: string
  author: string
  /** Why it is worth the time, and which part matters here. */
  why: string
  /** Seconds into the video. */
  start?: number
}

/** Loads the YouTube player only when asked, so reading a lesson sends nothing to YouTube. */
export function Video({ id, title, author, why, start = 0 }: Props) {
  const [open, setOpen] = useState(false)
  const time = `${Math.floor(start / 60)}:${String(start % 60).padStart(2, '0')}`

  return (
    <section className="video" aria-label={`Video: ${title}`}>
      {open ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&start=${start}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          // YouTube refuses to play embeds that arrive without a referrer.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="video-play" onClick={() => setOpen(true)}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <path d="M17 11v26l21-13z" />
          </svg>
          {start > 0 ? `Play from ${time}` : 'Play video'}
        </button>
      )}
      <div className="video-text">
        <h3>{title}</h3>
        <p>{author}</p>
        <p>{why}</p>
        <a href={`https://www.youtube.com/watch?v=${id}${start > 0 ? `&t=${start}s` : ''}`}>
          Watch on YouTube
        </a>
      </div>
    </section>
  )
}
