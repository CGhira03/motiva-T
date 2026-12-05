import { useState } from 'react'
import { Icono } from './Icono.jsx'
import { Llama } from './Racha.jsx'
import { pasosDelDia, ultimosDias } from '../logic/metaPasos'
import { parseYmd } from '../logic/fechas'

const num = (v) => Math.round(v).toLocaleString('es-AR')
const INICIAL = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

export default function PasosHoy({ fecha, esHoy, pasos }) {
  const { meta, mapa, racha, onSumar, onTotal, onMeta, onIrARuta } = pasos
  const [panel, setPanel] = useState(null) // 'sumar' | 'meta' | null
  const [valor, setValor] = useState('')
  const [error, setError] = useState('')

  const d = pasosDelDia(mapa, fecha)
  const dias = ultimosDias(mapa, parseYmd(fecha), 7)
  const ayer = dias[5].pasos
  const diferencia = d.total - ayer
  const pct = Math.min(1, d.total / meta)
  const techo = Math.max(meta * 1.25, ...dias.map((x) => x.pasos * 1.05), 1)

  function abrir(p) {
    setPanel(panel === p ? null : p)
    setValor(p === 'meta' ? String(meta) : '')
    setError('')
  }

  async function confirmar(accion) {
    const n = Number(String(valor).replace(/\D/g, ''))
    if (!n) return setError('Escribí un número.')
    if (accion === 'meta' && (n < 500 || n > 50000)) return setError('La meta va entre 500 y 50.000 pasos.')
    if (accion !== 'meta' && n > 100000) return setError('Ese número parece demasiado alto.')
    try {
      if (accion === 'sumar') await onSumar(fecha, n)
      if (accion === 'total') await onTotal(fecha, n)
      if (accion === 'meta') await onMeta(Math.round(n / 100) * 100)
      setPanel(null)
      setValor('')
    } catch {
      setError('No se pudo guardar. Revisá tu conexión.')
    }
  }

  const comparacion =
    diferencia === 0 ? 'Igual que ayer' : `${diferencia > 0 ? '▲' : '▼'} ${num(Math.abs(diferencia))} ${diferencia > 0 ? 'más' : 'menos'} que ayer`

  return (
    <div className="tarjeta pasos-card">
      <div className="pasos-cab">
        <span className="pasos-icono"><Icono n="pasos" tam={26} /></span>
        <div className="pasos-num">
          <b>{num(d.total)}</b>
          <span>de {num(meta)} pasos</span>
        </div>
        {esHoy && (
          <button className="pasos-ajuste" onClick={() => abrir('meta')} aria-label="Cambiar la meta de pasos" aria-expanded={panel === 'meta'}>
            <Icono n="engranaje" tam={18} />
          </button>
        )}
      </div>

      {panel === 'meta' && (
        <div className="pasos-panel">
          <label>
            Tu meta diaria de pasos
            <input type="text" inputMode="numeric" value={valor} onChange={(e) => { setValor(e.target.value); setError('') }} />
          </label>
          <button className="boton" onClick={() => confirmar('meta')}>Guardar meta</button>
          {error && <p className="error">{error}</p>}
        </div>
      )}

      <div className="pasos-prog">
        <div className="barra-fina barra-pasos" aria-hidden="true">
          <i className={pct >= 1 ? 'cumplida' : ''} style={{ width: `${pct * 100}%` }} />
        </div>
        <b>{Math.round(pct * 100)}%</b>
      </div>

      <div className="pasos-estado">
        <span>
          {d.total >= meta
            ? `¡Meta cumplida!${d.total > meta ? ` +${num(d.total - meta)}` : ''}`
            : `Te faltan ${num(meta - d.total)} pasos`}
        </span>
        {racha > 0 && (
          <span className="pasos-racha"><Llama tam={15} /> {racha} {racha === 1 ? 'día' : 'días'} de meta</span>
        )}
      </div>
      <p className="pasos-detalle">
        {comparacion}
        {(d.act > 0 || d.extra > 0) && ` · ${num(d.act)} con GPS · ${num(d.extra)} a mano`}
      </p>

      <div className="pg" role="img" aria-label="Pasos de los últimos 7 días">
        <div className="pg-plot">
          <div className="pg-meta" style={{ bottom: `${(meta / techo) * 100}%` }}><span>meta</span></div>
          {dias.map((x, k) => (
            <div key={x.fecha} className="pg-col" title={`${x.fecha}: ${num(x.pasos)} pasos`}>
              <i
                className={`${x.pasos >= meta ? 'ok' : ''} ${k === 6 ? 'hoy' : ''} ${x.pasos === 0 ? 'cero' : ''}`}
                style={{ height: `${Math.max(2, (x.pasos / techo) * 100)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="pg-dias">
          {dias.map((x, k) => (
            <small key={x.fecha} className={k === 6 ? 'hoy' : ''}>{INICIAL[parseYmd(x.fecha).getDay()]}</small>
          ))}
        </div>
      </div>

      {esHoy && (
        <div className="pasos-acciones">
          <button className="boton" onClick={onIrARuta}><Icono n="pin" tam={18} /> Caminar o correr</button>
          <button className="boton secundario" onClick={() => abrir('sumar')} aria-expanded={panel === 'sumar'}>Sumar pasos</button>
        </div>
      )}

      {panel === 'sumar' && (
        <div className="pasos-panel">
          <div className="chips-rapidos">
            {[500, 1000, 2000].map((n) => (
              <button key={n} className="chip" onClick={() => onSumar(fecha, n)}>+{num(n)}</button>
            ))}
          </div>
          <label>
            Otra cantidad de pasos
            <input type="text" inputMode="numeric" value={valor} onChange={(e) => { setValor(e.target.value); setError('') }} placeholder="Ej: 3500" />
          </label>
          <div className="fila-botones">
            <button className="boton" onClick={() => confirmar('sumar')}>Sumar</button>
            <button className="boton secundario" onClick={() => confirmar('total')}>Es el total del día</button>
          </div>
          <p className="suave chico">
            La app cuenta los pasos de las salidas con GPS. Los del resto del día, sumalos acá. "Es el total del día" sirve para copiar lo que marca tu reloj o la app de salud: se descuentan los que ya contó la app.
          </p>
          {error && <p className="error">{error}</p>}
        </div>
      )}
    </div>
  )
}