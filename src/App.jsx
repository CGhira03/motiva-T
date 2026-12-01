import { useEffect, useState } from 'react'
import { cargarOCrearPerfil, cargarRegistros, guardarRegistro, guardarPlan, guardarPerfil, guardarMigracion } from './firebase/datos'
import { useAuth } from './hooks/useAuth.jsx'
import { hoy, ymd } from './logic/fechas'
import { racha } from './logic/progreso'
import { migrarPlan, migrarRegistros } from './logic/migracion'
import Login from './pages/Login.jsx'
import Hoy from './pages/Hoy.jsx'
import Progreso from './pages/Progreso.jsx'
import Rutinas from './pages/Rutinas.jsx'
import Temporizador from './pages/Temporizador.jsx'
import Perfil from './pages/Perfil.jsx'
import BarraNav from './components/BarraNav.jsx'
import Logo from './components/Logo.jsx'
import MenuUsuario from './components/MenuUsuario.jsx'
import Racha from './components/Racha.jsx'

export default function App() {
  const user = useAuth()
  const [perfil, setPerfil] = useState(null)
  const [registros, setRegistros] = useState({})
  const [pantalla, setPantalla] = useState('hoy')
  const [pestanaPerfil, setPestanaPerfil] = useState('datos')
  const [error, setError] = useState('')
  const [, setDia] = useState(ymd(hoy()))

  useEffect(() => {
    const revisar = () => setDia(ymd(hoy()))
    const id = setInterval(revisar, 60000)
    document.addEventListener('visibilitychange', revisar)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', revisar)
    }
  }, [])

  useEffect(() => {
    if (!user) {
      setPerfil(null)
      setRegistros({})
      setPantalla('hoy')
      setPestanaPerfil('datos')
      return
    }
    let activo = true
    ;(async () => {
      try {
        let [p, r] = await Promise.all([cargarOCrearPerfil(user), cargarRegistros(user.uid)])
        // Convierte los bloques de texto del plan viejo a ejercicios del catálogo
        const mig = migrarPlan(p.plan)
        if (mig.cambio) {
          const nuevos = migrarRegistros(r, mig.mapas)
          try {
            await guardarMigracion(user.uid, mig.plan, nuevos)
            p = { ...p, plan: mig.plan }
            r = { ...r, ...nuevos }
          } catch (e) {
            console.error('No se pudo convertir el plan todavía:', e)
          }
        }
        if (activo) {
          setPerfil(p)
          setRegistros(r)
        }
      } catch (e) {
        if (activo) setError(e.message)
      }
    })()
    return () => { activo = false }
  }, [user])

  function irAPerfil(pestana = 'datos') {
    setPestanaPerfil(pestana)
    setPantalla('perfil')
  }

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
    const eraVacio = Object.values(perfil.plan).every((d) => !d || d.length === 0)
    const inicio = eraVacio ? ymd(hoy()) : perfil.inicio
    await guardarPlan(user.uid, plan, inicio)
    setPerfil((p) => ({ ...p, plan, inicio }))
  }

  async function cambiarPerfil(datos) {
    await guardarPerfil(user.uid, datos)
    setPerfil((p) => ({ ...p, ...datos }))
  }

  if (user === undefined) return <main><p className="suave">Cargando…</p></main>
  if (user === null) return <Login />
  if (error && !perfil) return <main><p className="error">{error}</p></main>
  if (!perfil) return <main><p className="suave">Cargando tus datos…</p></main>

  const diasRacha = racha(perfil.plan, registros, perfil.inicio)

  return (
    <>
      <main className="con-nav">
        <div className="barra">
          <Logo />
          <div className="barra-der">
            <Racha dias={diasRacha} onClick={() => setPantalla('progreso')} />
            <MenuUsuario
              foto={perfil.foto}
              nombre={perfil.nombre}
              email={user.email}
              actual={pantalla === 'perfil' ? pestanaPerfil : null}
              onIr={irAPerfil}
            />
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        {pantalla === 'hoy' && (
          <Hoy key={ymd(hoy())} perfil={perfil} registros={registros} onCambiar={cambiar} onIrARutinas={() => setPantalla('rutinas')} />
        )}
        {pantalla === 'progreso' && <Progreso perfil={perfil} registros={registros} />}
        {pantalla === 'rutinas' && (
          <Rutinas perfil={perfil} onGuardarPlan={cambiarPlan} onIrAPerfil={() => irAPerfil('datos')} />
        )}
        <div hidden={pantalla !== 'timer'}>
          <Temporizador perfil={perfil} registros={registros} onCambiar={cambiar} />
        </div>
        {pantalla === 'perfil' && <Perfil perfil={perfil} registros={registros} email={user.email} onGuardar={cambiarPerfil} pestana={pestanaPerfil} onPestana={setPestanaPerfil} />}
      </main>
      <BarraNav actual={pantalla} onCambiar={setPantalla} />
    </>
  )
}