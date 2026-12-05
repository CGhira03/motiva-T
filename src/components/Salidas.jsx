import RutaMini from './RutaMini.jsx'
import { formatoDuracion, formatoKm, ritmoMinKm } from '../logic/gps'
import { parseYmd } from '../logic/fechas'

const NOMBRES = { caminata: 'Caminata', trote: 'Trote', carrera: 'Carrera' }
const fechaCorta = (f) => parseYmd(f).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })

export default function Salidas({ actividades, onBorrar }) {
  if (!actividades.length) {
    return <p className="suave chico">Todavía no hiciste salidas con GPS. Tocá "Timer" para empezar una.</p>
  }
  return (
    <div className="salidas">
      {actividades.slice(0, 10).map((a) => (
        <div key={a.id} className="salida">
          <RutaMini ruta={a.ruta} tam={60} />
          <div className="salida-datos">
            <b>{NOMBRES[a.tipo] || 'Salida'} · {fechaCorta(a.fecha)}</b>
            <span>{formatoKm(a.metros)} km · {formatoDuracion(a.segundos)} · {ritmoMinKm(a.metros, a.segundos)} min/km</span>
            <small>
              {(a.pasos || 0).toLocaleString('es-AR')} pasos{a.pasosFuente === 'estimado' ? ' (estimados)' : ''}
              {a.kcal ? ` · ~${a.kcal} kcal` : ''}
            </small>
          </div>
          <button className="quitar" aria-label="Borrar salida" onClick={() => { if (window.confirm('¿Borrar esta salida?')) onBorrar(a.id) }}>✕</button>
        </div>
      ))}
      {actividades.length > 10 && <p className="suave chico">Mostrando las 10 más recientes.</p>}
    </div>
  )
}