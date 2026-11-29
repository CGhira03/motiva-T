export default function Anillo({ porcentaje }) {
  const r = 52
  const c = 2 * Math.PI * r
  const lleno = porcentaje === 1
  return (
    <div className="anillo">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#f3e6b3" strokeWidth="12" />
        <circle
          cx="64" cy="64" r={r} fill="none"
          stroke={lleno ? '#f5b700' : '#2f6f4f'}
          strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (porcentaje || 0))}
        />
      </svg>
      <div className="anillo-num">{porcentaje === null ? '–' : `${Math.round(porcentaje * 100)}%`}</div>
    </div>
  )
}