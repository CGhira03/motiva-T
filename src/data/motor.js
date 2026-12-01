// Reglas del generador de rutinas. Cada ejercicio se clasifica por patrón de movimiento,
// y se filtra por equipo, nivel, impacto y molestias, como en la lógica de un preparador físico.

export const GRUPOS = {
  rodilla: ['sentadillas', 'sentadilla_goblet', 'sentadilla_barra', 'prensa', 'estocadas', 'sentadilla_bulgara', 'sentadilla_pared'],
  cadera: ['puentes_gluteos', 'peso_muerto_rumano', 'peso_muerto', 'hip_thrust', 'patada_gluteo'],
  empuje_h: ['flexiones_rodillas', 'flexiones_inclinadas', 'flexiones', 'press_mancuernas', 'press_banca', 'press_pecho_maquina', 'fondos_silla'],
  empuje_v: ['press_militar', 'flexiones_pica', 'elevaciones_laterales'],
  traccion_h: ['remo_invertido', 'remo_mancuerna', 'remo_banda'],
  traccion_v: ['jalon', 'dominadas'],
  brazos: ['curl_biceps', 'triceps_extension'],
  core: ['plancha', 'plancha_lateral', 'bicho_muerto', 'bird_dog', 'hollow', 'crunch', 'elevacion_piernas', 'bicicleta_abd', 'russian_twist', 'superman', 'rueda_abd'],
  gemelos: ['elevacion_talones'],
}

// Se descartan para mayores de 50, IMC de 30 o más, o molestias de rodilla
export const ALTO_IMPACTO = [
  'sentadilla_salto', 'salto_cajon', 'burpees', 'tijera', 'rodillas_altas', 'escaladores', 'kettlebell_swing',
  'soga_lenta', 'soga_media', 'soga_rapida', 'correr_medio', 'correr_rapido', 'trote_suave', 'intervalos',
  'trail', 'hiit', 'circuito', 'step_aerobico', 'escaladora', 'escaleras',
]

// Ejercicios que se evitan según la molestia que marque la persona
export const EVITAR = {
  rodilla: ['sentadillas', 'sentadilla_goblet', 'sentadilla_barra', 'sentadilla_bulgara', 'sentadilla_pared', 'estocadas', 'prensa', 'step'],
  lumbar: ['peso_muerto', 'peso_muerto_rumano', 'sentadilla_barra', 'kettlebell_swing', 'rueda_abd', 'russian_twist', 'superman', 'elevacion_piernas'],
  hombro: ['press_militar', 'flexiones_pica', 'fondos_silla', 'dominadas', 'elevaciones_laterales', 'press_banca', 'press_mancuernas', 'press_pecho_maquina', 'flexiones'],
}

export const EQUIPO_PERMITIDO = {
  sin_equipo: ['ninguno'],
  casa_basico: ['ninguno', 'mancuernas', 'banda', 'soga'],
  gimnasio_completo: ['ninguno', 'mancuernas', 'banda', 'soga', 'barra', 'maquina', 'bici', 'otro'],
}
export const EXTRA_CASA = ['fondos_silla'] // con una silla firme alcanza

// Patrones de cada tipo de sesión, en orden de prioridad (se recorta según el tiempo)
export const SESIONES = {
  full: ['rodilla', 'empuje_h', 'cadera', 'traccion_h', 'core', 'empuje_v', 'traccion_v', 'rodilla', 'cadera', 'core', 'empuje_h', 'traccion_h'],
  torso: ['empuje_h', 'traccion_h', 'empuje_v', 'traccion_v', 'brazos', 'brazos', 'core', 'empuje_h', 'traccion_h'],
  pierna: ['rodilla', 'cadera', 'rodilla', 'cadera', 'gemelos', 'core', 'rodilla', 'cadera', 'core'],
  push: ['empuje_h', 'empuje_v', 'empuje_h', 'brazos', 'core', 'empuje_v', 'empuje_h', 'core'],
  pull: ['traccion_v', 'traccion_h', 'traccion_h', 'brazos', 'core', 'traccion_v', 'traccion_h', 'core'],
}
SESIONES.legs = SESIONES.pierna

// Repeticiones máximas razonables para ejercicios exigentes
export const REPS_MAX = { dominadas: 6, flexiones_pica: 8, sentadilla_bulgara: 10 }