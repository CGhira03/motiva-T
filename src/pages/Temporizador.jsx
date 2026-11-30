import { useEffect, useRef, useState } from 'react'
import SelectorEjercicio from '../components/SelectorEjercicio.jsx'
import { hoy, ymd, numeroSemana, diaSemana } from '../logic/fechas'
import { PESO_DEFAULT, porId, esLibre, bloqueNuevo, limpiarBloque, textoDeBloque } from '../logic/catalogo'
import { pasosDeRutina, pasosManual, duracionSeg } from '../logic/pasos'
import { formatoMin } from '../logic/progreso'

const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s))
const minutosDe = (pasos) => formatoMin(Math.max(1, Math.round(duracionSeg(pasos) / 60)))

function CamposBloque({ b, onCambiar }) {
  const e = porId[b.ej]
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
    <div className="ej-campos">
      {e.medida === 't' && campo('min', 'Minutos')}
      {e.medida === 's' && <>{campo('series', 'Series')}{campo('seg', 'Segundos')}</>}
      {e.medida === 'r' && <>{campo('series', 'Series')}{campo('reps', 'Repeticiones')}</>}
    </div>
  )
}

export default function Temporizador({ perfil, registros, onCambiar }) {
  const [modo, setModo] = useState('rutina') // rutina | ejercicio | manual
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

  useEffect(() => {
    regRef.current = registros
    cambiarRef.current = onCambiar
    faseRef.current = fase
  })

  const semana = numeroSemana(hoy(), perfil.inicio)
  const kg = perfil.pesoKg || PESO_DEFAULT
  const hechosHoy = registros[ymd(hoy())] || []
  const items = (perfil.plan[diaSemana(hoy())] || [])
    .map((b, idx) => ({ b, idx }))
    .filter(({ b }) => !esLibre(b) && porId[b.ej])
  // Por defecto se eligen los que todavía no hiciste hoy; vos podés cambiarlo
  const elegidos = items.filter(({ idx }) => override[idx] ?? !hechosHoy.includes(idx))

  // ---------- sonido, pantalla y tildes ----------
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

  // ---------- motor de pasos ----------
  function irA(n, lista = pasosRef.current) {
    const p = lista[n]
    iRef.current = n
    bloqueo.current = false
    setI(n)
    setPausado(false)
    if (p.tipo === 'reps') {
      setResta(0)
    } else {
      fin.current = Date.now() + p.segundos * 1000
      setResta(p.segundos)
    }
  }

  function iniciar(lista) {
    if (!lista.length) return
    audio.current = audio.current || new (window.AudioContext || window.webkitAudioContext)()
    audio.current.resume?.()
    pedirPantalla()
    pasosRef.current = lista
    setPasos(lista)
    setCompletados([])
    setFase('corriendo')
    irA(0, lista)
    pitar()
    navigator.vibrate?.(200)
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
    if (sig >= lista.length) {
      liberar()
      setFase('fin')
    } else {
      irA(sig, lista)
    }
  }

  function saltar() {
    const sig = iRef.current + 1
    if (sig >= pasosRef.current.length) {
      liberar()
      setFase('fin')
    } else {
      irA(sig)
    }
  }

  function alternarPausa() {
    if (pausado) {
      fin.current = Date.now() + msResta.current
      setPausado(false)
    } else {
      msResta.current = Math.max(0, fin.current - Date.now())
      setPausado(true)
    }
  }

  function volver() {
    liberar()
    setFase('elegir')
    setPasos([])
    setOverride({})
    setExtra(null)
  }

  useEffect(() => {
    if (fase !== 'corriendo' || pausado || pasos[i]?.tipo === 'reps') return
    const id = setInterval(() => {
      const r = Math.ceil((fin.current - Date.now()) / 1000)
      if (r > 0) setResta(r)
      else terminarPaso()
    }, 250)
    return () => clearInterval(id)
  }, [fase, pausado, i, pasos])

  // pitidos cortos en los últimos 3 segundos
  useEffect(() => {
    if (fase === 'corriendo' && !pausado && pasos[i]?.tipo !== 'reps' && resta > 0 && resta <= 3) pitar(660, 0.1)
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
    return (
      <>
        <h2 className="titulo-pantalla">Temporizador</h2>
        <div className={`tarjeta reloj ${p.tipo === 'descanso' ? 'descanso' : 'trabajo'}`} role="timer" aria-live="off">
          <div className="reloj-ej">
            {p.ej ? `${p.ej.icono} ${p.ej.nombre} · ${p.ej.n} de ${p.ej.de}` : p.entre ? 'Entre ejercicios' : 'Intervalos'}
          </div>
          <div className="reloj-fase">{p.titulo}</div>
          <div className="reloj-num">{esReps ? p.reps : fmt(resta)}</div>
          <div className="suave">{esReps ? 'repeticiones · ' : ''}{p.detalle}</div>
          <div className="avance" aria-hidden="true"><i style={{ width: `${(i / pasos.length) * 100}%` }} /></div>
          <div className="suave chico">
            {sig ? `Sigue: ${sig.tipo === 'descanso' ? sig.titulo : sig.ej?.nombre || sig.titulo}` : 'Es el último paso'}
          </div>
        </div>

        {esReps ? (
          <button className="boton" onClick={terminarPaso}>Listo ✓</button>
        ) : (
          <button className="boton" onClick={alternarPausa}>{pausado ? 'Seguir' : 'Pausar'}</button>
        )}
        <div className="fila-botones">
          <button className="boton secundario" onClick={saltar}>Saltar paso</button>
          <button className="boton secundario" onClick={volver}>Detener</button>
        </div>
        <p className="suave chico centrado">Dejá la pantalla encendida. Podés mirar otras pestañas: el temporizador sigue.</p>
      </>
    )
  }

  // ---------- pantalla: fin ----------
  if (fase === 'fin') {
    const enPlan = completados.filter((c) => c.enPlan).map((c) => c.nombre)
    const fuera = completados.filter((c) => !c.enPlan).map((c) => c.nombre)
    return (
      <>
        <h2 className="titulo-pantalla">Temporizador</h2>
        <div className="tarjeta reloj fin">
          <div className="reloj-fase">¡Terminaste!</div>
          <div className="reloj-num">✓</div>
          {enPlan.length > 0 && <p className="suave">Se tildó en Hoy: {enPlan.join(', ')}.</p>}
          {fuera.length > 0 && <p className="suave">No estaba en tu plan de hoy, así que no se tildó: {fuera.join(', ')}.</p>}
          {completados.length === 0 && <p className="suave">Buen trabajo.</p>}
        </div>
        <button className="boton" onClick={volver}>Volver</button>
      </>
    )
  }

  // ---------- pantalla: elegir ----------
  const pasosRutina = pasosDeRutina(elegidos, semana)
  const bExtra = extra ? limpiarBloque(extra) : null

  return (
    <>
      <h2 className="titulo-pantalla">Temporizador</h2>

      <div className="pestanas" role="tablist">
        {[['rutina', 'Rutina de hoy'], ['ejercicio', 'Un ejercicio'], ['manual', 'Manual']].map(([id, nombre]) => (
          <button key={id} role="tab" aria-selected={modo === id} className={`pestana ${modo === id ? 'activa' : ''}`} onClick={() => setModo(id)}>
            {nombre}
          </button>
        ))}
      </div>

      {modo === 'rutina' && (
        items.length === 0 ? (
          <p className="suave">Hoy no tenés ejercicios en tu plan. Elegí uno en la pestaña "Un ejercicio".</p>
        ) : (
          <>
            {items.map(({ b, idx }) => {
              const e = porId[b.ej]
              const hecho = hechosHoy.includes(idx)
              const marcado = override[idx] ?? !hecho
              return (
                <label key={idx} className={`sel-item ${hecho ? 'hecho' : ''}`}>
                  <input type="checkbox" checked={marcado} onChange={() => setOverride({ ...override, [idx]: !marcado })} />
                  <span className="ej-icono" aria-hidden="true">{e.icono}</span>
                  <span className="ej-datos">
                    <b>{e.nombre}</b>
                    <small>{textoDeBloque(b, semana)}{hecho ? ' · ✓ hecho' : ''}</small>
                  </span>
                </label>
              )
            })}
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
                <span className="ej-icono" aria-hidden="true">{e.icono}</span>
                <span className="ej-datos">
                  <b>{e.nombre}</b>
                  <small>{textoDeBloque(b, semana)}{hecho ? ' · ✓ hecho' : ''}</small>
                </span>
                <span aria-hidden="true">▶</span>
              </button>
            )
          })}

          <h3 style={{ marginTop: 16 }}>Otro ejercicio</h3>
          <button className="boton secundario" onClick={() => setSelector(true)}>Elegir del catálogo</button>

          {extra && bExtra && (
            <div className="tarjeta">
              <div className="ej-cab">
                <span aria-hidden="true">{porId[extra.ej].icono}</span>
                <b>{porId[extra.ej].nombre}</b>
              </div>
              <CamposBloque b={extra} onCambiar={setExtra} />
              <button className="boton" onClick={() => iniciar(pasosDeRutina([{ b: bExtra, idx: null }], semana))}>
                Empezar
              </button>
            </div>
          )}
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