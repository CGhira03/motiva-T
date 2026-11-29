export const ACT = 'Movilidad de tobillos + 300 saltos de tijera'
export const TR = 'Trote progresivo: {trote}'
export const CA = 'Caminata rápida (20-30 min)'
export const CU = 'Cuerpo y abs: 3 vueltas de sentadillas, flexiones, plancha, puentes y dead bug'
export const SO = 'Soga: 40 seg salto / 20 seg pausa x 15 min'

export const INICIO_DEFAULT = '2026-11-29'

// Claves: 0 = lunes ... 6 = domingo
export const PLAN_DEFAULT = {
  0: [ACT, TR, CU],
  1: [ACT, CA, SO],
  2: [ACT, TR, CU],
  3: [ACT, CA, SO],
  4: [ACT, TR, CU],
  5: [ACT, 'Caminata tranquila opcional (30 min)'],
  6: [ACT],
}

const FASES = [
  '4 min trote / 2 min caminata x 5',
  '7 min trote / 2 min caminata x 3 + 3 min trote',
  '12 min trote / 2 min caminata / 12 min trote',
  '30 min trote continuo',
]

export const textoBloque = (bloque, semana) =>
  bloque.replace('{trote}', FASES[Math.min(3, Math.ceil(semana / 2) - 1)])