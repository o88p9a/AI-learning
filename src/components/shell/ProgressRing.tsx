const RADIUS = 8
const LENGTH = 2 * Math.PI * RADIUS

/** An empty circle, a partly drawn one, or a filled one with a tick. The text beside it says the same. */
export function ProgressRing({ share }: { share: number }) {
  return (
    <svg className={`progress-ring ${share >= 1 ? 'full' : ''}`} viewBox="0 0 20 20" aria-hidden="true">
      <circle className="ring-track" cx={10} cy={10} r={RADIUS} />
      {share > 0 && share < 1 && (
        <circle
          className="ring-value"
          cx={10}
          cy={10}
          r={RADIUS}
          strokeDasharray={`${LENGTH * share} ${LENGTH}`}
          transform="rotate(-90 10 10)"
        />
      )}
      {share >= 1 && <path d="M6 10.2 8.8 13 14 7.4" />}
    </svg>
  )
}
