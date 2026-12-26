import { PATH_LESSONS } from '../lessons/path'

/** For an address that leads nowhere, or to a lesson that is still to be written. */
export function NotFound({ page }: { page: string }) {
  const planned = PATH_LESSONS.find(({ id }) => id === page)
  return (
    <div className="page message-page">
      <h1>{planned ? `“${planned.title}” is not written yet` : 'There is no page at this address'}</h1>
      <p>
        {planned
          ? planned.summary
          : 'The link may be mistyped or out of date. Search for the topic, or start from the list of lessons.'}
      </p>
      <div className="row">
        <a className="button" href="#/path">
          See all lessons
        </a>
        <a className="button quiet" href="#/">
          Go to the home page
        </a>
      </div>
    </div>
  )
}
