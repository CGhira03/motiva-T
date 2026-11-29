const PANTALLAS = [
  ['hoy', 'Hoy'],
  ['progreso', 'Progreso'],
  ['rutinas', 'Rutinas'],
  ['timer', 'Timer'],
]

export default function BarraNav({ actual, onCambiar }) {
  return (
    <nav className="nav">
      {PANTALLAS.map(([id, nombre]) => (
        <button
          key={id}
          className={actual === id ? 'activo' : ''}
          aria-current={actual === id ? 'page' : undefined}
          onClick={() => onCambiar(id)}
        >
          {nombre}
        </button>
      ))}
    </nav>
  )
}