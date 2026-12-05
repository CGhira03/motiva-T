import { useState } from 'react'
import { numeroSemana, hoy } from '../logic/fechas'
import {
  racha, mejorRacha, resumenSemanas, estadisticas, resumenDia, formatoMin,
} from '../logic/progreso'
import { proximoHito } from '../logic/mensajes'
import PasosProgreso from '../components/PasosProgreso.jsx'
import { PESO_DEFAULT } from '../logic/catalogo'

function claseDia(d) {
  if (d.futuro) return 'futuro'
  if (d.pct === null) return 'libre'
  if (d.pct === 1) return 'completo'
  if (d.pct > 0) return 'parcial'
  return 'nada'
}

const num = (n) => n.toLocaleString('es-AR')

export default function Progreso({ perfil, registros, pasosInfo, actividades = [], onBorrarActividad }) {
  const { plan, inicio } = perfil
  const kg = perfil.pesoKg || PESO_DEFAULT
  const semanaActual = Math.min(numeroSemana(hoy(), inicio), 8)
  const [ver, setVer] = useState(semanaActual)

  const semanas = resumenSemanas(plan, registros, inicio)
  const { completos } = estadisticas(semanas)
  const actual = racha(plan, registros, inicio)
  const mejor = mejorRacha(plan, registros, inicio)
  const hito = proximoHito(actual)

  // Resumen de cada día (ejercicios, tiempo y calorías)
  const resumenes = semanas.map((s) => s.dias.map((d) => resumenDia(d.fecha, plan, registros, kg, inicio)))
  const total = { ejercicios: 0, minutos: 0, kcal: 0 }
  semanas.forEach((s, w) =>
    s.dias.forEach((d, i) => {
      if (d.futuro) return
      total.ejercicios += resumenes[w][i].ejercicios
      total.minutos += resumenes[w][i].minutos
      total.kcal += resumenes[w][i].kcal
    }),
  )

  const filas = semanas[ver - 1].dias.map((d, i) => ({ d, r: resumenes[ver - 1][i] }))
  const maxKcal = Math.max(1, ...filas.map(({ r }) => r.kcal))
  const sumaSemana = filas.reduce(
    (s, { d, r }) => (d.futuro ? s : { e: s.e + r.ejercicios, m: s.m + r.minutos, k: s.k + r.kcal }),
    { e: 0, m: 0, k: 0 },
  )

  return (
    <>
      <h2 className="titulo-pantalla">Tu avance</h2>

      <div className="stats">
        <div className="stat"><b>{actual}</b><span>racha actual</span></div>
        <div className="stat"><b>{mejor}</b><span>mejor racha</span></div>
        <div className="stat"><b>{completos}</b><span>días completos</span></div>
      </div>

      <div className="stats">
        <div className="stat"><b>{num(total.ejercicios)}</b><span>ejercicios hechos</span></div>
        <div className="stat"><b>{formatoMin(total.minutos)}</b><span>tiempo entrenado</span></div>
        <div className="stat"><b>{num(total.kcal)}</b><span>kcal estimadas</span></div>
      </div>
      <p className="suave chico">
        Totales desde el inicio. El tiempo cuenta solo el trabajo, sin descansos entre series. Las calorías se estiman con {kg} kg.
      </p>

      {pasosInfo && (
        <PasosProgreso resumen={pasosInfo.resumen} meta={pasosInfo.meta} actividades={actividades} onBorrar={onBorrarActividad} />
      )}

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
        <div className="selector-semana">
          <button className="boton-link chico" disabled={ver <= 1} onClick={() => setVer(ver - 1)}>‹</button>
          <h3>Día por día · Semana {ver}</h3>
          <button className="boton-link chico" disabled={ver >= 8} onClick={() => setVer(ver + 1)}>›</button>
        </div>

        {filas.map(({ d, r }) => (
          <div key={d.fecha.toISOString()} className={`fila-dia ${d.futuro ? 'futuro' : ''}`}>
            <div className="fd-fecha">
              <b>{d.fecha.toLocaleDateString('es-AR', { weekday: 'short' })}</b>
              <small>{d.fecha.toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' })}</small>
            </div>
            {r.total === 0 ? (
              <span className="suave fd-desc">Descanso</span>
            ) : d.futuro ? (
              <span className="suave fd-desc">{r.total} ejercicios planificados</span>
            ) : (
              <>
                <div className="fd-dato"><b>{r.ejercicios}/{r.total}</b><small>ejercicios</small></div>
                <div className="fd-dato"><b>{formatoMin(r.minutos)}</b><small>tiempo</small></div>
                <div className="fd-dato"><b>{num(r.kcal)}</b><small>kcal</small></div>
                <i className="fd-barra" style={{ width: `${(r.kcal / maxKcal) * 100}%` }} />
              </>
            )}
          </div>
        ))}

        <p className="suave chico" style={{ marginBottom: 0 }}>
          Semana {ver}: {sumaSemana.e} ejercicios · {formatoMin(sumaSemana.m)} · {num(sumaSemana.k)} kcal
        </p>
      </div>

      <div className="tarjeta">
        <h3>Calendario</h3>
        <p className="suave">Violeta: completo · violeta claro: parcial · rosado: sin hacer · gris: descanso.</p>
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
                className={`cal-dia ${claseDia(d)}`}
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