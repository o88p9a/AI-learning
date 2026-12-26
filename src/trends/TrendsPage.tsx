import { useEffect } from 'react'
import { CodeExample } from '../components/CodeExample'
import { SideLayout } from '../components/shell/SideLayout'
import { Tldr } from '../components/Tldr'
import { useCurrentSection, useSectionSpy } from '../lib/currentSection'
import { CHECKED } from './data'
import { HorizonChart } from './HorizonChart'
import { longDate } from './model'
import { AREAS, TRENDS, type Trend } from './sections'
import './trends.css'

function TrendSection({ trend }: { trend: Trend }) {
  const { Figure } = trend
  return (
    <section className="lesson-section" id={trend.id}>
      <h2>{trend.title}</h2>
      <Tldr example={trend.example}>{trend.tldr}</Tldr>
      <div className="prose">{trend.body}</div>
      <div className="figures">
        <Figure />
        <div className="trend-verdict">
          <div>
            <h3>What to do about it</h3>
            <p>{trend.advice}</p>
          </div>
          <div>
            <h3>How sure this is</h3>
            <p>{trend.certainty}</p>
          </div>
        </div>
        {trend.code && (
          <CodeExample
            title={trend.code.title}
            samples={[{ language: 'TypeScript', code: trend.code.text }]}
          />
        )}
        <div className="trend-sources">
          <h3>Sources</h3>
          <ul>
            {trend.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noreferrer">
                  {source.title}
                </a>{' '}
                <span className="soft">
                  {source.publisher}, {source.date}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const IDS = TRENDS.map((trend) => trend.id)

export function TrendsPage({ section }: { section: string | undefined }) {
  useSectionSpy(IDS)
  const here = useCurrentSection()

  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [section])

  const areas = AREAS.map((area) => (
    <div key={area}>
      <h2>{area}</h2>
      <ul>
        {TRENDS.filter((trend) => trend.area === area).map((trend) => (
          <li key={trend.id}>
            <a
              href={`#/trends/${trend.id}`}
              aria-current={trend.id === here ? 'location' : undefined}
            >
              {trend.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ))

  return (
    <SideLayout
      nav={
        <nav className="course-nav trend-outline" aria-label="On this page">
          {areas}
        </nav>
      }
    >
      <article className="trends">
        <div className="hero">
          <div className="page">
            <h1>Where AI is going</h1>
            <p>
              Each dot is a model that set a record: the longest task, in expert working time, that it
              finishes half the time. In three years that went from 4 minutes to about 17 hours.
            </p>
            <HorizonChart />
            <p className="hero-source">
              Data: <a href="https://metr.org/time-horizons/">METR, Time Horizon 1.1</a>. The tasks are
              mostly software, machine learning and security.
            </p>
          </div>
        </div>

        <div className="page">
          <div className="intro">
            <p>
              That chart is one trend. These are the nine that matter most if you build with AI,
              grouped by the part of the system they change. Sources were last checked on{' '}
              {longDate(CHECKED)}, and this field moves fast.
            </p>
          </div>
          <nav className="trend-index" aria-label="Trends">
            {areas}
          </nav>
          {TRENDS.map((trend) => (
            <TrendSection key={trend.id} trend={trend} />
          ))}
        </div>
      </article>
    </SideLayout>
  )
}
