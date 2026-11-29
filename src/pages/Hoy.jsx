import Anillo from '../components/Anillo'
import { hoy, ymd, numeroSemana } from '../logic/fechas'
import { textoBloque } from '../logic/plan'
import { bloquesDelDia, porcentajeDia, racha } from '../logic/progreso'
import { mensajeDelDia } from '../logic/mensajes'

export default function Hoy({ perfil, registros, onCambiar }) {
  const fecha = hoy()
  const clave = ymd(fecha)
  const semana = numeroSemana(fecha, perfil.inicio)
  const bloques = bloquesDelDia(fecha, perfil.plan)
  const hechos = registros[clave] || []
  const pct = porcentajeDia(fecha, perfil.plan, registros)
  const dias = racha(perfil.plan, registros, perfil.inicio)

  function alternar(i) {
    const nuevos = hechos.includes(i) ? hechos.filter((x) => x !== i) : [...hechos, i]
    onCambiar(clave, nuevos)
  }

  return (
    <>
      <h2 className="fecha">
        {fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
      </h2>
      <p className="suave">
        Semana {Math.min(semana, 8)} de 8{semana > 8 ? ' · mantenimiento' : ''}
      </p>

      <div className="tarjeta heroe">
        <Anillo porcentaje={pct} />
        <div>
          <div className="mensaje">{mensajeDelDia(pct, dias)}</div>
          <div className="suave">Racha: {dias} día{dias === 1 ? '' : 's'}</div>
        </div>
      </div>

      {bloques.length === 0 && <p className="suave">No hay bloques para hoy.</p>}

      {bloques.map((b, i) => {
        const listo = hechos.includes(i)
        return (
          <button
            key={i}
            className={`bloque ${listo ? 'listo' : ''}`}
            aria-pressed={listo}
            onClick={() => alternar(i)}
          >
            <span className="check">{listo ? '✓' : ''}</span>
            <span className="texto">{textoBloque(b, semana)}</span>
          </button>
        )
      })}
    </>
  )
}