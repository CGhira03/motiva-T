import { useState } from 'react'
import { diaSemana, hoy, numeroSemana } from '../logic/fechas'
import {
  PESO_DEFAULT, porId, esLibre, bloqueNuevo, limpiarBloque, caloriasBloque,
} from '../logic/catalogo'
import SelectorEjercicio from '../components/SelectorEjercicio.jsx'
import Encuesta from '../components/Encuesta.jsx'
import CamposBloque from '../components/CamposBloque.jsx'
import { Icono, IconoEjercicio } from '../components/Icono.jsx'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const CORTO = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MAX = 16

const copiar = (p) => Object.fromEntries(DIAS.map((_, i) => [i, [...(p[i] || [])]]))
const limpiar = (p) =>
  Object.fromEntries(
    DIAS.map((_, i) => [i, (p[i] || []).map(limpiarBloque).filter(Boolean).slice(0, MAX)]),
  )
const estaVacio = (p) => DIAS.every((_, i) => !(p[i] || []).length)

function EditorBloque({ b, kg, semana, onCambiar }) {
  const e = porId[b.ej]
  if (!e) return <div className="ej-fila suave">Ejercicio no disponible</div>
  return (
    <div className="ej-fila">
      <div className="ej-cab">
        <IconoEjercicio e={e} tam={22} />
        <b>{e.nombre}</b>
        <span className="kcal-estim">~{caloriasBloque(b, kg, semana)} kcal</span>
      </div>
      <CamposBloque b={b} onCambiar={onCambiar} />
    </div>
  )
}

export default function Rutinas({ perfil, onGuardarPlan, onIrAPerfil }) {
  const [plan, setPlan] = useState(copiar(perfil.plan))
  const [dia, setDia] = useState(diaSemana(hoy()))
  const [selector, setSelector] = useState(false)
  const [encuesta, setEncuesta] = useState(false)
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

  function usarRutina(nuevo) {
    setPlan(copiar(nuevo))
    setEncuesta(false)
    setEstado('Rutina cargada. Revisala día por día y tocá Guardar plan.')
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
          Todavía no tenés rutina. Respondé unas preguntas y te ofrecemos opciones, o agregá ejercicios día por día.
        </p>
      )}
      {!perfil.pesoKg && (
        <p className="suave chico">
          Las calorías se estiman con 70 kg.{' '}
          <button className="enlace" onClick={onIrAPerfil}>Cargá tu peso en el perfil</button> para afinarlas.
        </p>
      )}

      <div className="tarjeta">
        <h3>Armar mi rutina</h3>
        <p className="suave" style={{ marginTop: 0 }}>
          Respondé unas preguntas sobre tu objetivo, tu tiempo y tu equipo, y te ofrecemos rutinas a tu medida.
        </p>
        <button className="boton" onClick={() => setEncuesta(true)}>Empezar</button>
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
                <div className="ej-cab"><Icono n="texto" tam={22} /><b>Texto del plan anterior</b></div>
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
      {encuesta && <Encuesta perfil={perfil} onElegir={usarRutina} onCerrar={() => setEncuesta(false)} />}
    </>
  )
}