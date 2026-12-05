import { useEffect, useRef, useState } from 'react'
import {
  nuevoRastro, agregarPunto, reanudarRastro, pasosEstimados, largoDePaso, simplificar, kcalSalida,
} from '../logic/gps'
import { crearContador } from '../logic/contadorPasos'

// Registra una salida: GPS (ruta y distancia) y sensor de movimiento (pasos).
// Solo funciona con la app abierta y la pantalla encendida.
export default function useRastreo() {
  const rastro = useRef(nuevoRastro())
  const contador = useRef(crearContador())
  const estado = useRef({ activo: false, pausado: false, sensor: false, sinGps: false })
  const watchId = useRef(null)
  const acumulado = useRef(0)
  const tReanuda = useRef(0)
  const precision = useRef(null)
  const alPunto = useRef(null)
  const sensorPermitido = useRef(false)
  const [aviso, setAviso] = useState('')

  // Manejadores estables: usan solo refs, así se pueden quitar después
  const onPos = useRef((pos) => {
    precision.current = pos.coords.accuracy
    if (!estado.current.activo || estado.current.pausado) return
    const ok = agregarPunto(rastro.current, {
      lat: pos.coords.latitude, lng: pos.coords.longitude, t: pos.timestamp, acc: pos.coords.accuracy,
    })
    if (ok) alPunto.current?.()
  })
  const onError = useRef((err) => {
    if (err.code === 1) setAviso('Sin permiso de ubicación. Activalo para este sitio en los ajustes del navegador y volvé a empezar.')
    else if (err.code === 2) setAviso('No se pudo obtener tu ubicación. Probá a cielo abierto.')
    // código 3 (tardó en responder): se sigue intentando solo
  })
  const onMotion = useRef((ev) => {
    if (!estado.current.activo || estado.current.pausado) return
    const a = ev.accelerationIncludingGravity
    if (a && a.x != null) contador.current.procesar(ev.timeStamp, a.x, a.y, a.z)
  })

  function detener() {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
    window.removeEventListener('devicemotion', onMotion.current)
    estado.current = { ...estado.current, activo: false }
  }

  // En iPhone el movimiento pide permiso, y solo se puede pedir al tocar un botón
  async function pedirSensor() {
    if (!('DeviceMotionEvent' in window)) return false
    if (typeof DeviceMotionEvent.requestPermission !== 'function') return true
    if (sensorPermitido.current) return true
    try {
      sensorPermitido.current = (await DeviceMotionEvent.requestPermission()) === 'granted'
    } catch { sensorPermitido.current = false }
    return sensorPermitido.current
  }

  async function empezar({ sinGps = false } = {}) {
    setAviso('')
    if (!sinGps && !('geolocation' in navigator)) {
      setAviso('Tu navegador no permite usar el GPS.')
      return false
    }
    rastro.current = nuevoRastro()
    contador.current = crearContador()
    precision.current = null
    const sensor = await pedirSensor()
    if (sinGps && !sensor) {
      setAviso('Este celular no permite leer el movimiento, así que sin GPS no se pueden contar pasos.')
      return false
    }
    estado.current = { activo: true, pausado: false, sensor, sinGps }
    if (sensor) window.addEventListener('devicemotion', onMotion.current)
    if (!sinGps) {
      watchId.current = navigator.geolocation.watchPosition(onPos.current, onError.current, {
        enableHighAccuracy: true, maximumAge: 1000, timeout: 20000,
      })
    }
    acumulado.current = 0
    tReanuda.current = Date.now()
    return true
  }

  const segundos = () =>
    Math.round((acumulado.current + (estado.current.activo && !estado.current.pausado ? Date.now() - tReanuda.current : 0)) / 1000)

  function pausar() {
    if (!estado.current.activo || estado.current.pausado) return
    acumulado.current += Date.now() - tReanuda.current
    estado.current.pausado = true
  }

  function seguir() {
    if (!estado.current.activo || !estado.current.pausado) return
    reanudarRastro(rastro.current) // el tramo en pausa no se cuenta
    tReanuda.current = Date.now()
    estado.current.pausado = false
  }

  // Cierra la salida y devuelve el resumen (o null si no había una salida en marcha)
  function terminar({ tipo, kg, alturaCm }) {
    if (!estado.current.activo) return null
    const seg = segundos()
    const { sinGps } = estado.current
    detener()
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
      const estimados = pasosEstimados(metros, tipo, alturaCm)
      const coincide = Math.abs(sensorPasos - estimados) <= 0.35 * Math.max(estimados, 1)
      if (sensorPasos > 0 && (metros < 100 || coincide)) { pasos = sensorPasos; fuente = 'sensor' }
      else { pasos = estimados; fuente = 'estimado' }
    }
    return {
      segundos: seg, metros: Math.round(metros), pasos, pasosFuente: fuente,
      kcal: kcalSalida(metros, seg, tipo, kg), puntos: simplificar(r.puntos, 4),
    }
  }

  useEffect(() => detener, [])

  return {
    rastro, aviso, empezar, pausar, seguir, terminar, segundos,
    prepararSensor: () => { pedirSensor() },
    suscribir: (fn) => { alPunto.current = fn },
    activo: () => estado.current.activo,
    sinGps: () => estado.current.sinGps,
    metros: (tipo, alturaCm) => (estado.current.sinGps ? contador.current.pasos * largoDePaso(tipo, alturaCm) : rastro.current.metros),
    pasos: (tipo, alturaCm) => {
      const s = contador.current.pasos
      if (estado.current.sensor && s > 0) return s
      return estado.current.sinGps ? 0 : pasosEstimados(rastro.current.metros, tipo, alturaCm)
    },
    senal: () => (precision.current == null ? 'Buscando señal…' : precision.current <= 10 ? 'Buena' : precision.current <= 25 ? 'Regular' : 'Mala'),
  }
}