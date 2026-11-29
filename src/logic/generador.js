export const OBJETIVOS = {
  correr: 'Correr 30 minutos seguidos',
  bajar: 'Bajar de peso',
  fuerza: 'Fuerza y tono',
}

const T = (ej, min) => ({ ej, min })
const R = (ej, series, reps) => ({ ej, series, reps })
const S = (ej, series, seg) => ({ ej, series, seg })

// Cada función devuelve bloques nuevos para no compartir objetos entre días
const activacion = () => [T('tobillos', 1), R('tijera', 3, 100)]
const cuerpo = () => [
  R('sentadillas', 3, 12), R('flexiones', 3, 10), S('plancha', 3, 35),
  R('puentes_gluteos', 3, 15), R('bicho_muerto', 3, 10),
]
const soga = () => T('soga_media', 10)

// Qué días se entrena (0 = lunes ... 6 = domingo)
const DIAS = { 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }

export function generarPlan(objetivo, diasPorSemana, minutos) {
  const A_B = {
    correr: [() => [{ ej: 'trote_suave', min: 30, prog: true }, ...cuerpo()], () => [T('caminar_rapido', 25), soga()]],
    bajar: [() => [T('caminar_rapido', minutos), ...cuerpo()], () => [T('caminar_rapido', minutos), soga()]],
    fuerza: [() => [...cuerpo(), T('caminar_suave', minutos)], () => [soga(), ...cuerpo()]],
  }[objetivo]

  const plan = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  DIAS[diasPorSemana].forEach((dia, i) => {
    plan[dia] = [...activacion(), ...A_B[i % 2]()]
  })
  return plan
}