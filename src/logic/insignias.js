export function calcularInsignias({ hechos, completos, mejor, semanas, pasos = {} }) {
  const semanaPerfecta = semanas.some(
    (s) => s.total > 0 && s.pct === 1 && s.dias.every((d) => !d.futuro),
  )
  const p = { maxDia: 0, total: 0, diasMeta: 0, mejorRacha: 0, totalKm: 0, mejorSalidaKm: 0, ...pasos }
  const def = (id, icono, nombre, detalle, valor, meta) => ({
    id, icono, nombre, detalle, valor: Math.round(valor * 10) / 10, meta, ganada: valor >= meta,
  })
  return [
    def('primero', '👟', 'Primer paso', 'Completá tu primer ejercicio', hechos, 1),
    def('dia', '✅', 'Día completo', 'Hacé todos los ejercicios de un día', completos, 1),
    def('r3', '🔥', 'Tres seguidos', 'Racha de 3 días', mejor, 3),
    def('r7', '📅', 'Semana entera', 'Racha de 7 días', mejor, 7),
    def('sp', '🏆', 'Semana perfecta', 'Una semana al 100%', semanaPerfecta ? 1 : 0, 1),
    def('r14', '💪', 'Dos semanas', 'Racha de 14 días', mejor, 14),
    def('b50', '🎯', '50 ejercicios', 'Hacé 50 ejercicios', hechos, 50),
    def('b100', '💯', '100 ejercicios', 'Hacé 100 ejercicios', hechos, 100),
    def('r30', '🌟', 'Hábito de 30 días', 'Racha de 30 días', mejor, 30),
    // Pasos y recorridos
    def('pasos1', '👣', 'Primeros pasos', 'Registrá 1.000 pasos en un día', p.maxDia, 1000),
    def('pmeta', '🚩', 'Meta de pasos', 'Cumplí tu meta diaria de pasos', p.diasMeta, 1),
    def('pr3', '👟', 'Constante al caminar', '3 días seguidos cumpliendo la meta', p.mejorRacha, 3),
    def('pr7', '📅', 'Semana de pasos', '7 días seguidos cumpliendo la meta', p.mejorRacha, 7),
    def('p10k', '⚡', '10.000 en un día', 'Llegá a 10.000 pasos en un día', p.maxDia, 10000),
    def('ptot', '🏅', '100.000 pasos', 'Sumá 100.000 pasos en total', p.total, 100000),
    def('km1', '📍', 'Primer kilómetro', 'Recorré 1 km en una salida con GPS', p.mejorSalidaKm, 1),
    def('km5', '🗺️', '5 km en una salida', 'Recorré 5 km en una salida con GPS', p.mejorSalidaKm, 5),
    def('km10', '🏆', '10 km en una salida', 'Recorré 10 km en una salida con GPS', p.mejorSalidaKm, 10),
    def('kmtot', '⭐', '100 km recorridos', 'Sumá 100 km con el GPS', p.totalKm, 100),
  ]
}