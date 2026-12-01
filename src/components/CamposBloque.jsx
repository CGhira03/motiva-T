import { porId, admiteProgresion, admiteIntervalos, INTERVALOS_DEFAULT } from '../logic/catalogo'

// Campos para ajustar un ejercicio: minutos, series y repeticiones, o tramos de trote y caminata
export default function CamposBloque({ b, onCambiar }) {
  const e = porId[b.ej]
  if (!e) return null
  const modo = b.prog ? 'prog' : b.intervalos ? 'iv' : 'cont'

  const num = (valor, alCambiar, etiqueta, placeholder) => (
    <label className="num">
      {etiqueta}
      <input
        type="number"
        inputMode="numeric"
        min="0"
        placeholder={placeholder}
        value={valor ?? ''}
        onChange={(ev) => alCambiar(Number(ev.target.value))}
      />
    </label>
  )
  const campo = (clave, etiqueta, placeholder) =>
    num(b[clave], (n) => onCambiar({ ...b, [clave]: n }), etiqueta, placeholder)
  const campoIv = (clave, etiqueta) =>
    num(b.intervalos?.[clave], (n) => onCambiar({ ...b, intervalos: { ...b.intervalos, [clave]: n } }), etiqueta)

  function cambiarModo(m) {
    const base = { ej: b.ej, min: b.min || 20 }
    if (m === 'iv') onCambiar({ ...base, intervalos: { ...INTERVALOS_DEFAULT } })
    else if (m === 'prog') onCambiar({ ...base, min: 30, prog: true })
    else onCambiar(base)
  }

  return (
    <>
      {admiteIntervalos(e) && (
        <label>
          Modo
          <select value={modo} onChange={(ev) => cambiarModo(ev.target.value)}>
            <option value="cont">Continuo</option>
            <option value="iv">Alternar trote y caminata</option>
            {admiteProgresion(e) && <option value="prog">Progresivo (sube cada 2 semanas)</option>}
          </select>
        </label>
      )}
      <div className="ej-campos">
        {e.medida === 't' && modo === 'cont' && campo('min', 'Minutos')}
        {e.medida === 't' && modo === 'iv' && (
          <>
            {campoIv('trote', 'Min. de trote')}
            {campoIv('camina', 'Min. de caminata')}
            {campoIv('vueltas', 'Vueltas')}
          </>
        )}
        {e.medida === 's' && <>{campo('series', 'Series')}{campo('seg', 'Segundos')}{campo('descanso', 'Descanso (s)', 'auto')}</>}
        {e.medida === 'r' && <>{campo('series', 'Series')}{campo('reps', 'Repeticiones')}{campo('descanso', 'Descanso (s)', 'auto')}</>}
      </div>
      {modo === 'prog' && (
        <p className="suave chico">Empieza con tramos de trote y caminata y sube cada 2 semanas hasta 30 min seguidos.</p>
      )}
    </>
  )
}