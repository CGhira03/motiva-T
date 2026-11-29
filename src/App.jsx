import { useEffect, useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from './firebase/config'
import { cargarOCrearPerfil, cargarRegistros, guardarRegistro, guardarPlan } from './firebase/datos'
import { useAuth } from './hooks/useAuth.jsx'
import Login from './pages/Login.jsx'
import Hoy from './pages/Hoy.jsx'
import Progreso from './pages/Progreso.jsx'
import Rutinas from './pages/Rutinas.jsx'
import BarraNav from './components/BarraNav.jsx'

export default function App() {
  const user = useAuth()
  const [perfil, setPerfil] = useState(null)
  const [registros, setRegistros] = useState({})
  const [pantalla, setPantalla] = useState('hoy')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      setPerfil(null)
      setRegistros({})
      setPantalla('hoy')
      return
    }
    Promise.all([cargarOCrearPerfil(user), cargarRegistros(user.uid)])
      .then(([p, r]) => { setPerfil(p); setRegistros(r) })
      .catch((e) => setError(e.message))
  }, [user])

  async function cambiar(fecha, hechos) {
    const anterior = registros[fecha] || []
    setRegistros((r) => ({ ...r, [fecha]: hechos }))
    try {
      await guardarRegistro(user.uid, fecha, hechos)
    } catch (e) {
      setRegistros((r) => ({ ...r, [fecha]: anterior }))
      setError('No se pudo guardar. Revisá tu conexión.')
    }
  }

  async function cambiarPlan(plan) {
    await guardarPlan(user.uid, plan)
    setPerfil((p) => ({ ...p, plan }))
  }

  if (user === undefined) return <main><p className="suave">Cargando…</p></main>
  if (user === null) return <Login />
  if (error && !perfil) return <main><p className="error">{error}</p></main>
  if (!perfil) return <main><p className="suave">Cargando tus datos…</p></main>

  return (
    <>
      <main className="con-nav">
        <div className="barra">
          <strong>Motiva-T</strong>
          <button className="boton-link chico" onClick={() => signOut(auth)}>Salir</button>
        </div>
        {error && <p className="error">{error}</p>}
        {pantalla === 'hoy' && <Hoy perfil={perfil} registros={registros} onCambiar={cambiar} />}
        {pantalla === 'progreso' && <Progreso perfil={perfil} registros={registros} />}
        {pantalla === 'rutinas' && <Rutinas perfil={perfil} onGuardarPlan={cambiarPlan} />}
      </main>
      <BarraNav actual={pantalla} onCambiar={setPantalla} />
    </>
  )
}