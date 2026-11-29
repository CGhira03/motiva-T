import { numeroSemana, hoy } from '../logic/fechas'
import { racha, mejorRacha, resumenSemanas, estadisticas } from '../logic/progreso'
import { proximoHito } from '../logic/mensajes'

function colorDia(d) {
  if (d.futuro) return { background: '#f4f7f5', opacity: 0.55 }
  if (d.pct === null) return { background: '#e6ece8' }
  if (d.pct === 1) return { background: '#2f6f4f', color: '#fff' }
  if (d.pct > 0) return { background: '#9ccbb0' }
  return { background: '#f1d3cd' }
}

export default function Progreso({ perfil, registros }) {
  const { plan, inicio } = perfil
  const semanas = resumenSemanas(plan, registros, inicio)
  const { hechos, completos } = estadisticas(semanas)
  const actual = racha(plan, registros, inicio)
  const mejor = mejorRacha(plan, registros, inicio)
  const semanaActual = Math.min(numeroSemana(hoy(), inicio), 8)
  const hito = proximoHito(actual)

  return (
    <>
      <h2 className="titulo-pantalla">Tu avance</h2>

      <div className="stats">
        <div className="stat"><b>{actual}</b><span>racha actual</span></div>
        <div className="stat"><b>{mejor}</b><span>mejor racha</span></div>
        <div className="stat"><b>{completos}</b><span>días completos</span></div>
      </div>
      <p className="suave">{hechos} bloques hechos desde el inicio.</p>

      <div className="tarjeta">
        <h3>Cumplimiento por semana</h3>
        <div className="barras">
          {semanas.map((s) => (
            <div key={s.numero} className={`barra-col ${s.numero === semanaActual ? 'actual' : ''}`}>
              <span className="barra-valor">{s.pct === null ? '–' : `${Math.round(s.pct * 100)}%`}</span>
              <div className="barra-pista">
                <i style={{ height: `${s.pct === null ? 0 : Math.max(3, s.pct * 100)}%` }} />
              </div>
              <span>S{s.numero}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="tarjeta">
        <h3>Calendario</h3>
        <p className="suave">Verde: completo · verde claro: parcial · rosado: sin hacer · gris: descanso.</p>
        <div className="calendario">
          {semanas[0].dias.map((d, i) => (
            <span key={i} className="cal-cab">
              {d.fecha.toLocaleDateString('es-AR', { weekday: 'narrow' })}
            </span>
          ))}
          {semanas.flatMap((s) =>
            s.dias.map((d) => (
              <div
                key={d.fecha.toISOString()}
                className="cal-dia"
                style={colorDia(d)}
                title={d.fecha.toLocaleDateString('es-AR')}
              >
                {d.fecha.getDate()}
              </div>
            )),
          )}
        </div>
      </div>

      <div className="tarjeta">
        <h3>Próxima meta</h3>
        <p className="suave">
          {hito
            ? `Te faltan ${hito.faltan} día${hito.faltan > 1 ? 's' : ''} para ${hito.texto}.`
            : 'Superaste todas las metas. Seguí así.'}
        </p>
      </div>
    </>
  )
}