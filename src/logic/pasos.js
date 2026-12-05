import { porId, admiteProgresion, admiteIntervalos, esCaminata, admiteGps, tipoDeSalida } from './catalogo'

// Ejercicios que se hacen por intervalos: [segundos de trabajo, segundos de descanso]
const INTERVALOS = {
  soga_lenta: [40, 20],
  soga_media: [40, 20],
  soga_rapida: [40, 20],
  hiit: [40, 20],
  circuito: [40, 20],
}

// Trote progresivo: [tipo, minutos] (t = trote, c = caminata), según la fase del plan
const TROTE = [
  Array.from({ length: 5 }).flatMap(() => [['t', 4], ['c', 2]]),
  [...Array.from({ length: 3 }).flatMap(() => [['t', 7], ['c', 2]]), ['t', 3]],
  [['t', 12], ['c', 2], ['t', 12]],
  [['t', 30]],
]

const PREPARACION = 15
const descansoEntreSeries = (e) => (e.cat === 'pesas' ? 60 : 30)

const trabajo = (segundos, titulo, detalle = '') => ({ tipo: 'trabajo', segundos, titulo, detalle })
const descanso = (segundos, titulo = 'Descanso', detalle = '') => ({ tipo: 'descanso', segundos, titulo, detalle })

// Convierte un ejercicio del plan en pasos del temporizador
export function pasosDeBloque(b, semana = 1) {
  const e = porId[b?.ej]
  if (!e) return []

  if (e.medida === 't') {
    if (admiteProgresion(e) && b.prog) {
      const fase = TROTE[Math.min(3, Math.ceil(Math.max(1, semana) / 2) - 1)]
      return fase.map(([k, min]) => (k === 't' ? trabajo(min * 60, 'Trote') : descanso(min * 60, 'Caminata')))
    }
    if (admiteIntervalos(e) && b.intervalos) {
      const { trote, camina, vueltas } = b.intervalos
      const rapido = e.id === 'trote_suave' || esCaminata(e) ? 'Trote' : e.nombre
      const pasos = []
      for (let v = 1; v <= vueltas; v++) {
        const detalle = `Vuelta ${v} de ${vueltas}`
        if (trote > 0) pasos.push(trabajo(trote * 60, rapido, detalle))
        if (camina > 0) pasos.push(descanso(camina * 60, 'Caminata', detalle))
      }
      return pasos
    }
    const iv = INTERVALOS[e.id]
    if (iv) {
      const vueltas = Math.max(1, Math.round((b.min * 60) / iv[0]))
      const pasos = []
      for (let v = 1; v <= vueltas; v++) {
        pasos.push(trabajo(iv[0], e.nombre, `Vuelta ${v} de ${vueltas}`))
        if (v < vueltas) pasos.push(descanso(iv[1], 'Descanso', `Vuelta ${v} de ${vueltas}`))
      }
      return pasos
    }
    return [trabajo(b.min * 60, e.nombre)]
  }

  const series = b.series || 1
  const pausa = b.descanso > 0 ? b.descanso : descansoEntreSeries(e)
  const pasos = []
  for (let s = 1; s <= series; s++) {
    const detalle = `Serie ${s} de ${series}`
    pasos.push(
      e.medida === 's'
        ? trabajo(b.seg, e.nombre, detalle)
        : { tipo: 'reps', reps: b.reps, segundos: Math.round(b.reps * e.seg), titulo: e.nombre, detalle },
    )
    if (s < series) pasos.push(descanso(pausa, 'Descanso', detalle))
  }
  return pasos
}

// items: [{ b: bloque, idx: posición en el plan del día o null si no es del plan }]
export function pasosDeRutina(items, semana = 1) {
  const total = items.length
  const todos = []
  items.forEach(({ b, idx }, n) => {
    const e = porId[b?.ej]
    const pasos = pasosDeBloque(b, semana)
    if (!e || !pasos.length) return
    if (todos.length) {
      todos.push({ ...descanso(PREPARACION, 'Preparate', `Sigue: ${e.nombre}`), ej: null, entre: true })
    }
    pasos.forEach((p, k) => {
      const ultimo = k === pasos.length - 1
      todos.push({
        ...p,
        ej: { id: e.id, nombre: e.nombre, icono: e.icono, n: n + 1, de: total, gps: admiteGps(e), tipoSalida: tipoDeSalida(b) },
        ultimo,
        marca: ultimo && idx != null ? idx : null,
      })
    })
  })
  return todos
}

export function pasosManual(segTrabajo, segDescanso, rondas) {
  const pasos = []
  for (let r = 1; r <= rondas; r++) {
    pasos.push({ ...trabajo(segTrabajo, 'Trabajo', `Ronda ${r} de ${rondas}`), ej: null })
    if (r < rondas) pasos.push({ ...descanso(segDescanso, 'Descanso', `Ronda ${r} de ${rondas}`), ej: null })
  }
  return pasos
}

export const duracionSeg = (pasos) => pasos.reduce((s, p) => s + (p.segundos || 0), 0)

// Salida libre (caminar o correr sin tiempo fijo): un solo paso que cuenta hacia arriba
export const pasosLibre = (tipo) => [
  { tipo: 'libre', libre: true, segundos: 0, titulo: 'Salida libre', detalle: '', ej: null, tipoSalida: tipo },
]