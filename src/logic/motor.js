import { EJERCICIOS } from '../data/ejercicios'
import { GRUPOS, ALTO_IMPACTO, EVITAR, EQUIPO_PERMITIDO, EXTRA_CASA, SESIONES, REPS_MAX } from '../data/motor'
import { PESO_DEFAULT, caloriasBloque } from './catalogo'
import { pasosDeBloque, duracionSeg } from './pasos'

// ---------- Reglas por objetivo (series según nivel, repeticiones y descanso) ----------
const DOSIS = {
  musculo: { series: [3, 3, 4], reps: 10, descanso: 90 },
  bajar: { series: [3, 3, 3], reps: 12, descanso: 45 },
  fuerza: { series: [4, 4, 5], reps: 5, descanso: 180 },
  correr: { series: [2, 3, 3], reps: 12, descanso: 45 },
  salud: { series: [2, 2, 3], reps: 15, descanso: 30 },
}

const DIAS_SEMANA = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }
const DIVISION = {
  2: ['full', 'full'],
  3: ['full', 'full', 'full'],
  4: ['torso', 'pierna', 'torso', 'pierna'],
  5: ['push', 'pull', 'legs', 'push', 'pull'],
  6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
}
const NOMBRE_SESION = {
  full: 'Cuerpo completo', torso: 'Torso', pierna: 'Pierna', push: 'Empuje', pull: 'Tracción', legs: 'Pierna',
  carrera: 'Carrera', caminata: 'Caminata', apoyo: 'Fuerza de apoyo',
}
const ETIQUETA_DIVISION = { 2: 'Cuerpo completo', 3: 'Cuerpo completo', 4: 'Torso / Pierna', 5: 'Empuje / Tracción / Pierna', 6: 'Empuje / Tracción / Pierna' }

const TRANSICION = 1 // minuto entre ejercicios de fuerza (cambio de máquina, agua, respirar)
const minBloque = (b) => duracionSeg(pasosDeBloque(b)) / 60
const esSerie = (b) => b.series != null
export const estimarMin = (bloques) => bloques.reduce((s, b) => s + minBloque(b) + (esSerie(b) ? TRANSICION : 0), 0)

// ---------- Seguridad: edad, IMC y molestias ----------
export function evaluar(r) {
  const edad = r.edad || 0
  const imc = r.pesoKg && r.alturaCm ? r.pesoKg / (r.alturaCm / 100) ** 2 : 0
  const motivos = []
  if (edad >= 50) motivos.push('tu edad')
  if (imc >= 30) motivos.push('tus datos de peso y altura')
  if (r.lesiones.includes('rodilla')) motivos.push('tu rodilla')
  return { bajoImpacto: motivos.length > 0, motivos, nivelMax: edad >= 60 ? 1 : r.nivel }
}

function disponibles(r, ev) {
  const equipos = new Set(EQUIPO_PERMITIDO[r.equipo])
  const evitar = new Set(r.lesiones.flatMap((l) => EVITAR[l] || []))
  return EJERCICIOS.filter(
    (e) =>
      e.nivel <= ev.nivelMax &&
      (equipos.has(e.equipo) || (r.equipo !== 'sin_equipo' && EXTRA_CASA.includes(e.id))) &&
      !evitar.has(e.id) &&
      !(ev.bajoImpacto && ALTO_IMPACTO.includes(e.id)),
  )
}

// ---------- Armado de sesiones ----------
function elegir(patron, ctx, usados, rot) {
  const cand = ctx.pool.filter((e) => GRUPOS[patron].includes(e.id) && !usados.has(e.id))
  if (!cand.length) return null
  cand.sort((a, b) => (ctx.nivel >= 2 ? b.nivel - a.nivel : a.nivel - b.nivel) || a.id.localeCompare(b.id))
  return cand[rot % cand.length]
}

function bloqueFuerza(e, ctx) {
  const d = DOSIS[ctx.r.objetivo]
  const pesoCorporal = ['ninguno', 'banda'].includes(e.equipo)
  const series = d.series[ctx.nivel - 1]
  const descanso = pesoCorporal ? Math.min(d.descanso, 90) : d.descanso
  if (e.medida === 's') return { ej: e.id, series, seg: [30, 40, 45][ctx.nivel - 1], descanso }
  const base = pesoCorporal && ctx.r.objetivo === 'fuerza' ? 8 : d.reps
  return { ej: e.id, series, reps: Math.min(base, REPS_MAX[e.id] ?? 99), descanso }
}

function candidatosFuerza(tipo, ctx, rot) {
  const slots = [...SESIONES[tipo]]
  const bonus = {
    gluteos: ['full', 'pierna', 'legs'].includes(tipo) && 'cadera',
    espalda: ['full', 'torso', 'pull'].includes(tipo) && 'traccion_h',
    core: 'core',
  }[ctx.r.enfoque]
  if (bonus) slots.splice(3, 0, bonus)

  const usados = new Set()
  const bloques = []
  slots.forEach((patron, k) => {
    // Con molestias de rodilla, la flexión profunda se reemplaza por ejercicios de cadera
    const e = elegir(patron, ctx, usados, rot + k) ?? (patron === 'rodilla' ? elegir('cadera', ctx, usados, rot + k) : null)
    if (!e) return
    usados.add(e.id)
    bloques.push(bloqueFuerza(e, ctx))
  })
  return bloques
}

const recortar = (b, nivel) =>
  !esSerie(b) ? b : { ...b, series: Math.max(2, b.series - 1), ...(nivel > 1 ? { descanso: Math.min(b.descanso ?? 45, 45) } : {}) }

// Se queda con los ejercicios que entran en el tiempo; si no alcanza, acorta series y descansos
function ajustar(candidatos, presupuesto) {
  let ultimo = []
  for (const nivel of [0, 1, 2]) {
    const bs = []
    let total = 0
    for (const c of candidatos) {
      const b = nivel ? recortar(c, nivel) : c
      const t = minBloque(b) + TRANSICION
      if (total + t > presupuesto) break
      bs.push(b)
      total += t
    }
    ultimo = bs
    if (bs.length >= 3) return bs
  }
  return ultimo.length ? ultimo : candidatos.slice(0, 1).map((b) => recortar(b, 2))
}

const calentar = (ctx) =>
  ctx.ev.bajoImpacto
    ? [{ ej: 'tobillos', min: 2 }, { ej: 'cadera_movilidad', min: 3 }, { ej: 'hombros_movilidad', min: 2 }, { ej: 'gato_vaca', min: 2 }]
    : [{ ej: 'cadera_movilidad', min: 2 }, { ej: 'hombros_movilidad', min: 1 }]

const enfriar = (r) => (r.objetivo === 'salud' ? { ej: 'yoga_suave', min: 8 } : { ej: 'estiramiento', min: 3 })

function minutosCardio(r, foco) {
  if (r.objetivo === 'correr' || foco === 'fuerza') return 0
  const corto = r.minutos <= 30
  const base = { bajar: corto ? 8 : 12, salud: corto ? 6 : 10, musculo: 0, fuerza: 0 }[r.objetivo]
  if (foco === 'cardio') return base ? Math.min(25, base * 2) : corto ? 6 : 10
  return base
}

function elegirCardio(ctx) {
  const orden = ctx.ev.bajoImpacto
    ? ['caminar_rapido', 'bici_media', 'eliptico', 'caminar_cuesta']
    : ctx.nivel === 1
      ? ['caminar_rapido', 'bici_media', 'eliptico']
      : ['soga_media', 'trote_suave', 'bici_media', 'eliptico', 'caminar_cuesta', 'caminar_rapido']
  return orden.find((id) => ctx.pool.some((e) => e.id === id)) || 'caminar_rapido'
}

const MAX_EJERCICIOS = 9
const RESERVA_FUERZA = 10 // minutos mínimos para que la fuerza no quede reducida a casi nada

function sesionFuerza(tipo, ctx, rot, foco) {
  const calentamiento = calentar(ctx)
  const enfriamiento = ctx.r.minutos >= 40 ? [enfriar(ctx.r)] : []
  const fijo = estimarMin(calentamiento) + estimarMin(enfriamiento)
  // El cardio solo entra si queda tiempo para la fuerza
  const libre = ctx.r.minutos - fijo - RESERVA_FUERZA
  const pedido = minutosCardio(ctx.r, foco)
  const cardioMin = libre < 5 ? 0 : Math.min(pedido, libre)
  const presupuesto = ctx.r.minutos - fijo - cardioMin
  const fuerza = ajustar(candidatosFuerza(tipo, ctx, rot).slice(0, MAX_EJERCICIOS), presupuesto)
  // La soga y similares van 40 s de trabajo / 20 s de descanso: el tiempo total es 1,5 veces los minutos de trabajo
  const idCardio = cardioMin > 0 ? elegirCardio(ctx) : null
  const minCardio = ['soga_lenta', 'soga_media', 'soga_rapida'].includes(idCardio) ? Math.max(3, Math.round(cardioMin / 1.5)) : cardioMin
  const cardio = idCardio ? [{ ej: idCardio, min: minCardio }] : []
  return [...calentamiento, ...fuerza, ...cardio, ...enfriamiento]
}

function bloqueCarrera(ctx, calentamiento, enfriamiento) {
  const { r, ev } = ctx
  const total = Math.max(15, r.minutos - estimarMin(calentamiento) - estimarMin(enfriamiento))
  if (ev.bajoImpacto) return { ej: 'caminar_rapido', min: Math.min(total, 45) }
  if (r.nivel === 1) {
    if (r.minutos >= 30) return { ej: 'trote_suave', min: 30, prog: true }
    return { ej: 'trote_suave', min: total, intervalos: { trote: 1, camina: 2, vueltas: Math.max(2, Math.floor(total / 3)) } }
  }
  if (r.nivel === 2) return { ej: 'trote_suave', min: total, intervalos: { trote: 8, camina: 1, vueltas: Math.max(1, Math.floor(total / 9)) } }
  return { ej: 'correr_medio', min: Math.min(total, 50) }
}

// ---------- Una rutina completa ----------
function construir(r, foco) {
  const ev = evaluar(r)
  const nivel = Math.min(r.nivel, ev.nivelMax)
  const ctx = { r, ev, nivel, pool: disponibles(r, ev) }
  const dias = DIAS_SEMANA[r.dias]
  const plan = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  const detalle = []

  if (r.objetivo === 'correr') {
    const corridas = Math.min(r.dias, foco === 'cardio' ? Math.max(1, r.dias - 1) : foco === 'fuerza' ? 1 : Math.ceil(r.dias / 2))
    const diasCarrera = new Set(Array.from({ length: corridas }, (_, k) => Math.round(((k + 0.5) * r.dias) / corridas - 0.5)))
    let n = 0
    dias.forEach((dia, i) => {
      if (diasCarrera.has(i)) {
        const calentamiento = calentar(ctx)
        const enfriamiento = r.minutos >= 40 ? [{ ej: 'estiramiento', min: 3 }] : []
        plan[dia] = [...calentamiento, bloqueCarrera(ctx, calentamiento, enfriamiento), ...enfriamiento]
        detalle.push({ dia, titulo: ev.bajoImpacto ? NOMBRE_SESION.caminata : NOMBRE_SESION.carrera })
      } else {
        const apoyo = { ...ctx, r: { ...r, minutos: Math.min(r.minutos, 40) } }
        plan[dia] = sesionFuerza('full', apoyo, n++, 'equilibrada')
        detalle.push({ dia, titulo: NOMBRE_SESION.apoyo })
      }
    })
  } else {
    DIVISION[r.dias].forEach((tipo, i) => {
      plan[dias[i]] = sesionFuerza(tipo, ctx, i, foco)
      detalle.push({ dia: dias[i], titulo: NOMBRE_SESION[tipo] })
    })
  }

  const avisos = []
  if (ev.bajoImpacto) {
    avisos.push(`Ajustamos la rutina a bajo impacto por ${ev.motivos.join(' y ')}, y sumamos movilidad al inicio de cada sesión.`)
  }
  if (r.lesiones.length) {
    avisos.push(`Evitamos ejercicios que suelen molestar con ${r.lesiones.map((l) => ({ rodilla: 'la rodilla', lumbar: 'la espalda baja', hombro: 'el hombro' })[l]).join(', ')}. Si algo duele, frená y consultá a un profesional.`)
  }
  if (r.objetivo === 'fuerza' && r.minutos < 40) {
    avisos.push('Para ganar fuerza conviene sesiones de 40 minutos o más: acortamos series y descansos para que entre en tu tiempo.')
  }
  if (r.objetivo !== 'correr' && Object.values(plan).some((d) => d.length && d.filter(esSerie).length < 3)) {
    avisos.push('Con tu equipo, tu nivel y tus molestias hay pocos ejercicios disponibles para algunas sesiones.')
  }
  return { plan, detalle, avisos }
}

function estadisticasPlan(plan, kg) {
  const dias = Object.values(plan).filter((d) => d.length)
  const prom = (f) => dias.reduce((s, d) => s + f(d), 0) / (dias.length || 1)
  const kcal = dias.reduce((s, d) => s + d.reduce((x, b) => x + caloriasBloque(b, kg, 1), 0), 0)
  return {
    diasPorSemana: dias.length,
    minPorSesion: Math.round(prom(estimarMin) / 5) * 5,
    ejerciciosPorSesion: Math.round(prom((d) => d.length)),
    kcalSemana: Math.round(kcal / 10) * 10,
  }
}

const TEXTOS = {
  equilibrada: {
    titulo: 'Equilibrada',
    musculo: 'Fuerza con la división recomendada para tus días, para ganar músculo de forma pareja.',
    bajar: 'Fuerza en cada sesión y un final de cardio para quemar más.',
    fuerza: 'Series pesadas, pocas repeticiones y descansos largos.',
    correr: 'Días de carrera combinados con fuerza de apoyo.',
    salud: 'Fuerza suave, caminata y movilidad para moverte mejor.',
  },
  cardio: {
    titulo: 'Con más cardio',
    musculo: 'La misma fuerza, con un bloque de cardio al final de cada sesión.',
    bajar: 'Más tiempo de cardio en cada sesión para quemar más calorías.',
    fuerza: 'La misma fuerza, con un bloque de cardio al final de cada sesión.',
    correr: 'Casi todos los días son de carrera, con un solo día de fuerza.',
    salud: 'Más caminata en cada sesión para cuidar tu corazón.',
  },
  fuerza: {
    titulo: 'Con más fuerza',
    musculo: 'Todo el tiempo para el trabajo de fuerza, sin cardio.',
    bajar: 'Todo el tiempo para fuerza, que ayuda a conservar músculo mientras bajás de peso.',
    fuerza: 'Todo el tiempo para fuerza, sin cardio.',
    correr: 'Un solo día de carrera y el resto de fuerza para ganar potencia.',
    salud: 'Todo el tiempo para fuerza suave y movilidad.',
  },
}

export function ofrecerRutinas(r, kg = PESO_DEFAULT) {
  const salida = []
  const vistos = new Set()
  for (const foco of ['equilibrada', 'cardio', 'fuerza']) {
    const o = construir(r, foco)
    const clave = JSON.stringify(o.plan)
    if (vistos.has(clave)) continue
    vistos.add(clave)
    salida.push({
      id: foco,
      titulo: TEXTOS[foco].titulo,
      descripcion: TEXTOS[foco][r.objetivo],
      etiquetaDivision: r.objetivo === 'correr' ? 'Carrera + fuerza' : ETIQUETA_DIVISION[r.dias],
      ...estadisticasPlan(o.plan, kg),
      ...o,
    })
  }
  return salida
}

export { evaluar as evaluarPerfil, disponibles }