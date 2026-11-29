import { ACT, TR, CU, SO } from './plan'

export const OBJETIVOS = {
  correr: 'Correr 30 minutos seguidos',
  bajar: 'Bajar de peso',
  fuerza: 'Fuerza y tono',
}

// Qué días de la semana se entrena (0 = lunes ... 6 = domingo)
const DIAS = {
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
}

export function generarPlan(objetivo, diasPorSemana, minutos) {
  const caminata = `Caminata rápida (${minutos} min)`
  const suave = `Caminata suave (${minutos} min)`
  const A_B = {
    correr: [[TR, CU], [caminata, SO]],
    bajar: [[caminata, CU], [caminata, SO]],
    fuerza: [[CU, suave], [SO, CU]],
  }[objetivo]

  const plan = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  DIAS[diasPorSemana].forEach((dia, i) => {
    plan[dia] = [ACT, ...A_B[i % 2]]
  })
  return plan
}