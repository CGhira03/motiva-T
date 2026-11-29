import { useRef, useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase/config'
import Avatar from '../components/Avatar.jsx'
import { reducirFoto, descargarAlarma } from '../logic/utilesPerfil'

const aTxt = (v) => (v == null ? '' : String(v))
const aNum = (t) => {
  if (!t.trim()) return null
  const n = Number(t.replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}

export default function Perfil({ perfil, email, onGuardar }) {
  const [f, setF] = useState({
    nombre: perfil.nombre || '',
    edad: aTxt(perfil.edad),
    alturaCm: aTxt(perfil.alturaCm),
    pesoKg: aTxt(perfil.pesoKg),
    horario: perfil.horario || '',
    foto: perfil.foto || '',
  })
  const [msg, setMsg] = useState({ ok: true, texto: '' })
  const [guardando, setGuardando] = useState(false)
  const archivo = useRef(null)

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
    setGuardando(true)
    try {
      await onGuardar({
        nombre: f.nombre.trim().slice(0, 40),
        edad: edad === null ? null : Math.round(edad),
        alturaCm: alt === null ? null : Math.round(alt),
        pesoKg: peso === null ? null : Math.round(peso * 10) / 10,
        horario: f.horario,
        foto: f.foto,
      })
      setMsg({ ok: true, texto: 'Perfil guardado ✓' })
    } catch (e) {
      setMsg({ ok: false, texto: `No se pudo guardar (${e.code || e.message}).` })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <h2 className="titulo-pantalla">Mi perfil</h2>

      <div className="tarjeta">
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

        <label>
          Horario de entrenamiento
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

        <p className={msg.ok ? 'aviso' : 'error'} role="status">{msg.texto}</p>
        <button className="boton" onClick={guardar} disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar perfil'}
        </button>
      </div>

      <button className="boton-link" onClick={() => signOut(auth)}>Cerrar sesión</button>
    </>
  )
}