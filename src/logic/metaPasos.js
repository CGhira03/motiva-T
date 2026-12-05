import { ymd, parseYmd, sumarDias } from './fechas'

// Pasos de cada día = pasos de las salidas + pasos cargados a mano
export function mapaDePasos(actividades, extras) {
  const mapa = {}
  const dia = (f) => (mapa[f] = mapa[f] || { act: 0, extra: 0, total: 0 })
  actividades.forEach((a) => { dia(a.fecha).act += a.pasos || 0 })
  Object.entries(extras).forEach(([f, n]) => { dia(f).extra += n || 0 })
  Object.values(mapa).forEach((d) => { d.total = d.act + d.extra })
  return mapa
}

export const pasosDelDia = (mapa, fecha) => mapa[fecha] || { act: 0, extra: 0, total: 0 }

export function ultimosDias(mapa, hoy, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const f = ymd(sumarDias(hoy, i - (n - 1)))
    return { fecha: f, pasos: pasosDelDia(mapa, f).total }
  })
}

export function resumenPasos(mapa, actividades, meta, hoy) {
  const dias = Object.entries(mapa).filter(([, d]) => d.total > 0).map(([f, d]) => [f, d.total]).sort((a, b) => (a[0] < b[0] ? -1 : 1))
  const total = dias.reduce((s, [, n]) => s + n, 0)
  const maxDia = dias.reduce((m, [, n]) => Math.max(m, n), 0)
  const diasMeta = dias.filter(([, n]) => n >= meta).length

  // mejor racha de días seguidos cumpliendo la meta
  let mejorRacha = 0
  let actual = 0
  let prev = null
  for (const [f, n] of dias) {
    if (n < meta) { actual = 0; prev = null; continue }
    actual = prev && ymd(sumarDias(parseYmd(prev), 1)) === f ? actual + 1 : 1
    prev = f
    mejorRacha = Math.max(mejorRacha, actual)
  }

  // racha actual: termina hoy, o ayer si hoy todavía no llegó a la meta
  let racha = 0
  let d = hoy
  if (pasosDelDia(mapa, ymd(d)).total < meta) d = sumarDias(d, -1)
  while (pasosDelDia(mapa, ymd(d)).total >= meta && meta > 0) {
    racha++
    d = sumarDias(d, -1)
  }

  const totalKm = actividades.reduce((s, a) => s + (a.metros || 0), 0) / 1000
  const mejorSalidaKm = actividades.reduce((m, a) => Math.max(m, (a.metros || 0) / 1000), 0)
  return { total, maxDia, diasMeta, mejorRacha, racha, totalKm: Math.round(totalKm * 10) / 10, mejorSalidaKm: Math.round(mejorSalidaKm * 10) / 10 }
}