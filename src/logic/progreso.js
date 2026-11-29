import { diaSemana, parseYmd, sumarDias, ymd, hoy, numeroSemana } from './fechas'
import { caloriasBloque, segundosDeBloque } from './catalogo'

export const bloquesDelDia = (fecha, plan) => plan[diaSemana(fecha)] || []

// Devuelve null si ese día es de descanso total
export function porcentajeDia(fecha, plan, registros) {
  const n = bloquesDelDia(fecha, plan).length
  if (!n) return null
  const hechos = (registros[ymd(fecha)] || []).filter((i) => i < n).length
  return hechos / n
}

export function racha(plan, registros, inicio) {
  const desde = parseYmd(inicio)
  let dia = hoy()
  let total = 0
  if (porcentajeDia(dia, plan, registros) !== 1) dia = sumarDias(dia, -1)
  for (let i = 0; i < 400 && dia >= desde; i++, dia = sumarDias(dia, -1)) {
    const p = porcentajeDia(dia, plan, registros)
    if (p === null) continue
    if (p === 1) total++
    else break
  }
  return total
}

export function resumenSemanas(plan, registros, inicio, cantidad = 8) {
  const desde = parseYmd(inicio)
  const h = hoy()
  const semanas = []
  for (let w = 0; w < cantidad; w++) {
    let hechos = 0
    let total = 0
    const dias = []
    for (let i = 0; i < 7; i++) {
      const fecha = sumarDias(desde, w * 7 + i)
      const futuro = fecha > h
      const n = bloquesDelDia(fecha, plan).length
      if (!futuro) {
        total += n
        hechos += (registros[ymd(fecha)] || []).filter((x) => x < n).length
      }
      dias.push({ fecha, futuro, pct: futuro ? null : porcentajeDia(fecha, plan, registros) })
    }
    semanas.push({ numero: w + 1, dias, hechos, total, pct: total ? hechos / total : null })
  }
  return semanas
}

export function estadisticas(semanas) {
  let hechos = 0
  let completos = 0
  semanas.forEach((s) => {
    hechos += s.hechos
    s.dias.forEach((d) => { if (d.pct === 1) completos++ })
  })
  return { hechos, completos }
}

export function mejorRacha(plan, registros, inicio) {
  const h = hoy()
  let mejor = 0
  let actual = 0
  for (let d = parseYmd(inicio); d <= h; d = sumarDias(d, 1)) {
    const p = porcentajeDia(d, plan, registros)
    if (p === null) continue
    if (p === 1) {
      actual++
      mejor = Math.max(mejor, actual)
    } else if (ymd(d) !== ymd(h)) {
      actual = 0
    }
  }
  return mejor
}

// Ejercicios hechos, tiempo de trabajo y calorías estimadas de un día
export function resumenDia(fecha, plan, registros, kg, inicio) {
  const bloques = bloquesDelDia(fecha, plan)
  const hechos = registros[ymd(fecha)] || []
  const semana = numeroSemana(fecha, inicio)
  let ejercicios = 0
  let segundos = 0
  let kcal = 0
  bloques.forEach((b, i) => {
    if (!hechos.includes(i)) return
    ejercicios++
    segundos += segundosDeBloque(b, semana)
    kcal += caloriasBloque(b, kg, semana)
  })
  return { ejercicios, total: bloques.length, minutos: Math.round(segundos / 60), kcal }
}

export const formatoMin = (m) =>
  m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`