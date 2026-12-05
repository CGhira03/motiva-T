import { useRef, useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Insignias from '../components/Insignias.jsx'
import { reducirFoto, descargarAlarma, descargarDatos } from '../logic/utilesPerfil'
import { resumenSemanas, estadisticas, mejorRacha } from '../logic/progreso'
import { calcularInsignias } from '../logic/insignias'

const aTxt = (v) => (v == null ? '' : String(v))
const aNum = (t) => {
  if (!t.trim()) return null
  const n = Number(t.replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}
const desdePerfil = (p) => ({
  nombre: p.nombre || '',
  edad: aTxt(p.edad),
  alturaCm: aTxt(p.alturaCm),
  pesoKg: aTxt(p.pesoKg),
  horario: p.horario || '',
  foto: p.foto || '',
})

const PESTANAS = [['datos', 'Datos'], ['insignias', 'Insignias'], ['config', 'Configuración']]

export default function Perfil({ perfil, registros, email, onGuardar, pestana, onPestana, pasosResumen }) {
  const [f, setF] = useState(desdePerfil(perfil))
  const [msg, setMsg] = useState({ ok: true, texto: '' })
  const [guardando, setGuardando] = useState(false)
  const archivo = useRef(null)

  const sinGuardar = JSON.stringify(desdePerfil(perfil)) !== JSON.stringify(f)

  const cambiar = (k, v) => {
    setF((x) => ({ ...x, [k]: v }))
    setMsg({ ok: true, texto: '' })
  }

  async function elegirFoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      cambiar('foto', await reducirFoto(file))
    } catch (err) {
      setMsg({ ok: false, texto: err.message })
    }
  }

  function validar() {
    const edad = aNum(f.edad)
    const alt = aNum(f.alturaCm)
    const peso = aNum(f.pesoKg)
    if (Number.isNaN(edad) || (edad !== null && (edad < 10 || edad > 100))) return 'La edad tiene que estar entre 10 y 100.'
    if (Number.isNaN(alt) || (alt !== null && (alt < 100 || alt > 250))) return 'La altura va en centímetros, entre 100 y 250.'
    if (Number.isNaN(peso) || (peso !== null && (peso < 30 || peso > 250))) return 'El peso va en kilos, entre 30 y 250.'
    return ''
  }

  async function guardar() {
    const error = validar()
    if (error) return setMsg({ ok: false, texto: error })
    const edad = aNum(f.edad)
    const alt = aNum(f.alturaCm)
    const peso = aNum(f.pesoKg)
    const datos = {
      nombre: f.nombre.trim().slice(0, 40),
      edad: edad === null ? null : Math.round(edad),
      alturaCm: alt === null ? null : Math.round(alt),
      pesoKg: peso === null ? null : Math.round(peso * 10) / 10,
      horario: f.horario,
      foto: f.foto,
    }
    setGuardando(true)
    try {
      await onGuardar(datos)
      setF(desdePerfil(datos))
      setMsg({ ok: true, texto: 'Guardado ✓' })
    } catch (e) {
      setMsg({ ok: false, texto: `No se pudo guardar (${e.code || e.message}).` })
    } finally {
      setGuardando(false)
    }
  }

  function insigniasDe() {
    const semanas = resumenSemanas(perfil.plan, registros, perfil.inicio)
    const { hechos, completos } = estadisticas(semanas)
    const mejor = mejorRacha(perfil.plan, registros, perfil.inicio)
    return calcularInsignias({ hechos, completos, mejor, semanas, pasos: pasosResumen })
  }

  const pieGuardar = (
    <>
      {sinGuardar && !msg.texto && <p className="suave chico centrado">Tenés cambios sin guardar.</p>}
      <p className={msg.ok ? 'aviso' : 'error'} role="status">{msg.texto}</p>
      <button className="boton" onClick={guardar} disabled={guardando || !sinGuardar}>
        {guardando ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </>
  )

  return (
    <>
      <h2 className="titulo-pantalla">Mi perfil</h2>

      <div className="pestanas" role="tablist">
        {PESTANAS.map(([id, nombre]) => (
          <button
            key={id}
            role="tab"
            aria-selected={pestana === id}
            className={`pestana ${pestana === id ? 'activa' : ''}`}
            onClick={() => onPestana(id)}
          >
            {nombre}
          </button>
        ))}
      </div>

      {pestana === 'datos' && (
        <div className="tarjeta" role="tabpanel" style={{ marginTop: 0 }}>
          <div className="perfil-foto">
            <Avatar foto={f.foto} nombre={f.nombre} tam={96} />
            <div className="acciones">
              <button className="chip sel" onClick={() => archivo.current?.click()}>
                {f.foto ? 'Cambiar foto' : 'Agregar foto'}
              </button>
              {f.foto && <button className="chip" onClick={() => cambiar('foto', '')}>Quitar</button>}
            </div>
            <input ref={archivo} type="file" accept="image/*" hidden onChange={elegirFoto} />
            <p className="suave chico" style={{ margin: 0 }}>{email}</p>
          </div>

          <label>
            Nombre
            <input type="text" maxLength={40} value={f.nombre} onChange={(e) => cambiar('nombre', e.target.value)} />
          </label>

          <div className="fila-campos">
            <label>
              Edad
              <input type="text" inputMode="numeric" value={f.edad} onChange={(e) => cambiar('edad', e.target.value)} />
            </label>
            <label>
              Altura (cm)
              <input type="text" inputMode="numeric" value={f.alturaCm} onChange={(e) => cambiar('alturaCm', e.target.value)} />
            </label>
            <label>
              Peso (kg)
              <input type="text" inputMode="decimal" value={f.pesoKg} onChange={(e) => cambiar('pesoKg', e.target.value)} />
            </label>
          </div>
          <p className="suave chico">El peso se usa para estimar las calorías de cada ejercicio.</p>
          {pieGuardar}
        </div>
      )}

      {pestana === 'insignias' && (
        <div role="tabpanel">
          <Insignias lista={insigniasDe()} />
        </div>
      )}

      {pestana === 'config' && (
        <div role="tabpanel">
          <div className="tarjeta" style={{ marginTop: 0 }}>
            <h3>Recordatorio de entrenamiento</h3>
            <label>
              Horario
              <input type="time" value={f.horario} onChange={(e) => cambiar('horario', e.target.value)} />
            </label>
            <button
              className="boton secundario"
              disabled={!f.horario}
              onClick={() => descargarAlarma(f.horario, perfil.plan)}
            >
              Agregar alarma al calendario del celular
            </button>
            <p className="suave chico">
              Descarga un evento repetido, con aviso, para los días en que tenés ejercicios. Al abrirlo, tu calendario lo agrega.
            </p>
            {pieGuardar}
          </div>

          <div className="tarjeta">
            <h3>Tus datos</h3>
            <p className="suave chico">Descargá una copia de tu plan y de todo lo que registraste (sin la foto).</p>
            <button className="boton secundario" onClick={() => descargarDatos(perfil, registros)}>
              Exportar mis datos
            </button>
          </div>

          <div className="tarjeta">
            <h3>Sobre las calorías</h3>
            <p className="suave chico" style={{ margin: 0 }}>
              Son estimaciones: se calculan con el peso que cargaste y valores promedio de cada actividad. Sirven para comparar y ver tu progreso, no como medición exacta.
            </p>
          </div>

        </div>
      )}
    </>
  )
}