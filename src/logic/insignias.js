export function calcularInsignias({ hechos, completos, mejor, semanas }) {
  const semanaPerfecta = semanas.some(
    (s) => s.total > 0 && s.pct === 1 && s.dias.every((d) => !d.futuro),
  )
  return [
    { id: 'primero', nombre: 'Primer paso', detalle: 'Completá tu primer bloque', ganada: hechos >= 1 },
    { id: 'dia', nombre: 'Día completo', detalle: 'Hacé todos los bloques de un día', ganada: completos >= 1 },
    { id: 'r3', nombre: 'Tres seguidos', detalle: 'Racha de 3 días', ganada: mejor >= 3 },
    { id: 'r7', nombre: 'Semana entera', detalle: 'Racha de 7 días', ganada: mejor >= 7 },
    { id: 'sp', nombre: 'Semana perfecta', detalle: 'Una semana al 100%', ganada: semanaPerfecta },
    { id: 'r14', nombre: 'Dos semanas', detalle: 'Racha de 14 días', ganada: mejor >= 14 },
    { id: 'b50', nombre: '50 bloques', detalle: '50 bloques hechos', ganada: hechos >= 50 },
    { id: 'b100', nombre: '100 bloques', detalle: '100 bloques hechos', ganada: hechos >= 100 },
    { id: 'r30', nombre: 'Hábito de 30 días', detalle: 'Racha de 30 días', ganada: mejor >= 30 },
  ]
}