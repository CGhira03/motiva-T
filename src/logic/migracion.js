import { ACT, CU, SO, TR } from './plan'
import { diaSemana, parseYmd } from './fechas'

const T = (ej, min) => ({ ej, min })
const R = (ej, series, reps) => ({ ej, series, reps })
const S = (ej, series, seg) => ({ ej, series, seg })

// Convierte un bloque de texto del plan viejo en bloques del catálogo (o null si no lo reconoce)
export function bloquesDeTexto(texto) {
  const t = texto.trim().toLowerCase()
  if (t === ACT.toLowerCase()) return [T('tobillos', 1), R('tijera', 3, 100)]
  if (t === CU.toLowerCase())
    return [R('sentadillas', 3, 12), R('flexiones', 3, 10), S('plancha', 3, 35), R('puentes_gluteos', 3, 15), R('bicho_muerto', 3, 10)]
  if (t === SO.toLowerCase()) return [T('soga_media', 10)]
  if (t === TR.toLowerCase() || t.startsWith('trote progresivo')) return [{ ej: 'trote_suave', min: 30, prog: true }]
  const m = t.match(/^caminata (rápida|suave|tranquila)[^(]*\((\d+)(?:-(\d+))? min\)/)
  if (m) {
    const min = m[3] ? Math.round((Number(m[2]) + Number(m[3])) / 2) : Number(m[2])
    return [T(m[1] === 'rápida' ? 'caminar_rapido' : 'caminar_suave', min)]
  }
  return null
}

// mapas[dia][indiceViejo] = lista de índices nuevos (para no perder las tildes ya hechas)
export function migrarPlan(plan) {
  const nuevo = {}
  const mapas = {}
  let cambio = false
  for (let d = 0; d < 7; d++) {
    const salida = []
    const mapa = []
    ;(plan[d] || []).forEach((b) => {
      const conv = typeof b === 'string' ? bloquesDeTexto(b) : null
      if (conv) cambio = true
      const lista = conv || [b]
      mapa.push(lista.map((_, k) => salida.length + k))
      salida.push(...lista)
    })
    nuevo[d] = salida
    mapas[d] = mapa
  }
  return { plan: nuevo, mapas, cambio }
}

// Devuelve solo los registros que cambian
export function migrarRegistros(registros, mapas) {
  const nuevos = {}
  for (const [fecha, hechos] of Object.entries(registros)) {
    const mapa = mapas[diaSemana(parseYmd(fecha))] || []
    const conv = [...new Set(hechos.flatMap((i) => mapa[i] || []))].sort((a, b) => a - b)
    if (JSON.stringify(conv) !== JSON.stringify(hechos)) nuevos[fecha] = conv
  }
  return nuevos
}