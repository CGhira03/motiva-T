export function Mancuerna({ alto = 24 }) {
  return (
    <svg
      className="mancuerna"
      viewBox="0 0 371 178"
      height={alto}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="0" y="26" width="36" height="126" rx="18" />
      <rect x="46" y="0" width="50" height="178" rx="25" />
      <rect x="106" y="73" width="160" height="32" />
      <rect x="276" y="0" width="50" height="178" rx="25" />
      <rect x="336" y="26" width="35" height="126" rx="17.5" />
    </svg>
  )
}

export default function Logo({ grande = false }) {
  return (
    <div className={`logo ${grande ? 'grande' : ''}`} role="img" aria-label="Motiva-T">
      <Mancuerna />
      <span className="logo-texto" aria-hidden="true">
        Motiva
        <svg className="flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L19 5M8 5h11v11" />
        </svg>
        T
      </span>
    </div>
  )
}