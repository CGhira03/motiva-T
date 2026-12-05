import { useEffect, useRef, useState } from 'react'
import SelectorEjercicio from '../components/SelectorEjercicio.jsx'
import { Icono, IconoEjercicio } from '../components/Icono.jsx'
import CamposBloque from '../components/CamposBloque.jsx'
import MapaRuta from '../components/MapaRuta.jsx'
import TarjetaSalida from '../components/TarjetaSalida.jsx'
import useRastreo from '../hooks/useRastreo'
import { hoy, ymd, numeroSemana, diaSemana } from '../logic/fechas'
import { PESO_DEFAULT, porId, esLibre, bloqueNuevo, limpiarBloque, textoDeBloque, admiteGps } from '../logic/catalogo'
import { pasosDeRutina, pasosManual, pasosLibre, duracionSeg } from '../logic/pasos'
import { formatoMin } from '../logic/progreso'
import { formatoKm, formatoDuracion, ritmoMinKm, codificarRuta } from '../logic/gps'

const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s))
const minutosDe = (pasos) => formatoMin(Math.max(1, Math.round(duracionSeg(pasos) / 60)))
const num = (v) => Math.round(v).toLocaleString('es-AR')
const TIPOS = [
  ['caminata', 'Caminata', 'caminante'],
  ['trote', 'Trote', 'corredor'],
  ['carrera', 'Carrera', 'intervalos'],
]
const PESTANAS = [['rutina', 'Mi rutina'], ['ejercicio', 'Un ejercicio'], ['libre', 'Salida libre'], ['manual', 'Manual']]

export default function Temporizador({ perfil, registros, onCambiar, onGuardarSalida, visible, abrir }) {
  const [modo, setModo] = useState('rutina') // rutina | ejercicio | libre | manual
  const [fase, setFase] = useState('elegir') // elegir | corriendo | fin
  const [pasos, setPasos] = useState([])
  const [i, setI] = useState(0)
  const [resta, setResta] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [override, setOverride] = useState({})
  const [selector, setSelector] = useState(false)
  const [extra, setExtra] = useState(null)
  const [manual, setManual] = useState({ trabajo: 40, descanso: 20, rondas: 15 })
  const [completados, setCompletados] = useState([])
  const [usarGps, setUsarGps] = useState(true)
  const [tipoLibre, setTipoLibre] = useState('caminata')
  const [sinGpsLibre, setSinGpsLibre] = useState(false)
  const [salidas, setSalidas] = useState([])
  const [guardado, setGuardado] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [parcial, setParcial] = useState(false)

  const rastreo = useRastreo()

  const fin = useRef(0)
  const msResta = useRef(0)
  const audio = useRef(null)
  const pantalla = useRef(null)
  const pasosRef = useRef([])
  const iRef = useRef(0)
  const bloqueo = useRef(false)
  const regRef = useRef(registros)
  const cambiarRef = useRef(onCambiar)
  const faseRef = useRef(fase)
  const usarGpsRef = useRef(usarGps)
  const perfilRef = useRef(perfil)
  const gpsGrupo = useRef(null) // salida con GPS en marcha: { grupo, nombre, ejercicio, tipo, inicio }
  const salidasRef = useRef([])

  useEffect(() => {
    regRef.current = registros
    cambiarRef.current = onCambiar
    faseRef.current = fase
    usarGpsRef.current = usarGps
    perfilRef.current = perfil
  })

  // Desde Hoy se puede abrir directo la salida libre
  useEffect(() => {
    if (abrir && faseRef.current === 'elegir') setModo(abrir.modo)
  }, [abrir?.n])

  const semana = numeroSemana(hoy(), perfil.inicio)
  const kg = perfil.pesoKg || PESO_DEFAULT
  const hechosHoy = registros[ymd(hoy())] || []
  const items = (perfil.plan[diaSemana(hoy())] || [])
    .map((b, idx) => ({ b, idx }))
    .filter(({ b }) => !esLibre(b) && porId[b.ej])
  // Por defecto se eligen los que todavía no hiciste hoy; vos podés cambiarlo
  const elegidos = items.filter(({ idx }) => override[idx] ?? !hechosHoy.includes(idx))

  // ---------- sonido, pantalla y tildes ----------
  function prepararAudio() {
    audio.current = audio.current || new (window.AudioContext || window.webkitAudioContext)()
    audio.current.resume?.()
  }

  function pitar(hz = 880, dur = 0.25) {
    try {
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gan = ctx.createGain()
      osc.connect(gan)
      gan.connect(ctx.destination)
      osc.frequency.value = hz
      gan.gain.value = 0.25
      osc.start()
      osc.stop(ctx.currentTime + dur)
    } catch { /* sin sonido */ }
  }

  async function pedirPantalla() {
    try { pantalla.current = await navigator.wakeLock?.request('screen') } catch { /* opcional */ }
  }

  function liberar() {
    pantalla.current?.release?.().catch(() => {})
    pantalla.current = null
  }

  function marcar(idx) {
    const clave = ymd(hoy())
    const hechos = regRef.current[clave] || []
    if (!hechos.includes(idx)) cambiarRef.current(clave, [...hechos, idx])
  }

  // ---------- GPS: una salida por cada ejercicio de caminata, trote o carrera ----------
  function cerrarGps() {
    const g = gpsGrupo.current
    if (!g) return
    gpsGrupo.current = null
    const r = rastreo.terminar({ tipo: g.tipo, kg: perfilRef.current.pesoKg || PESO_DEFAULT, alturaCm: perfilRef.current.alturaCm })
    if (r && r.metros >= 20) {
      const s = { ...r, tipo: g.tipo, ejercicio: g.ejercicio, nombre: g.nombre, inicio: g.inicio, ruta: r.puntos.length > 1 ? codificarRuta(r.puntos) : '' }
      salidasRef.current = [...salidasRef.current, s]
      setSalidas(salidasRef.current)
    }
  }

  function gestionarGps(p) {
    if (p.libre) return
    const quiere = usarGpsRef.current && p.ej && p.ej.gps
    const grupo = quiere ? `ej-${p.ej.n}` : null
    if (gpsGrupo.current && gpsGrupo.current.grupo !== grupo) cerrarGps()
    if (grupo && !gpsGrupo.current) {
      gpsGrupo.current = { grupo, nombre: p.ej.nombre, ejercicio: p.ej.id, tipo: p.ej.tipoSalida, inicio: new Date() }
      rastreo.empezar({}).then((ok) => { if (!ok) gpsGrupo.current = null })
    }
  }

  // ---------- motor de pasos ----------
  function irA(n, lista = pasosRef.current) {
    const p = lista[n]
    iRef.current = n
    bloqueo.current = false
    setI(n)
    setPausado(false)
    if (p.tipo === 'reps' || p.tipo === 'libre') {
      setResta(0)
    } else {
      fin.current = Date.now() + p.segundos * 1000
      setResta(p.segundos)
    }
    gestionarGps(p)
  }

  function iniciar(lista) {
    if (!lista.length) return
    prepararAudio()
    if (usarGpsRef.current && lista.some((p) => p.ej?.gps)) rastreo.prepararSensor()
    pedirPantalla()
    salidasRef.current = []
    setSalidas([])
    setGuardado('')
    setParcial(false)
    pasosRef.current = lista
    setPasos(lista)
    setCompletados([])
    setFase('corriendo')
    irA(0, lista)
    pitar()
    navigator.vibrate?.(200)
  }

  async function empezarLibre() {
    prepararAudio()
    const ok = await rastreo.empezar({ sinGps: sinGpsLibre })
    if (!ok) return
    gpsGrupo.current = { grupo: 'libre', nombre: `Salida libre · ${TIPOS.find((t) => t[0] === tipoLibre)[1]}`, ejercicio: null, tipo: tipoLibre, inicio: new Date() }
    iniciar(pasosLibre(tipoLibre))
  }

  function irAlFinal() {
    cerrarGps()
    liberar()
    setFase('fin')
  }

  function terminarPaso() {
    if (bloqueo.current) return
    bloqueo.current = true
    const lista = pasosRef.current
    const p = lista[iRef.current]
    if (p.marca != null) marcar(p.marca)
    if (p.ultimo) setCompletados((c) => [...c, { nombre: p.ej.nombre, enPlan: p.marca != null }])
    pitar()
    navigator.vibrate?.(200)
    const sig = iRef.current + 1
    if (sig >= lista.length) irAlFinal()
    else irA(sig, lista)
  }

  function saltar() {
    const sig = iRef.current + 1
    if (sig >= pasosRef.current.length) irAlFinal()
    else irA(sig)
  }

  function alternarPausa() {
    const p = pasosRef.current[iRef.current]
    if (pausado) {
      if (p.tipo !== 'libre') fin.current = Date.now() + msResta.current
      setPausado(false)
      if (gpsGrupo.current) rastreo.seguir()
    } else {
      if (p.tipo !== 'libre') msResta.current = Math.max(0, fin.current - Date.now())
      setPausado(true)
      if (gpsGrupo.current) rastreo.pausar()
    }
  }

  function volver() {
    cerrarGps()
    liberar()
    salidasRef.current = []
    setSalidas([])
    setGuardado('')
    setParcial(false)
    setFase('elegir')
    setPasos([])
    setOverride({})
    setExtra(null)
  }

  // Cortar antes de terminar: si ya había recorrido, se ofrece guardarlo
  function detener() {
    cerrarGps()
    liberar()
    if (salidasRef.current.length) {
      setParcial(true)
      setFase('fin')
    } else {
      volver()
    }
  }

  async function guardarSalidas() {
    setGuardando(true)
    setGuardado('')
    try {
      while (salidasRef.current.length) {
        const s = salidasRef.current[0]
        await onGuardarSalida({
          tipo: s.tipo, ejercicio: s.ejercicio, fecha: ymd(s.inicio), inicio: s.inicio.toISOString(),
          segundos: s.segundos, metros: s.metros, pasos: s.pasos, pasosFuente: s.pasosFuente, kcal: s.kcal, ruta: s.ruta,
        })
        salidasRef.current = salidasRef.current.slice(1)
        setSalidas(salidasRef.current)
      }
      setGuardado('ok')
    } catch (e) {
      setGuardado(`No se pudo guardar (${e.code || e.message}). Probá de nuevo.`)
    } finally {
      setGuardando(false)
    }
  }

  function descartarSalidas() {
    salidasRef.current = []
    setSalidas([])
  }

  useEffect(() => {
    if (fase !== 'corriendo' || pausado) return
    const p = pasos[i]
    if (!p || p.tipo === 'reps') return
    if (p.tipo === 'libre') {
      const id = setInterval(() => setResta(rastreo.segundos()), 1000)
      return () => clearInterval(id)
    }
    const id = setInterval(() => {
      const r = Math.ceil((fin.current - Date.now()) / 1000)
      if (r > 0) setResta(r)
      else terminarPaso()
    }, 250)
    return () => clearInterval(id)
  }, [fase, pausado, i, pasos])

  // pitidos cortos en los últimos 3 segundos
  useEffect(() => {
    const t = pasos[i]?.tipo
    if (fase === 'corriendo' && !pausado && t !== 'reps' && t !== 'libre' && resta > 0 && resta <= 3) pitar(660, 0.1)
  }, [resta])

  // si el celular bloquea la pantalla, la pide de nuevo al volver
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'visible' && faseRef.current === 'corriendo') pedirPantalla() }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  useEffect(() => liberar, [])

  // ---------- pantalla: corriendo ----------
  if (fase === 'corriendo') {
    const p = pasos[i]
    const sig = pasos[i + 1]
    const esReps = p.tipo === 'reps'
    const esSalidaLibre = p.tipo === 'libre'
    const g = gpsGrupo.current
    const gpsActivo = !!g && rastreo.activo()
    const conMapa = gpsActivo && !rastreo.sinGps()
    const tipoG = g?.tipo || 'caminata'
    const metrosV = gpsActivo ? rastreo.metros(tipoG, perfil.alturaCm) : 0
    const segV = gpsActivo ? rastreo.segundos() : 0
    return (
      <>
        <h2 className="titulo-pantalla">Timer</h2>
        <div className={`tarjeta reloj ${p.tipo === 'descanso' ? 'descanso' : 'trabajo'}`} role="timer" aria-live="off">
          <div className="reloj-ej">
            {esSalidaLibre ? (
              <>{TIPOS.map(([id, nombre, icono]) => id === p.tipoSalida && <span key={id} className="reloj-ej-ico"><Icono n={icono} tam={20} /> Salida libre · {nombre}</span>)}</>
            ) : p.ej ? (
              <>
                <IconoEjercicio e={porId[p.ej.id]} tam={20} />
                {p.ej.nombre} · {p.ej.n} de {p.ej.de}
              </>
            ) : p.entre ? 'Entre ejercicios' : 'Intervalos'}
          </div>
          <div className="reloj-fase">{p.titulo}</div>
          <div className={`reloj-num ${esSalidaLibre ? 'largo' : ''}`}>
            {esReps ? p.reps : esSalidaLibre ? formatoDuracion(resta) : fmt(resta)}
          </div>
          <div className="suave">{esReps ? 'repeticiones · ' : ''}{p.detalle}</div>
          {!esSalidaLibre && (
            <>
              <div className="avance" aria-hidden="true"><i style={{ width: `${(i / pasos.length) * 100}%` }} /></div>
              <div className="suave chico">
                {sig ? `Sigue: ${sig.tipo === 'descanso' ? sig.titulo : sig.ej?.nombre || sig.titulo}` : 'Es el último paso'}
              </div>
            </>
          )}
        </div>

        {gpsActivo && (
          <>
            {conMapa && <MapaRuta rastreo={rastreo} visible={visible} />}
            <div className="ruta-stats tres">
              <div><b>{formatoKm(metrosV)}</b><span>km</span></div>
              <div><b>{ritmoMinKm(metrosV, segV)}</b><span>min/km</span></div>
              <div><b>{num(rastreo.pasos(tipoG, perfil.alturaCm))}</b><span>pasos</span></div>
            </div>
            <p className="suave chico centrado">
              {pausado ? 'En pausa. ' : ''}{conMapa ? `Señal GPS: ${rastreo.senal()}.` : 'Sin GPS: la distancia se calcula con tus pasos.'}
            </p>
          </>
        )}
        {rastreo.aviso && <p className="error">{rastreo.aviso}</p>}

        {esReps ? (
          <button className="boton" onClick={terminarPaso}>Listo ✓</button>
        ) : esSalidaLibre ? (
          <div className="fila-botones">
            <button className="boton secundario" onClick={alternarPausa}>{pausado ? 'Seguir' : 'Pausar'}</button>
            <button className="boton" onClick={irAlFinal}>Terminar</button>
          </div>
        ) : (
          <button className="boton" onClick={alternarPausa}>{pausado ? 'Seguir' : 'Pausar'}</button>
        )}
        {!esSalidaLibre && (
          <div className="fila-botones">
            <button className="boton secundario" onClick={saltar}>Saltar paso</button>
            <button className="boton secundario" onClick={detener}>Detener</button>
          </div>
        )}
        <p className="suave chico centrado">Dejá la pantalla encendida. Podés mirar otras pestañas: el timer y el GPS siguen.</p>
      </>
    )
  }

  // ---------- pantalla: fin ----------
  if (fase === 'fin') {
    const enPlan = completados.filter((c) => c.enPlan).map((c) => c.nombre)
    const fuera = completados.filter((c) => !c.enPlan).map((c) => c.nombre)
    return (
      <>
        <h2 className="titulo-pantalla">Timer</h2>
        <div className="tarjeta reloj fin">
          <div className="reloj-fase">{parcial ? 'Cortaste antes de terminar' : '¡Terminaste!'}</div>
          <div className="reloj-num">{parcial ? '·' : '✓'}</div>
          {enPlan.length > 0 && <p className="suave">Se tildó en Hoy: {enPlan.join(', ')}.</p>}
          {fuera.length > 0 && <p className="suave">No estaba en tu plan de hoy, así que no se tildó: {fuera.join(', ')}.</p>}
          {completados.length === 0 && <p className="suave">{parcial ? 'No se tildó ningún ejercicio.' : 'Buen trabajo.'}</p>}
        </div>

        {salidas.length > 0 && (
          <>
            <h3 style={{ margin: '16px 0 0' }}>Recorrido</h3>
            {salidas.map((s, k) => <TarjetaSalida key={k} s={s} />)}
            <button className="boton" style={{ marginTop: 12 }} onClick={guardarSalidas} disabled={guardando}>
              {guardando ? 'Guardando…' : salidas.length > 1 ? 'Guardar salidas' : 'Guardar salida'}
            </button>
            <button className="boton-link" onClick={descartarSalidas} disabled={guardando}>Descartar</button>
          </>
        )}
        {guardado === 'ok' && <p className="aviso">Salida guardada ✓ Ya suma a tus pasos de hoy.</p>}
        {guardado && guardado !== 'ok' && <p className="error">{guardado}</p>}
        {salidas.length === 0 && guardado !== 'ok' && modo === 'libre' && (
          <p className="suave chico">La salida fue muy corta y no se guardó.</p>
        )}
        <button className="boton secundario" style={{ marginTop: 12 }} onClick={volver} disabled={guardando}>Volver</button>
      </>
    )
  }

  // ---------- pantalla: elegir ----------
  const pasosRutina = pasosDeRutina(elegidos, semana)
  const bExtra = extra ? limpiarBloque(extra) : null
  const hayGps =
    (modo === 'rutina' && elegidos.some(({ b }) => admiteGps(porId[b.ej]))) ||
    (modo === 'ejercicio' && (items.some(({ b }) => admiteGps(porId[b.ej])) || (extra && admiteGps(porId[extra.ej]))))
  const filaGps = hayGps && (
    <label className="check-lin gps-lin">
      <input type="checkbox" checked={usarGps} onChange={(e) => setUsarGps(e.target.checked)} />
      <Icono n="pin" tam={16} />
      Registrar ruta, kilómetros y pasos con GPS en las caminatas y trotes
    </label>
  )
  const pin = (e) => admiteGps(e) && usarGps && <span className="pin-gps" title="Se registra con GPS"><Icono n="pin" tam={13} /></span>

  return (
    <>
      <h2 className="titulo-pantalla">Timer</h2>

      <div className="pestanas cuatro" role="tablist">
        {PESTANAS.map(([id, nombre]) => (
          <button key={id} role="tab" aria-selected={modo === id} className={`pestana ${modo === id ? 'activa' : ''}`} onClick={() => setModo(id)}>
            {nombre}
          </button>
        ))}
      </div>

      {modo === 'rutina' && (
        items.length === 0 ? (
          <p className="suave">Hoy no tenés ejercicios en tu plan. Elegí uno en "Un ejercicio" o salí a caminar en "Salida libre".</p>
        ) : (
          <>
            {items.map(({ b, idx }) => {
              const e = porId[b.ej]
              const hecho = hechosHoy.includes(idx)
              const marcado = override[idx] ?? !hecho
              return (
                <label key={idx} className={`sel-item ${hecho ? 'hecho' : ''}`}>
                  <input type="checkbox" checked={marcado} onChange={() => setOverride({ ...override, [idx]: !marcado })} />
                  <span className="ej-icono" aria-hidden="true"><IconoEjercicio e={e} tam={26} /></span>
                  <span className="ej-datos">
                    <b>{e.nombre} {pin(e)}</b>
                    <small>{textoDeBloque(b, semana)}{hecho ? ' · ✓ hecho' : ''}</small>
                  </span>
                </label>
              )
            })}
            {filaGps}
            <p className="suave chico">
              {elegidos.length > 0
                ? `${elegidos.length} ejercicio${elegidos.length > 1 ? 's' : ''} · unos ${minutosDe(pasosRutina)} con los descansos. `
                : 'No hay ejercicios elegidos. '}
              Destildá lo que quieras hacer en otro horario: lo que termines se tilda solo en Hoy.
            </p>
            <button className="boton" disabled={!elegidos.length} onClick={() => iniciar(pasosRutina)}>
              Empezar rutina
            </button>
          </>
        )
      )}

      {modo === 'ejercicio' && (
        <>
          <h3>De tu plan de hoy</h3>
          {items.length === 0 && <p className="suave">Hoy no tenés ejercicios en tu plan.</p>}
          {items.map(({ b, idx }) => {
            const e = porId[b.ej]
            const hecho = hechosHoy.includes(idx)
            return (
              <button key={idx} className="ej-item" onClick={() => iniciar(pasosDeRutina([{ b, idx }], semana))}>
                <span className="ej-icono" aria-hidden="true"><IconoEjercicio e={e} tam={26} /></span>
                <span className="ej-datos">
                  <b>{e.nombre} {pin(e)}</b>
                  <small>{textoDeBloque(b, semana)}{hecho ? ' · ✓ hecho' : ''}</small>
                </span>
                <span aria-hidden="true">▶</span>
              </button>
            )
          })}
          {filaGps}

          <h3 style={{ marginTop: 16 }}>Otro ejercicio</h3>
          <button className="boton secundario" onClick={() => setSelector(true)}>Elegir del catálogo</button>

          {extra && bExtra && (
            <div className="tarjeta">
              <div className="ej-cab">
                <IconoEjercicio e={porId[extra.ej]} tam={22} />
                <b>{porId[extra.ej].nombre}</b> {pin(porId[extra.ej])}
              </div>
              <CamposBloque b={extra} onCambiar={setExtra} />
              <button className="boton" onClick={() => iniciar(pasosDeRutina([{ b: bExtra, idx: null }], semana))}>
                Empezar
              </button>
            </div>
          )}
        </>
      )}

      {modo === 'libre' && (
        <>
          <div className="tarjeta" style={{ marginTop: 0 }}>
            <h3>Caminar o correr sin tiempo fijo</h3>
            <div className="tipos-ruta" role="group" aria-label="Tipo de salida">
              {TIPOS.map(([id, nombre, icono]) => (
                <button key={id} className={`tipo-ruta ${tipoLibre === id ? 'sel' : ''}`} aria-pressed={tipoLibre === id} onClick={() => setTipoLibre(id)}>
                  <Icono n={icono} tam={28} />
                  {nombre}
                </button>
              ))}
            </div>
            <label className="check-lin" style={{ marginTop: 12 }}>
              <input type="checkbox" checked={sinGpsLibre} onChange={(e) => setSinGpsLibre(e.target.checked)} />
              Sin GPS (cinta o adentro): solo cuenta pasos
            </label>
            {rastreo.aviso && <p className="error">{rastreo.aviso}</p>}
            <button className="boton" style={{ marginTop: 12 }} onClick={empezarLibre}>Empezar</button>
          </div>
          <div className="tarjeta">
            <h3>Antes de salir</h3>
            <p className="suave chico" style={{ margin: 0 }}>
              Al empezar, tu celular te pide permiso para usar la ubicación y, en iPhone, el movimiento. Dejá la app abierta y la pantalla encendida: si bloqueás el celular, el navegador pausa el GPS y el contador de pasos. El mapa necesita internet; la ruta y la distancia se registran igual si la señal es floja.
            </p>
          </div>
        </>
      )}

      {modo === 'manual' && (
        <>
          <div className="tarjeta">
            {[['trabajo', 'Segundos de trabajo'], ['descanso', 'Segundos de descanso'], ['rondas', 'Rondas']].map(([k, etiqueta]) => (
              <label key={k}>
                {etiqueta}
                <input type="number" inputMode="numeric" min="1" value={manual[k]} onChange={(e) => setManual({ ...manual, [k]: Number(e.target.value) })} />
              </label>
            ))}
            <p className="suave chico">Para la soga: 40 s de trabajo, 20 s de descanso y 15 rondas.</p>
          </div>
          <button
            className="boton"
            onClick={() => iniciar(pasosManual(Math.max(1, manual.trabajo || 1), Math.max(1, manual.descanso || 1), Math.max(1, manual.rondas || 1)))}
          >
            Empezar
          </button>
        </>
      )}

      {selector && (
        <SelectorEjercicio
          kg={kg}
          onCerrar={() => setSelector(false)}
          onElegir={(e) => { setExtra(bloqueNuevo(e)); setSelector(false) }}
        />
      )}
    </>
  )
}