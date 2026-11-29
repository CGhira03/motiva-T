import { useState } from 'react'
import { OBJETIVOS, generarPlan } from '../logic/generador'
import { PLAN_DEFAULT } from '../logic/plan'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const aTextos = (plan) =>
  Object.fromEntries(DIAS.map((_, i) => [i, (plan[i] || []).join('\n')]))

const aPlan = (textos) =>
  Object.fromEntries(
    DIAS.map((_, i) => [
      i,
      (textos[i] || '')
        .split('\n')
        .map((l) => l.trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 10),
    ]),
  )

export default function Rutinas({ perfil, onGuardarPlan }) {
  const [textos, setTextos] = useState(aTextos(perfil.plan))
  const [objetivo, setObjetivo] = useState('correr')
  const [dias, setDias] = useState(4)
  const [minutos, setMinutos] = useState(30)
  const [estado, setEstado] = useState('')

  const cambiado = JSON.stringify(aPlan(textos)) !== JSON.stringify(perfil.plan)

  function generar() {
    setTextos(aTextos(generarPlan(objetivo, dias, minutos)))
    setEstado('Rutina generada. Revisala abajo y tocá Guardar plan.')
  }

  function restaurar() {
    setTextos(aTextos(PLAN_DEFAULT))
    setEstado('Plan original cargado. Tocá Guardar plan para confirmarlo.')
  }

  async function guardar() {
    setEstado('Guardando…')
    try {
      await onGuardarPlan(aPlan(textos))
      setEstado('Plan guardado ✓')
    } catch {
      setEstado('No se pudo guardar. Revisá tu conexión.')
    }
  }

  return (
    <>
      <h2 className="titulo-pantalla">Rutinas</h2>

      <div className="tarjeta">
        <h3>Crear una rutina</h3>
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
        <button className="boton secundario" onClick={generar}>Generar rutina</button>
      </div>

      <div className="tarjeta">
        <h3>Tu plan semanal</h3>
        <p className="suave">
          Un bloque por línea. Dejá un día vacío para que sea de descanso. Escribí {'{trote}'} para
          que el trote se ajuste solo según la semana.
        </p>
        {DIAS.map((nombre, i) => (
          <label key={i}>
            {nombre}
            <textarea
              rows={Math.max(2, textos[i].split('\n').length)}
              value={textos[i]}
              onChange={(e) => { setTextos({ ...textos, [i]: e.target.value }); setEstado('') }}
            />
          </label>
        ))}
        <button className="boton" onClick={guardar} disabled={!cambiado}>Guardar plan</button>
        <button className="boton-link" onClick={restaurar}>Volver al plan original</button>
        <p className="suave" role="status">{estado}</p>
        <p className="suave">
          Si cambiás el orden de los bloques de días que ya hiciste, las tildes pueden quedar
          corridas. Conviene editar solo de hoy en adelante.
        </p>
      </div>
    </>
  )
}