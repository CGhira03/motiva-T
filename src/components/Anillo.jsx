export default function Anillo({ porcentaje }) {
  const r = 52
  const c = 2 * Math.PI * r
  const lleno = porcentaje === 1
  return (
    <div className="anillo">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle className="anillo-pista" cx="64" cy="64" r={r} fill="none" strokeWidth="12" />
        <circle
          className={`anillo-prog ${lleno ? 'lleno' : ''}`}
          cx="64" cy="64" r={r} fill="none"
          strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (porcentaje || 0))}
        />
      </svg>
      <div className="anillo-num">{porcentaje === null ? '–' : `${Math.round(porcentaje * 100)}%`}</div>
    </div>
  )
}