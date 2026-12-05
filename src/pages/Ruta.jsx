import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Icono } from '../components/Icono.jsx'
import { ymd } from '../logic/fechas'
import { PESO_DEFAULT } from '../logic/catalogo'
import {
  nuevoRastro, agregarPunto, reanudarRastro, simplificar, codificarRuta, pasosEstimados, largoDePaso,
  ritmoMinKm, formatoDuracion, formatoKm, kcalSalida,
} from '../logic/gps'
import { crearContador } from '../logic/contadorPasos'

const TIPOS = [
  ['caminata', 'Caminata', 'caminante'],
  ['trote', 'Trote', 'corredor'],
  ['carrera', 'Carrera', 'intervalos'],
]
const num = (v) => Math.round(v).toLocaleString('es-AR')

export default function Ruta({ perfil, visible, onGuardar }) {
  const [tipo, setTipo] = useState('caminata')
  const [sinGps, setSinGps] = useState(false)
  const [fase, setFase] = useState('listo') // listo | grabando | pausa | fin
  const [aviso, setAviso] = useState('')
  const [guardado, setGuardado] = useState('')
  const [resumen, setResumen] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [, setTick] = useState(0)

  const rastro = useRef(nuevoRastro())
  const contador = useRef(crearContador())
  const faseRef = useRef('listo')
  const watchId = useRef(null)
  const sensorOn = useRef(false)
  const acumulado = useRef(0)
  const tReanuda = useRef(0)
  const inicio = useRef(null)
  const precision = useRef(null)
  const pantalla = useRef(null)
  const divMapa = useRef(null)
  const mapa = useRef(null)
  const linea = useRef(null)
  const punto = useRef(null)

  useEffect(() => { faseRef.current = fase })

  const alturaCm = perfil.alturaCm
  const kg = perfil.pesoKg || PESO_DEFAULT

  // ---------- Manejadores estables (usan solo refs, así se pueden quitar después) ----------
  const redibujar = useRef(() => {
    const pts = rastro.current.puntos
    if (!mapa.current || !pts.length) return
    const ll = pts.map((p) => [p.lat, p.lng])
    linea.current.setLatLngs(ll)
    const ultimo = ll[ll.length - 1]
    if (!mapa.current.hasLayer(punto.current)) {
      punto.current.addTo(mapa.current)
      mapa.current.setView(ultimo, 17)
    }
    punto.current.setLatLng(ultimo)
    if (faseRef.current === 'grabando') mapa.current.panTo(ultimo)
  })

  const onPos = useRef((pos) => {
    precision.current = pos.coords.accuracy
    if (faseRef.current !== 'grabando') return
    const ok = agregarPunto(rastro.current, {
      lat: pos.coords.latitude, lng: pos.coords.longitude, t: pos.timestamp, acc: pos.coords.accuracy,
    })
    if (ok) redibujar.current()
  })

  const onError = useRef((err) => {
    if (err.code === 1) setAviso('Sin permiso de ubicación. Activalo para este sitio en los ajustes del navegador y volvé a empezar.')
    else if (err.code === 2) setAviso('No se pudo obtener tu ubicación. Probá a cielo abierto.')
    // código 3 (tarde en responder): se sigue intentando solo
  })

  const onMotion = useRef((e) => {
    if (faseRef.current !== 'grabando') return
    const a = e.accelerationIncludingGravity
    if (a && a.x != null) contador.current.procesar(e.timeStamp, a.x, a.y, a.z)
  })

  async function pedirPantalla() {
    try { pantalla.current = await navigator.wakeLock?.request('screen') } catch { /* opcional */ }
  }

  function detenerSensores() {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
    window.removeEventListener('devicemotion', onMotion.current)
    sensorOn.current = false
    pantalla.current?.release?.().catch(() => {})
    pantalla.current = null
  }

  // ---------- Mapa ----------
  useEffect(() => {
    if (fase === 'listo' || sinGps || mapa.current || !divMapa.current) return
    const m = L.map(divMapa.current, { zoomControl: false }).setView([-31.42, -64.19], 15)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m)
    linea.current = L.polyline([], { color: '#cf9bf2', weight: 5, opacity: 0.95 }).addTo(m)
    punto.current = L.circleMarker([0, 0], { radius: 8, color: '#ffffff', weight: 3, fillColor: '#9b4fd1', fillOpacity: 1 })
    mapa.current = m
    redibujar.current()
  }, [fase, sinGps])

  useEffect(() => {
    if (fase === 'listo' && mapa.current) {
      mapa.current.remove()
      mapa.current = null
      linea.current = null
      punto.current = null
    }
  }, [fase])

  useEffect(() => {
    if (visible) setTimeout(() => mapa.current?.invalidateSize(), 80)
  }, [visible, fase])

  useEffect(() => {
    if (fase !== 'grabando') return
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [fase])

  // si el celular bloquea la pantalla, la pide de nuevo al volver
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'visible' && faseRef.current === 'grabando') pedirPantalla() }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  useEffect(() => () => {
    detenerSensores()
    mapa.current?.remove()
  }, [])

  // ---------- Acciones ----------
  const segundosActuales = () =>
    Math.round((acumulado.current + (fase === 'grabando' ? Date.now() - tReanuda.current : 0)) / 1000)

  async function empezar() {
    setAviso('')
    setGuardado('')
    if (!sinGps && !('geolocation' in navigator)) {
      return setAviso('Tu navegador no permite usar el GPS. Probá la opción "Sin GPS".')
    }
    rastro.current = nuevoRastro()
    contador.current = crearContador()
    precision.current = null

    // Sensor de movimiento para contar pasos (en iPhone pide permiso)
    let sensor = false
    if ('DeviceMotionEvent' in window) {
      try {
        sensor = typeof DeviceMotionEvent.requestPermission === 'function'
          ? (await DeviceMotionEvent.requestPermission()) === 'granted'
          : true
      } catch { sensor = false }
    }
    if (sinGps && !sensor) {
      return setAviso('Este celular no permite leer el movimiento, así que sin GPS no se pueden contar pasos.')
    }
    sensorOn.current = sensor
    if (sensor) window.addEventListener('devicemotion', onMotion.current)
    if (!sinGps) {
      watchId.current = navigator.geolocation.watchPosition(onPos.current, onError.current, {
        enableHighAccuracy: true, maximumAge: 1000, timeout: 20000,
      })
    }
    pedirPantalla()
    acumulado.current = 0
    tReanuda.current = Date.now()
    inicio.current = new Date()
    setFase('grabando')
  }

  function pausar() {
    acumulado.current += Date.now() - tReanuda.current
    setFase('pausa')
  }

  function seguir() {
    reanudarRastro(rastro.current)
    tReanuda.current = Date.now()
    setFase('grabando')
  }

  function terminar() {
    const seg = segundosActuales()
    if (fase === 'grabando') acumulado.current += Date.now() - tReanuda.current
    detenerSensores()
    const r = rastro.current
    const sensorPasos = contador.current.pasos
    let metros = r.metros
    let pasos
    let fuente
    if (sinGps) {
      pasos = sensorPasos
      fuente = 'sensor'
      metros = pasos * largoDePaso(tipo, alturaCm)
    } else {
      // Si el sensor y la distancia coinciden, se usa el sensor; si no, se estima con la distancia
      const estim = pasosEstimados(metros, tipo, alturaCm)
      const coincide = Math.abs(sensorPasos - estim) <= 0.35 * Math.max(estim, 1)
      if (sensorPasos > 0 && (metros < 100 || coincide)) { pasos = sensorPasos; fuente = 'sensor' }
      else { pasos = estim; fuente = 'estimado' }
    }
    setResumen({
      tipo, segundos: seg, metros: Math.round(metros), pasos, pasosFuente: fuente,
      kcal: kcalSalida(metros, seg, tipo, kg), puntos: simplificar(r.puntos, 4),
    })
    setFase('fin')
    setTimeout(() => {
      if (mapa.current && linea.current && r.puntos.length > 1) mapa.current.fitBounds(linea.current.getBounds(), { padding: [24, 24] })
    }, 150)
  }

  function reiniciar(msg = '') {
    setResumen(null)
    setFase('listo')
    setGuardado(msg)
  }

  async function guardarSalida() {
    if (!resumen) return
    setGuardando(true)
    setAviso('')
    try {
      await onGuardar({
        tipo: resumen.tipo,
        fecha: ymd(inicio.current),
        inicio: inicio.current.toISOString(),
        segundos: resumen.segundos,
        metros: resumen.metros,
        pasos: resumen.pasos,
        pasosFuente: resumen.pasosFuente,
        kcal: resumen.kcal,
        ruta: resumen.puntos.length > 1 ? codificarRuta(resumen.puntos) : '',
      })
      reiniciar('Salida guardada ✓')
    } catch (e) {
      setAviso(`No se pudo guardar (${e.code || e.message}). Probá de nuevo.`)
    } finally {
      setGuardando(false)
    }
  }

  // ---------- Datos en vivo ----------
  const gps = !sinGps
  const seg = segundosActuales()
  const sensorPasos = contador.current.pasos
  const metros = gps ? rastro.current.metros : sensorPasos * largoDePaso(tipo, alturaCm)
  const pasosVivo = sensorOn.current && sensorPasos > 0 ? sensorPasos : gps ? pasosEstimados(metros, tipo, alturaCm) : 0
  const senal = precision.current == null ? 'Buscando señal…' : precision.current <= 10 ? 'Buena' : precision.current <= 25 ? 'Regular' : 'Mala'

  return (
    <>
      <h2 className="titulo-pantalla">Ruta con GPS</h2>

      {fase === 'listo' && (
        <>
          {guardado && <p className="aviso">{guardado}</p>}
          <div className="tarjeta" style={{ marginTop: 0 }}>
            <h3>¿Qué vas a hacer?</h3>
            <div className="tipos-ruta" role="group" aria-label="Tipo de salida">
              {TIPOS.map(([id, nombre, icono]) => (
                <button key={id} className={`tipo-ruta ${tipo === id ? 'sel' : ''}`} aria-pressed={tipo === id} onClick={() => setTipo(id)}>
                  <Icono n={icono} tam={28} />
                  {nombre}
                </button>
              ))}
            </div>
            <label className="check-lin" style={{ marginTop: 12 }}>
              <input type="checkbox" checked={sinGps} onChange={(e) => setSinGps(e.target.checked)} />
              Sin GPS (cinta o adentro): solo cuenta pasos
            </label>
            {aviso && <p className="error">{aviso}</p>}
            <button className="boton" style={{ marginTop: 12 }} onClick={empezar}>Empezar</button>
          </div>
          <div className="tarjeta">
            <h3>Antes de salir</h3>
            <p className="suave chico" style={{ margin: 0 }}>
              Al empezar, tu celular te va a pedir permiso para usar la ubicación y, en iPhone, el movimiento. Dejá la app abierta y la pantalla encendida: si bloqueás el celular, el navegador pausa el GPS y el contador de pasos. El mapa necesita internet; la ruta y la distancia se registran igual si la señal es floja.
            </p>
          </div>
        </>
      )}

      {fase !== 'listo' && gps && <div ref={divMapa} className="mapa" role="img" aria-label="Mapa con tu recorrido" />}

      {(fase === 'grabando' || fase === 'pausa') && (
        <>
          <div className="ruta-stats">
            <div><b>{formatoKm(metros)}</b><span>km</span></div>
            <div><b>{formatoDuracion(seg)}</b><span>tiempo</span></div>
            <div><b>{ritmoMinKm(metros, seg)}</b><span>min/km</span></div>
            <div><b>{num(pasosVivo)}</b><span>pasos</span></div>
          </div>
          <p className="suave chico centrado">
            {fase === 'pausa' ? 'En pausa. ' : ''}{gps ? `Señal GPS: ${senal}.` : 'Sin GPS: la distancia se calcula con tus pasos.'}
            {!sensorOn.current && gps ? ' Los pasos se estiman con la distancia.' : ''}
          </p>
          {aviso && <p className="error">{aviso}</p>}
          <div className="fila-botones">
            {fase === 'grabando'
              ? <button className="boton secundario" onClick={pausar}>Pausar</button>
              : <button className="boton" onClick={seguir}>Seguir</button>}
            <button className="boton" onClick={terminar}>Terminar</button>
          </div>
        </>
      )}

      {fase === 'fin' && resumen && (
        <>
          <div className="tarjeta">
            <h3>¡Buen trabajo!</h3>
            <div className="ruta-stats">
              <div><b>{formatoKm(resumen.metros)}</b><span>km</span></div>
              <div><b>{formatoDuracion(resumen.segundos)}</b><span>tiempo</span></div>
              <div><b>{ritmoMinKm(resumen.metros, resumen.segundos)}</b><span>min/km</span></div>
              <div><b>{num(resumen.pasos)}</b><span>pasos</span></div>
            </div>
            <p className="suave chico" style={{ margin: '8px 0 0' }}>
              {resumen.pasosFuente === 'sensor' ? 'Pasos contados con el sensor de movimiento.' : 'Pasos estimados con la distancia y tu altura.'}
              {' '}~{resumen.kcal} kcal. {resumen.segundos < 60 || resumen.metros < 50 ? 'Es una salida muy corta.' : ''}
            </p>
          </div>
          {aviso && <p className="error">{aviso}</p>}
          <button className="boton" onClick={guardarSalida} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar salida'}</button>
          <button className="boton-link" onClick={() => reiniciar('')} disabled={guardando}>Descartar</button>
        </>
      )}
    </>
  )
}