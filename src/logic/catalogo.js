import { EJERCICIOS } from '../data/ejercicios'
import { textoBloque } from './plan'

export const PESO_DEFAULT = 70
export const porId = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]))
// Los bloques de texto son del plan viejo: se siguen mostrando, pero ya no se pueden crear
export const esLibre = (b) => typeof b === 'string'
export const admiteProgresion = (e) => e?.id === 'trote_suave'

// Trote progresivo: minutos de trote y esquema según la semana del plan
const FASES_TROTE = [
  { min: 20, texto: '4 min trote / 2 min caminata x 5' },
  { min: 24, texto: '7 min trote / 2 min caminata x 3 + 3 min trote' },
  { min: 24, texto: '12 min trote / 2 min caminata / 12 min trote' },
  { min: 30, texto: '30 min trote continuo' },
]
export const faseTrote = (semana = 1) =>
  FASES_TROTE[Math.min(3, Math.ceil(Math.max(1, semana) / 2) - 1)]

const clamp = (n, min, max) => Math.min(max, Math.max(min, Math.round(Number(n) || min)))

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
    const base = { ej: e.id, min: clamp(b.min, 1, 300) }
    return admiteProgresion(e) && b.prog ? { ...base, prog: true } : base
  }
  if (e.medida === 's') return { ej: e.id, series: clamp(b.series, 1, 10), seg: clamp(b.seg, 5, 600) }
  return { ej: e.id, series: clamp(b.series, 1, 10), reps: clamp(b.reps, 1, 500) }
}

// Segundos de trabajo de un bloque (sin contar descansos entre series)
export function segundosDeBloque(b, semana = 1) {
  const e = porId[b?.ej]
  if (!e) return 0
  if (e.medida === 't') {
    const min = admiteProgresion(e) && b.prog ? faseTrote(semana).min : b.min || 0
    return min * 60
  }
  if (e.medida === 's') return (b.series || 0) * (b.seg || 0)
  return (b.series || 0) * (b.reps || 0) * e.seg
}

// Calorías estimadas = MET x kg x horas
export function caloriasBloque(b, kg = PESO_DEFAULT, semana = 1) {
  const e = porId[b?.ej]
  return e ? Math.round((e.met * kg * segundosDeBloque(b, semana)) / 3600) : 0
}

export function textoDeBloque(b, semana = 1) {
  if (esLibre(b)) return textoBloque(b, semana)
  const e = porId[b?.ej]
  if (!e) return 'Ejercicio no disponible'
  if (e.medida === 't' && admiteProgresion(e) && b.prog) return `${e.nombre} · ${faseTrote(semana).texto}`
  const detalle =
    e.medida === 't' ? `${b.min} min`
    : e.medida === 's' ? `${b.series} x ${b.seg} seg`
    : `${b.series} x ${b.reps}`
  return `${e.nombre} · ${detalle}`
}

export const iconoDeBloque = (b) => (esLibre(b) ? '📝' : porId[b?.ej]?.icono || '❔')