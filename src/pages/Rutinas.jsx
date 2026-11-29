import { useState } from 'react'
import { OBJETIVOS, generarPlan } from '../logic/generador'
import { diaSemana, hoy, numeroSemana } from '../logic/fechas'
import {
  PESO_DEFAULT, porId, esLibre, bloqueNuevo, limpiarBloque, caloriasBloque, admiteProgresion,
} from '../logic/catalogo'
import SelectorEjercicio from '../components/SelectorEjercicio.jsx'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const CORTO = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MAX = 12

const copiar = (p) => Object.fromEntries(DIAS.map((_, i) => [i, [...(p[i] || [])]]))
const limpiar = (p) =>
  Object.fromEntries(
    DIAS.map((_, i) => [i, (p[i] || []).map(limpiarBloque).filter(Boolean).slice(0, MAX)]),
  )
const estaVacio = (p) => DIAS.every((_, i) => !(p[i] || []).length)

function EditorBloque({ b, kg, semana, onCambiar }) {
  const e = porId[b.ej]
  if (!e) return <div className="ej-fila suave">Ejercicio no disponible</div>
  const progresivo = admiteProgresion(e) && b.prog
  const campo = (clave, etiqueta) => (
    <label className="num">
      {etiqueta}
      <input
        type="number"
        inputMode="numeric"
        min="1"
        value={b[clave] ?? ''}
        onChange={(ev) => onCambiar({ ...b, [clave]: Number(ev.target.value) })}
      />
    </label>
  )
  return (
    <div className="ej-fila">
      <div className="ej-cab"><span aria-hidden="true">{e.icono}</span><b>{e.nombre}</b></div>
      <div className="ej-campos">
        {e.medida === 't' && !progresivo && campo('min', 'Minutos')}
        {e.medida === 's' && <>{campo('series', 'Series')}{campo('seg', 'Segundos')}</>}
        {e.medida === 'r' && <>{campo('series', 'Series')}{campo('reps', 'Repeticiones')}</>}
        <span className="kcal-estim">~{caloriasBloque(b, kg, semana)} kcal</span>
      </div>
      {admiteProgresion(e) && (
        <label className="check-lin">
          <input
            type="checkbox"
            checked={!!b.prog}
            onChange={(ev) => onCambiar({ ...b, prog: ev.target.checked })}
          />
          Progresivo: sube solo cada 2 semanas hasta 30 min seguidos
        </label>
      )}
    </div>
  )
}

export default function Rutinas({ perfil, onGuardarPlan, onIrAPerfil }) {
  const [plan, setPlan] = useState(copiar(perfil.plan))
  const [dia, setDia] = useState(diaSemana(hoy()))
  const [verGen, setVerGen] = useState(estaVacio(perfil.plan))
  const [selector, setSelector] = useState(false)
  const [objetivo, setObjetivo] = useState('correr')
  const [dias, setDias] = useState(4)
  const [minutos, setMinutos] = useState(30)
  const [estado, setEstado] = useState('')

  const kg = perfil.pesoKg || PESO_DEFAULT
  const semana = numeroSemana(hoy(), perfil.inicio)
  const cambiado = JSON.stringify(limpiar(plan)) !== JSON.stringify(limpiar(perfil.plan))
  const bloques = plan[dia]

  function actualizar(fn) {
    setPlan((p) => ({ ...p, [dia]: fn([...p[dia]]) }))
    setEstado('')
  }
  const editar = (i, valor) => actualizar((b) => { b[i] = valor; return b })
  const quitar = (i) => actualizar((b) => b.filter((_, j) => j !== i))
  const agregar = (valor) => actualizar((b) => (b.length >= MAX ? b : [...b, valor]))
  const mover = (i, d) =>
    actualizar((b) => {
      const j = i + d
      if (j < 0 || j >= b.length) return b
      ;[b[i], b[j]] = [b[j], b[i]]
      return b
    })

  function generar() {
    setPlan(copiar(generarPlan(objetivo, dias, minutos)))
    setVerGen(false)
    setEstado('Rutina generada. Revisala día por día y tocá Guardar plan.')
  }

  function descartar() {
    setPlan(copiar(perfil.plan))
    setEstado('Cambios descartados.')
  }

  async function guardar() {
    setEstado('Guardando…')
    try {
      const limpio = limpiar(plan)
      await onGuardarPlan(limpio)
      setPlan(copiar(limpio))
      setEstado('Plan guardado ✓')
    } catch (e) {
      setEstado(`No se pudo guardar (${e.code || e.message}).`)
    }
  }

  return (
    <>
      <h2 className="titulo-pantalla">Rutinas</h2>
      {estaVacio(perfil.plan) && (
        <p className="suave">
          Todavía no tenés rutina. Armá una base con el generador o agregá ejercicios día por día.
        </p>
      )}
      {!perfil.pesoKg && (
        <p className="suave chico">
          Las calorías se estiman con 70 kg.{' '}
          <button className="enlace" onClick={onIrAPerfil}>Cargá tu peso en el perfil</button> para afinarlas.
        </p>
      )}

      <div className="tarjeta">
        <button className="encabezado-plegable" onClick={() => setVerGen(!verGen)} aria-expanded={verGen}>
          <span>
            <b>Generador de rutinas</b>
            <small>Armá una base y después ajustala</small>
          </span>
          <span aria-hidden="true" className="mas">{verGen ? '−' : '+'}</span>
        </button>
        {verGen && (
          <div className="generador">
            <label>
              Objetivo
              <select value={objetivo} onChange={(e) => setObjetivo(e.target.value)}>
                {Object.entries(OBJETIVOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>
              Días de entrenamiento por semana
              <select value={dias} onChange={(e) => setDias(Number(e.target.value))}>
                {[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>
              Minutos de caminata
              <select value={minutos} onChange={(e) => setMinutos(Number(e.target.value))}>
                {[20, 30, 45].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button className="boton" onClick={generar}>Generar rutina</button>
          </div>
        )}
      </div>

      <div className="tira" role="group" aria-label="Días de la semana">
        {DIAS.map((nombre, i) => (
          <button
            key={i}
            className={`dia-chip ${dia === i ? 'activo' : ''} ${plan[i].length ? '' : 'libre'}`}
            aria-pressed={dia === i}
            aria-label={`${nombre}: ${plan[i].length} ejercicios`}
            onClick={() => setDia(i)}
          >
            <span>{CORTO[i]}</span>
            <b>{plan[i].length || '–'}</b>
          </button>
        ))}
      </div>

      <div className="tarjeta">
        <h3>{DIAS[dia]}</h3>
        {bloques.length === 0 && (
          <p className="suave">Día de descanso. Agregá un ejercicio si querés entrenar.</p>
        )}

        {bloques.map((b, i) => (
          <div className="bloque-edit" key={i}>
            <div className="orden">
              <button aria-label="Subir ejercicio" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
              <button aria-label="Bajar ejercicio" disabled={i === bloques.length - 1} onClick={() => mover(i, 1)}>↓</button>
            </div>
            {esLibre(b) ? (
              <div className="ej-fila">
                <div className="ej-cab"><span aria-hidden="true">📝</span><b>Texto del plan anterior</b></div>
                <p className="suave chico texto-antiguo">{b}</p>
              </div>
            ) : (
              <EditorBloque b={b} kg={kg} semana={semana} onCambiar={(nuevo) => editar(i, nuevo)} />
            )}
            <button className="quitar" aria-label="Quitar ejercicio" onClick={() => quitar(i)}>✕</button>
          </div>
        ))}

        <div className="rapidos">
          <button className="chip sel" disabled={bloques.length >= MAX} onClick={() => setSelector(true)}>
            + Agregar del catálogo
          </button>
        </div>
        <p className="suave chico">
          Si cambiás el orden de días que ya hiciste, las tildes pueden quedar corridas.
        </p>
      </div>

      {cambiado && (
        <div className="guardar-flotante">
          <button className="boton" onClick={guardar}>Guardar plan</button>
          <button className="boton secundario" onClick={descartar}>Descartar</button>
        </div>
      )}
      <p className="suave centrado" role="status">{estado}</p>

      {selector && (
        <SelectorEjercicio
          kg={kg}
          onCerrar={() => setSelector(false)}
          onElegir={(e) => { agregar(bloqueNuevo(e)); setSelector(false) }}
        />
      )}
    </>
  )
}