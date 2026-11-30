export function calcularInsignias({ hechos, completos, mejor, semanas }) {
  const semanaPerfecta = semanas.some(
    (s) => s.total > 0 && s.pct === 1 && s.dias.every((d) => !d.futuro),
  )
  const def = (id, icono, nombre, detalle, valor, meta) => ({
    id, icono, nombre, detalle, valor, meta, ganada: valor >= meta,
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
  ]
}