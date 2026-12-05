import { EJERCICIOS } from '../data/ejercicios'
import { textoBloque } from './plan'

export const PESO_DEFAULT = 70
export const porId = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]))
// Los bloques de texto son del plan viejo: se siguen mostrando, pero ya no se pueden crear
export const esLibre = (b) => typeof b === 'string'
export const admiteProgresion = (e) => e?.id === 'trote_suave'

// Carrera y caminata: se pueden alternar tramos de trote y de caminata a gusto
const INTERVALABLES = [
  'trote_suave', 'correr_medio', 'correr_rapido', 'trail',
  'caminar_suave', 'caminar_rapido', 'caminar_cuesta',
]
export const admiteIntervalos = (e) => INTERVALABLES.includes(e?.id)
export const esCaminata = (e) => !!e?.id?.startsWith('caminar_')
export const INTERVALOS_DEFAULT = { trote: 4, camina: 2, vueltas: 5 }

// Trote progresivo: minutos de trote y de caminata en total, según la semana del plan
const FASES_TROTE = [
  { min: 20, camina: 10, texto: '4 min trote / 2 min caminata x 5' },
  { min: 24, camina: 6, texto: '7 min trote / 2 min caminata x 3 + 3 min trote' },
  { min: 24, camina: 2, texto: '12 min trote / 2 min caminata / 12 min trote' },
  { min: 30, camina: 0, texto: '30 min trote continuo' },
]
export const faseTrote = (semana = 1) =>
  FASES_TROTE[Math.min(3, Math.ceil(Math.max(1, semana) / 2) - 1)]

const clamp = (n, min, max) => Math.min(max, Math.max(min, Math.round(Number(n) || min)))
const limite = (n, min, max) => Math.min(max, Math.max(min, Math.round(Number(n)) || 0))
const conDescanso = (b, base) => (b.descanso > 0 ? { ...base, descanso: clamp(b.descanso, 10, 300) } : base)

export function bloqueNuevo(e) {
  if (e.medida === 't') return { ej: e.id, min: 20 }
  if (e.medida === 's') return { ej: e.id, series: 3, seg: 30 }
  return { ej: e.id, series: 3, reps: 12 }
}

// Valida un bloque antes de guardarlo. Devuelve '' si no sirve.
export function limpiarBloque(b) {
  if (esLibre(b)) return b.trim().slice(0, 200)
  const e = porId[b?.ej]
  if (!e) return ''
  if (e.medida === 't') {
    const min = clamp(b.min, 1, 300)
    if (admiteProgresion(e) && b.prog) return { ej: e.id, min, prog: true }
    if (admiteIntervalos(e) && b.intervalos) {
      let trote = limite(b.intervalos.trote, 0, 90)
      const camina = limite(b.intervalos.camina, 0, 90)
      if (trote + camina === 0) trote = 1
      return { ej: e.id, min, intervalos: { trote, camina, vueltas: clamp(b.intervalos.vueltas, 1, 30) } }
    }
    return { ej: e.id, min }
  }
  if (e.medida === 's') return conDescanso(b, { ej: e.id, series: clamp(b.series, 1, 10), seg: clamp(b.seg, 5, 600) })
  return conDescanso(b, { ej: e.id, series: clamp(b.series, 1, 10), reps: clamp(b.reps, 1, 500) })
}

// Minutos totales de trote y de caminata de un bloque por tramos (progresivo o a gusto)
export function tramos(b, semana = 1) {
  const e = porId[b?.ej]
  if (!e || e.medida !== 't') return null
  if (admiteProgresion(e) && b.prog) {
    const f = faseTrote(semana)
    return { trote: f.min, camina: f.camina }
  }
  if (admiteIntervalos(e) && b.intervalos) {
    const { trote, camina, vueltas } = b.intervalos
    return { trote: trote * vueltas, camina: camina * vueltas }
  }
  return null
}

// Segundos de actividad de un bloque (sin contar descansos entre series)
export function segundosDeBloque(b, semana = 1) {
  const e = porId[b?.ej]
  if (!e) return 0
  if (e.medida === 't') {
    const t = tramos(b, semana)
    return t ? (t.trote + t.camina) * 60 : (b.min || 0) * 60
  }
  if (e.medida === 's') return (b.series || 0) * (b.seg || 0)
  return (b.series || 0) * (b.reps || 0) * e.seg
}

// Calorías estimadas = MET x kg x horas (el trote y la caminata usan cada uno su MET)
export function caloriasBloque(b, kg = PESO_DEFAULT, semana = 1) {
  const e = porId[b?.ej]
  if (!e) return 0
  const t = tramos(b, semana)
  if (t) {
    const metTrote = esCaminata(e) ? porId.trote_suave.met : e.met
    const metCamina = esCaminata(e) ? e.met : porId.caminar_rapido.met
    return Math.round((kg * (metTrote * t.trote + metCamina * t.camina)) / 60)
  }
  return Math.round((e.met * kg * segundosDeBloque(b, semana)) / 3600)
}

const textoIntervalos = ({ trote, camina, vueltas }) =>
  `${[trote > 0 && `${trote} min trote`, camina > 0 && `${camina} min caminata`].filter(Boolean).join(' / ')} x ${vueltas}`

export function textoDeBloque(b, semana = 1) {
  if (esLibre(b)) return textoBloque(b, semana)
  const e = porId[b?.ej]
  if (!e) return 'Ejercicio no disponible'
  if (e.medida === 't') {
    if (admiteProgresion(e) && b.prog) return `${e.nombre} · ${faseTrote(semana).texto}`
    if (admiteIntervalos(e) && b.intervalos) return `${e.nombre} · ${textoIntervalos(b.intervalos)}`
    return `${e.nombre} · ${b.min} min`
  }
  const detalle = e.medida === 's' ? `${b.series} x ${b.seg} seg` : `${b.series} x ${b.reps}`
  return `${e.nombre} · ${detalle}${b.descanso > 0 ? ` · descanso ${b.descanso} s` : ''}`
}

export const iconoDeBloque = (b) => (esLibre(b) ? '📝' : porId[b?.ej]?.icono || '❔')

// Caminatas, trotes y carreras: se pueden registrar con GPS (ruta, kilómetros y pasos)
const GPS_IDS = [
  'trote_suave', 'correr_medio', 'correr_rapido', 'intervalos', 'trail',
  'caminar_suave', 'caminar_rapido', 'caminar_cuesta', 'caminar_perro',
  'senderismo', 'trekking_mochila', 'caminata_nordica',
]
export const admiteGps = (e) => GPS_IDS.includes(e?.id)

// Qué tipo de salida es, para estimar el largo del paso: 'caminata' | 'trote' | 'carrera'
export function tipoDeSalida(b) {
  const e = porId[b?.ej]
  if (!e) return 'caminata'
  if (esCaminata(e) || ['senderismo', 'trekking_mochila', 'caminata_nordica'].includes(e.id)) {
    return b.intervalos?.trote > 0 ? 'trote' : 'caminata'
  }
  if (['correr_rapido', 'intervalos', 'trail'].includes(e.id)) return 'carrera'
  return 'trote'
}