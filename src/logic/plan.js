export const ACT = 'Movilidad de tobillos + 300 saltos de tijera'
export const TR = 'Trote progresivo: {trote}'
export const CA = 'Caminata rápida (20-30 min)'
export const CU = 'Cuerpo y abs: 3 vueltas de sentadillas, flexiones, plancha, puentes y dead bug'
export const SO = 'Soga: 40 seg salto / 20 seg pausa x 15 min'

export const PLAN_VACIO = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
const FASES = [
  '4 min trote / 2 min caminata x 5',
  '7 min trote / 2 min caminata x 3 + 3 min trote',
  '12 min trote / 2 min caminata / 12 min trote',
  '30 min trote continuo',
]

export const textoBloque = (bloque, semana) =>
  bloque.replace('{trote}', FASES[Math.min(3, Math.ceil(semana / 2) - 1)])