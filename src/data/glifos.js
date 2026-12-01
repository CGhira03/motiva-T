// Íconos minimalistas de Motiva-T: cuadrícula de 24 x 24, trazos redondeados, como la mancuerna del logo.
// Elementos:  ['c', cx, cy, r, modo] círculo · ['p', d, modo] camino · ['r', x, y, w, h, rx, modo] rectángulo · ['l', x1, y1, x2, y2] línea
// modo: 's' = contorno · 'f' = relleno.  Para sumar un ícono nuevo: agregá una entrada acá y listo.

const r2 = (n) => Math.round(n * 100) / 100
const cabeza = (x, y) => ['c', x, y, 2.1, 'f']

// Estrella de 5 puntas
const estrella = (() => {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 9.5 : 4.2
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${r2(12 + rad * Math.cos(a))} ${r2(12.8 + rad * Math.sin(a))}`)
  }
  return `M${pts.join(' L')} Z`
})()

// Engranaje: 8 dientes alrededor de un círculo
const dientes = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4
  return ['l', r2(12 + 7.6 * Math.cos(a)), r2(12 + 7.6 * Math.sin(a)), r2(12 + 10.4 * Math.cos(a)), r2(12 + 10.4 * Math.sin(a))]
})

// La llama del logo de racha (el relleno animado usa estos dos caminos)
export const LLAMA = {
  ext: 'M12 2 C12 2 5 9 5 15 C5 19.4 8.1 22.5 12 22.5 C15.9 22.5 19 19.4 19 15 C19 12 17.6 9.8 16.2 8.2 C15.8 10 15 11 13.8 11.6 C14.4 8 13.4 4.6 12 2 Z',
  int: 'M12 11 C12 11 8.8 14.6 8.8 17.2 C8.8 19.1 10.2 20.5 12 20.5 C13.8 20.5 15.2 19.1 15.2 17.2 C15.2 14.8 13.2 13.6 12 11 Z',
}

const BASE = {
  // ----- Deporte y ejercicio base
  corredor: [cabeza(16, 4.5), ['p', 'M14.5 8.5 L11.5 14.5', 's'], ['p', 'M14 9.5 L18.5 11.5', 's'], ['p', 'M13.2 10 L9.5 9.5', 's'], ['p', 'M11.5 14.5 L15 17.5 L14 21.5', 's'], ['p', 'M11.5 14.5 L8 18 L4.5 17.5', 's']],
  caminante: [cabeza(12, 4.5), ['p', 'M12 8 L12 14', 's'], ['p', 'M12 9.5 L9 13', 's'], ['p', 'M12 9.5 L15 13', 's'], ['p', 'M12 14 L9 20.5', 's'], ['p', 'M12 14 L15 20.5', 's']],
  step_plataforma: [cabeza(12, 4.5), ['p', 'M12 8 L12 13.5', 's'], ['p', 'M12 9.5 L8.5 12.5', 's'], ['p', 'M12 9.5 L15.5 12.5', 's'], ['p', 'M12 13.5 L12 16.5', 's'], ['p', 'M12 13.5 L16.5 16.5 L16.5 20.5', 's'], ['r', 10, 16.5, 11, 4, 1, 's']],
  soga: [cabeza(12, 4.5), ['p', 'M12 8 L12 14', 's'], ['p', 'M12 9.5 L8 12.5', 's'], ['p', 'M12 9.5 L16 12.5', 's'], ['p', 'M12 14 L10 19.5', 's'], ['p', 'M12 14 L14 19.5', 's'], ['p', 'M8 12.5 C3 12 3 22.5 12 22.5 C21 22.5 21 12 16 12.5', 's']],
  bici: [['c', 6, 16.5, 3.8, 's'], ['c', 18, 16.5, 3.8, 's'], ['p', 'M6 16.5 L10 9.5 L16 9.5 L18 16.5', 's'], ['p', 'M10 9.5 L12.5 16.5 L16 9.5', 's'], ['p', 'M15 7 L17.4 7', 's'], ['p', 'M8.8 7.2 L11.2 7.2', 's']],
  nadador: [cabeza(18, 8), ['p', 'M4 13.5 C6.5 8 12 6.5 15.5 9', 's'], ['p', 'M3 17.5 C5 15.5 7 15.5 9 17.5 C11 19.5 13 19.5 15 17.5 C17 15.5 19 15.5 21 17.5', 's']],
  flexion: [cabeza(19, 8.5), ['p', 'M5 15.5 L16.5 10.5', 's'], ['p', 'M15.5 11 L15.5 19', 's'], ['p', 'M3 20 L21 20', 's']],
  plancha: [cabeza(20, 12), ['p', 'M4 17 L17 14.5', 's'], ['p', 'M17 14.5 L17 18.5 L21 18.5', 's'], ['p', 'M3 20.5 L21 20.5', 's']],
  escalador: [cabeza(19, 10), ['p', 'M6 16 L16.5 12', 's'], ['p', 'M16.5 12 L16.5 19.5', 's'], ['p', 'M6 16 L4 19.5', 's'], ['p', 'M12 14 L14.5 16.5 L11.5 19.5', 's'], ['l', 3, 20, 21, 20]],
  burpee: [cabeza(12, 4.5), ['p', 'M12 7.5 L12 14.5', 's'], ['p', 'M12 9 L7.5 5.5', 's'], ['p', 'M12 9 L16.5 5.5', 's'], ['p', 'M12 14.5 L8.5 20.5', 's'], ['p', 'M12 14.5 L15.5 20.5', 's']],
  dominada_barra: [['l', 4, 4, 20, 4], cabeza(12, 8.5), ['p', 'M12 11 L12 16.5', 's'], ['p', 'M12 12 L8.5 4', 's'], ['p', 'M12 12 L15.5 4', 's'], ['p', 'M12 16.5 L10.5 21', 's'], ['p', 'M12 16.5 L13.5 21', 's']],
  fondos_triceps: [['r', 15, 13, 6, 7.5, 1, 's'], cabeza(11, 7.5), ['p', 'M11 10 L13.5 14.5', 's'], ['p', 'M13.5 14.5 L15.5 13.5', 's'], ['p', 'M13.5 14.5 L8.5 19.5 L5.5 19.5', 's']],
  cuadrupedia_patada: [cabeza(18.5, 11.5), ['p', 'M9.5 13.5 L16.5 13', 's'], ['p', 'M16.5 13 L16.5 19.5', 's'], ['p', 'M10.5 13.5 L10.5 19.5', 's'], ['p', 'M9.5 13.5 L3.5 11.5', 's'], ['l', 3, 20, 21, 20]],
  puente_cadera: [cabeza(5, 17.5), ['p', 'M7 17.5 L14.5 11.5', 's'], ['p', 'M14.5 11.5 L17.5 19.5', 's'], ['p', 'M7 17.5 L11.5 14', 's'], ['l', 3, 20, 21, 20]],
  sentadilla_pared_pose: [['l', 18.5, 3.5, 18.5, 20.5], cabeza(16, 6), ['p', 'M18.2 8.5 L18.2 14', 's'], ['p', 'M18.2 14 L12 14 L12 20', 's'], ['p', 'M18.2 10 L13.5 10', 's']],
  cajon_salto: [['r', 14, 12.5, 7, 8, 1, 's'], cabeza(17, 5), ['p', 'M17 7.5 L16 12.5', 's'], ['p', 'M16 12.5 L14.5 9.5 L14.5 12.5', 's'], ['l', 3, 20.5, 21, 20.5]],
  dead_bug: [cabeza(6.5, 16.5), ['p', 'M8.5 16.8 L15.5 16.8', 's'], ['p', 'M9.5 16.5 L6 10.5', 's'], ['p', 'M10.5 16.5 L13.5 11.5 L17.5 11.5', 's'], ['p', 'M15.5 16.8 L21.5 14.5', 's'], ['p', 'M3 19.5 L21 19.5', 's']],
  crunch_pose: [cabeza(9.5, 14), ['p', 'M7.5 17.5 C9.5 16.5 11.5 15.5 13.5 17', 's'], ['p', 'M13.5 17 L16.5 13.5 L16.5 18.5', 's'], ['p', 'M10 15.5 L13.5 13.5', 's'], ['l', 3, 19, 21, 19]],
  elevacion_piernas_pose: [cabeza(5.5, 17.5), ['p', 'M7.5 17.8 L13.5 17.8', 's'], ['p', 'M13.5 17.8 L17.5 7', 's'], ['p', 'M8.5 17.8 L11.5 14.5', 's'], ['l', 3, 20, 21, 20]],
  bird_dog_pose: [cabeza(18.5, 11.5), ['p', 'M9.5 13.5 L16.5 13', 's'], ['p', 'M16.5 13 L16.5 19.5', 's'], ['p', 'M10.5 13.5 L10.5 19.5', 's'], ['p', 'M16.5 13 L21.5 9.5', 's'], ['p', 'M9.5 13.5 L3.5 11.5', 's'], ['l', 3, 20, 21, 20]],
  superman_pose: [cabeza(18.5, 11), ['p', 'M9.5 14.5 L16.5 12.5', 's'], ['p', 'M16.5 12.5 L21.5 10.5', 's'], ['p', 'M9.5 14.5 L3.5 11.5', 's'], ['l', 3, 19.5, 21, 19.5]],
  rueda_pose: [cabeza(14.5, 10.5), ['p', 'M13 12.5 L8.5 15.5', 's'], ['p', 'M12.5 12.5 L6.5 16.5', 's'], ['p', 'M8.5 15.5 L8.5 19.5 L5.5 19.5', 's'], ['c', 5.5, 18.5, 2, 's'], ['l', 3, 20.5, 21, 20.5]],
  hip_thrust_pose: [['r', 3.5, 12.5, 5, 8, 1, 's'], cabeza(10.5, 11), ['p', 'M8.5 14 L14.5 11.5', 's'], ['p', 'M14.5 11.5 L17.5 19.5', 's'], ['c', 14.5, 10.5, 1.6, 'f'], ['l', 3, 20.5, 21, 20.5]],
  kettlebell_swing_pose: [cabeza(13.5, 8.5), ['p', 'M13 11 L10.5 15', 's'], ['p', 'M10.5 15 L14.5 16.5 L14.5 20.5', 's'], ['p', 'M12.5 11.5 L17.5 9.5', 's'], ['c', 18.5, 10.5, 2.1, 's']],
  gato_vaca_pose: [cabeza(18.5, 12.5), ['p', 'M9.5 13.5 C12 10 14.5 10 16.5 13', 's'], ['p', 'M16.5 13 L16.5 19.5', 's'], ['p', 'M9.5 13.5 L9.5 19.5', 's'], ['l', 3, 20, 21, 20]],
  foam_roller_pose: [cabeza(17.5, 11), ['p', 'M7.5 14.5 L15.5 12.5', 's'], ['p', 'M7.5 14.5 L3.5 16.5', 's'], ['r', 10, 14.5, 5, 2.4, 1.2, 's'], ['l', 3, 19.5, 21, 19.5]],
  sentadilla: [cabeza(11.5, 4.8), ['p', 'M11.5 8 L9.5 13', 's'], ['p', 'M9.5 13 L15 14', 's'], ['p', 'M15 14 L14.5 20.5', 's'], ['p', 'M11 9 L17.5 9.5', 's']],
  // La mancuerna es la del logo, a escala
  mancuerna: [['r', 0, 7.93, 2.33, 8.15, 1.17, 'f'], ['r', 2.98, 6.25, 3.24, 11.5, 1.62, 'f'], ['r', 6.86, 10.97, 10.34, 2.07, 0, 'f'], ['r', 17.78, 6.25, 3.24, 11.5, 1.62, 'f'], ['r', 21.67, 7.93, 2.33, 8.15, 1.17, 'f']],
  barra_pesas: [['l', 2.5, 12, 21.5, 12], ['r', 4.5, 7.5, 2.4, 9, 1, 'f'], ['r', 17.1, 7.5, 2.4, 9, 1, 'f']],
  maquina_gym: [['r', 4, 4, 16, 16, 2.5, 's'], ['l', 8, 15, 8, 9], ['l', 12, 15, 11, 11], ['l', 16, 15, 16, 8]],
  banda_elastica: [['p', 'M5 9 C5 6 19 6 19 9 C19 11 14 12 12 12 C10 12 5 13 5 15 C5 18 19 18 19 15', 's']],
  cancha_dep: [['r', 3, 5.5, 18, 13, 1.5, 's'], ['l', 12, 5.5, 12, 18.5], ['c', 12, 12, 2.6, 's']],
  yoga: [cabeza(12, 5.5), ['p', 'M12 8.5 L12 16', 's'], ['p', 'M12 10 L6.5 13', 's'], ['p', 'M12 10 L17.5 13', 's'], ['p', 'M4.5 19.5 C8 15.5 16 15.5 19.5 19.5 Z', 's']],
  estiramiento_pose: [cabeza(13.5, 5.2), ['p', 'M12.5 8.2 C11.5 11.5 11.5 14 12.5 16.5', 's'], ['p', 'M12 9.5 L18.5 4.5', 's'], ['p', 'M12.2 10.5 L18.5 11.5', 's'], ['p', 'M12.5 16.5 L6.5 19.5', 's'], ['p', 'M12.5 16.5 L16 19.8 L20.5 19.8', 's']],
  pelota: [['c', 12, 12, 9, 's'], ['p', 'M12 8.2 L15.3 10.6 L14 14.4 L10 14.4 L8.7 10.6 Z', 'f']],
  raqueta: [['c', 14.5, 9.5, 5.5, 's'], ['p', 'M10.6 13.4 L4.5 19.5', 's'], ['c', 6.5, 5.5, 1.6, 'f']],
  guante: [['p', 'M6.5 11.5 C6.5 7 9 4.5 13 4.5 C16.8 4.5 18.5 7 18.5 10.5 C18.5 13.5 17 15.5 15 16.2 L9 16.2 C7.2 16 6.5 14 6.5 11.5 Z', 's'], ['r', 8, 16.8, 8, 4, 1, 's']],
  olas: [['p', 'M2.5 7.5 C5 5 7 5 9.5 7.5 C12 10 14 10 16.5 7.5 C18 6 19.5 5.7 21.5 7.5', 's'], ['p', 'M2.5 12.5 C5 10 7 10 9.5 12.5 C12 15 14 15 16.5 12.5 C18 11 19.5 10.7 21.5 12.5', 's'], ['p', 'M2.5 17.5 C5 15 7 15 9.5 17.5 C12 20 14 20 16.5 17.5 C18 16 19.5 15.7 21.5 17.5', 's']],
  montana: [['p', 'M2.5 19.5 L9.5 7.5 L16.5 19.5 Z', 's'], ['p', 'M13 13.5 L16 9 L21.5 19.5', 's'], ['c', 18.5, 5, 1.6, 'f']],
  descenso_nieve: [cabeza(14, 5.5), ['p', 'M13 8.5 L11 14', 's'], ['p', 'M11 14 L8.5 17.5', 's'], ['p', 'M11 14 L13.5 17.5', 's'], ['l', 4, 19, 19, 16.5]],
  patin_tabla: [['r', 4.5, 16.5, 15, 2.5, 1.2, 's'], ['c', 7.5, 20, 1.3, 'f'], ['c', 16.5, 20, 1.3, 'f'], cabeza(12, 6.5), ['p', 'M12 9 L12 14', 's'], ['p', 'M12 14 L9.5 16.5', 's'], ['p', 'M12 14 L14.5 16.5', 's']],
  golf_pose: [cabeza(12, 5.5), ['p', 'M12 8.5 L12 14.5', 's'], ['p', 'M12 14.5 L9.5 20.5', 's'], ['p', 'M12 14.5 L14.5 20.5', 's'], ['l', 12, 11, 17, 20.5]],
  nota: [['c', 7.5, 17.5, 2.6, 'f'], ['c', 17, 15.5, 2.6, 'f'], ['p', 'M10 17 L10 6', 's'], ['p', 'M19.5 15 L19.5 4.5', 's'], ['p', 'M10 5.2 L19.5 3.7 L19.5 6.7 L10 8.2 Z', 'f']],
  reloj_tiempo: [['c', 12, 12.5, 8.5, 's'], ['l', 12, 12.5, 12, 8], ['l', 12, 12.5, 15.2, 14.2], ['l', 9.5, 2.5, 14.5, 2.5]],
  nivel_1: [['r', 4.5, 14, 3.5, 6, 1, 'f'], ['r', 10.25, 10, 3.5, 10, 1, 's'], ['r', 16, 6, 3.5, 14, 1, 's']],
  nivel_2: [['r', 4.5, 14, 3.5, 6, 1, 'f'], ['r', 10.25, 10, 3.5, 10, 1, 'f'], ['r', 16, 6, 3.5, 14, 1, 's']],
  nivel_3: [['r', 4.5, 14, 3.5, 6, 1, 'f'], ['r', 10.25, 10, 3.5, 10, 1, 'f'], ['r', 16, 6, 3.5, 14, 1, 'f']],

  // ----- Insignias y objetivos
  bandera: [['p', 'M6 21 L6 4', 's'], ['p', 'M6 5 L18 5 L15 9 L18 13 L6 13 Z', 'f']],
  check: [['c', 12, 12, 9, 's'], ['p', 'M7.8 12.3 L10.7 15.2 L16.3 9.2', 's']],
  llama: [['p', LLAMA.ext, 's'], ['p', LLAMA.int, 'f']],
  calendario: [['r', 3.5, 5, 17, 15.5, 3, 's'], ['p', 'M3.5 10 L20.5 10', 's'], ['p', 'M8 3 L8 6.5', 's'], ['p', 'M16 3 L16 6.5', 's'], ['c', 12, 15, 1.3, 'f']],
  copa: [['p', 'M7 4 L17 4 L17 10 C17 13 14.8 15 12 15 C9.2 15 7 13 7 10 Z', 's'], ['p', 'M7 6 L4 6 C4 9 5.5 10.5 7.5 10.8', 's'], ['p', 'M17 6 L20 6 C20 9 18.5 10.5 16.5 10.8', 's'], ['p', 'M12 15 L12 18.5', 's'], ['p', 'M8 20.5 L16 20.5', 's']],
  rayo: [['p', 'M13.5 2.5 L5 13.5 L11 13.5 L10 21.5 L19 10 L13 10 Z', 'f']],
  diana: [['c', 12, 12, 9, 's'], ['c', 12, 12, 5, 's'], ['c', 12, 12, 1.4, 'f']],
  medalla: [['c', 12, 9, 5.5, 's'], ['c', 12, 9, 1.6, 'f'], ['p', 'M9 14 L7 21 L12 18.5 L17 21 L15 14', 's']],
  estrella: [['p', estrella, 'f']],

  // ----- Menú y usuario
  usuario: [['c', 12, 8, 3.6, 's'], ['p', 'M4.5 20 C4.5 15.5 8 13.5 12 13.5 C16 13.5 19.5 15.5 19.5 20', 's']],
  engranaje: [['c', 12, 12, 6, 's'], ['c', 12, 12, 2.4, 's'], ...dientes],
  salir: [['p', 'M10 4 L5 4 L5 20 L10 20', 's'], ['p', 'M9.5 12 L20 12', 's'], ['p', 'M16 8 L20 12 L16 16', 's']],
  texto: [['p', 'M5 7 L19 7', 's'], ['p', 'M5 12 L19 12', 's'], ['p', 'M5 17 L13 17', 's']],
}

// Mapeo directo para cada ID de EQUIPOS
export const EQUIPOS_GLIFOS = {
  ninguno: BASE.usuario,
  soga: BASE.soga,
  mancuernas: BASE.mancuerna,
  barra: BASE.barra_pesas,
  maquina: BASE.maquina_gym,
  bici: BASE.bici,
  pileta: BASE.olas,
  cancha: BASE.cancha_dep,
  banda: BASE.banda_elastica,
  otro: BASE.engranaje,
}

// Mapeo directo para cada ID de ejercicio en FILAS (revisado uno por uno)
export const EJERCICIOS_GLIFOS = {
  // Cardio
  caminar_suave: BASE.caminante,
  caminar_rapido: BASE.caminante,
  caminar_cuesta: BASE.montana,
  caminar_perro: BASE.caminante,
  trote_suave: BASE.corredor,
  correr_medio: BASE.corredor,
  correr_rapido: BASE.corredor,
  intervalos: BASE.rayo,
  soga_lenta: BASE.soga,
  soga_media: BASE.soga,
  soga_rapida: BASE.soga,
  tijera: BASE.burpee,
  rodillas_altas: BASE.corredor,
  escaladores: BASE.escalador,
  burpees: BASE.burpee,
  hiit: BASE.llama,
  circuito: BASE.engranaje,
  bici_suave: BASE.bici,
  bici_media: BASE.bici,
  bici_fuerte: BASE.bici,
  bici_fija: BASE.bici,
  eliptico: BASE.corredor,
  remo_maquina: BASE.nadador,
  escaladora: BASE.step_plataforma,
  escaleras: BASE.step_plataforma,
  step: BASE.step_plataforma,

  // Cuerpo libre
  sentadillas: BASE.sentadilla,
  sentadilla_salto: BASE.sentadilla,
  sentadilla_bulgara: BASE.sentadilla,
  estocadas: BASE.estiramiento_pose,
  flexiones: BASE.flexion,
  flexiones_rodillas: BASE.flexion,
  flexiones_pica: BASE.flexion,
  fondos_silla: BASE.fondos_triceps,
  dominadas: BASE.dominada_barra,
  puentes_gluteos: BASE.puente_cadera,
  patada_gluteo: BASE.cuadrupedia_patada,
  elevacion_talones: BASE.caminante,
  sentadilla_pared: BASE.sentadilla_pared_pose,
  salto_cajon: BASE.cajon_salto,

  // Abdominales y core
  plancha: BASE.plancha,
  plancha_lateral: BASE.plancha,
  hollow: BASE.elevacion_piernas_pose,
  bicho_muerto: BASE.dead_bug,
  bird_dog: BASE.bird_dog_pose,
  superman: BASE.superman_pose,
  crunch: BASE.crunch_pose,
  elevacion_piernas: BASE.elevacion_piernas_pose,
  bicicleta_abd: BASE.dead_bug,
  russian_twist: BASE.crunch_pose,
  rueda_abd: BASE.rueda_pose,

  // Pesas y máquinas
  press_banca: BASE.barra_pesas,
  sentadilla_barra: BASE.sentadilla,
  peso_muerto: BASE.barra_pesas,
  peso_muerto_rumano: BASE.kettlebell_swing_pose,
  hip_thrust: BASE.hip_thrust_pose,
  sentadilla_goblet: BASE.sentadilla,
  press_militar: BASE.mancuerna,
  remo_mancuerna: BASE.mancuerna,
  curl_biceps: BASE.mancuerna,
  triceps_extension: BASE.mancuerna,
  elevaciones_laterales: BASE.mancuerna,
  prensa: BASE.maquina_gym,
  jalon: BASE.maquina_gym,
  press_pecho_maquina: BASE.maquina_gym,
  kettlebell_swing: BASE.kettlebell_swing_pose,
  paseo_granjero: BASE.caminante,
  remo_banda: BASE.banda_elastica,

  // Movilidad y yoga
  tobillos: BASE.estiramiento_pose,
  cadera_movilidad: BASE.estiramiento_pose,
  hombros_movilidad: BASE.yoga,
  gato_vaca: BASE.gato_vaca_pose,
  estiramiento: BASE.estiramiento_pose,
  foam_roller: BASE.foam_roller_pose,
  yoga_suave: BASE.yoga,
  yoga_vinyasa: BASE.yoga,
  saludo_sol: BASE.yoga,
  pilates: BASE.yoga,
  tai_chi: BASE.yoga,
  respiracion: BASE.yoga,

  // Deportes de equipo
  futbol: BASE.pelota,
  futbol_comp: BASE.pelota,
  futsal: BASE.pelota,
  basquet: BASE.pelota,
  voley: BASE.pelota,
  voley_playa: BASE.pelota,
  handball: BASE.pelota,
  hockey_cesped: BASE.pelota,
  rugby: BASE.pelota,
  beisbol: BASE.pelota,
  ultimate: BASE.pelota,

  // Raqueta
  tenis_single: BASE.raqueta,
  tenis_dobles: BASE.raqueta,
  padel: BASE.raqueta,
  squash: BASE.raqueta,
  ping_pong: BASE.raqueta,
  badminton: BASE.raqueta,
  pickleball: BASE.raqueta,

  // Combate
  boxeo_bolsa: BASE.guante,
  boxeo_sombra: BASE.guante,
  boxeo_sparring: BASE.guante,
  kickboxing: BASE.guante,
  muay_thai: BASE.guante,
  karate: BASE.guante,
  judo: BASE.guante,
  bjj: BASE.guante,
  lucha: BASE.guante,
  artes_marciales_suave: BASE.guante,

  // Agua
  nat_suave: BASE.nadador,
  nat_intensa: BASE.nadador,
  nat_pecho: BASE.nadador,
  nat_espalda: BASE.nadador,
  nat_mariposa: BASE.nadador,
  aquagym: BASE.olas,
  camina_agua: BASE.olas,
  waterpolo: BASE.nadador,
  kayak: BASE.olas,
  remo_agua: BASE.olas,
  sup: BASE.olas,
  surf: BASE.olas,
  snorkel: BASE.nadador,

  // Aire libre
  senderismo: BASE.montana,
  trekking_mochila: BASE.montana,
  trail: BASE.corredor,
  caminata_nordica: BASE.caminante,
  escalada: BASE.montana,
  mtb: BASE.bici,
  patin: BASE.patin_tabla,
  skate: BASE.patin_tabla,
  golf: BASE.golf_pose,
  equitacion: BASE.montana,
  esqui: BASE.descenso_nieve,
  snowboard: BASE.descenso_nieve,

  // Baile
  baile_libre: BASE.nota,
  zumba: BASE.nota,
  salsa: BASE.nota,
  folclore: BASE.nota,
  hiphop: BASE.nota,
  aerobics: BASE.nota,
  step_aerobico: BASE.step_plataforma,
  ballet: BASE.nota,
  tango: BASE.nota,
}

// Cada categoría usa uno de los íconos de arriba (incluye todas las 11 categorías)
export const GLIFOS = {
  ...BASE,
  cardio: BASE.corredor,
  calistenia: BASE.flexion,
  core: BASE.dead_bug,
  pesas: BASE.mancuerna,
  movilidad: BASE.estiramiento_pose,
  equipo: BASE.pelota,
  raqueta: BASE.raqueta,
  combate: BASE.guante,
  agua: BASE.olas,
  aire: BASE.montana,
  baile: BASE.nota,
}

// Helper unificado para resolver el glifo de cualquier entidad del catálogo o JSON de rutinas
export function obtenerGlifo(tipo, clave) {
  if (tipo === 'ejercicio') return EJERCICIOS_GLIFOS[clave] || GLIFOS[clave] || BASE.mancuerna
  if (tipo === 'equipo') return EQUIPOS_GLIFOS[clave] || BASE.engranaje
  if (tipo === 'nivel') {
    if (clave === 1 || clave === 'principiante' || clave === 'senior_o_rehab') return BASE.nivel_1
    if (clave === 2 || clave === 'intermedio') return BASE.nivel_2
    return BASE.nivel_3
  }
  if (tipo === 'objetivo') {
    if (clave === 'hipertrofia') return BASE.mancuerna
    if (clave === 'perdida_grasa') return BASE.llama
    if (clave === 'fuerza') return BASE.copa
    return BASE.diana
  }
  if (tipo === 'tiempo') return BASE.reloj_tiempo
  return GLIFOS[clave] || BASE.estrella
}