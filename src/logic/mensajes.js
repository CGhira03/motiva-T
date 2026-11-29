export function mensajeDelDia(porcentaje, racha) {
  if (porcentaje === null) return 'Hoy toca descansar. Recuperar también es entrenar.'
  if (porcentaje === 1)
    return racha >= 3 ? `Día completo. ${racha} días seguidos, no lo cortes.` : 'Día completo. Así se construye el hábito.'
  if (porcentaje > 0) return 'Ya arrancaste, lo más difícil está hecho. Terminá el resto.'
  return racha > 0
    ? `Llevás ${racha} día${racha > 1 ? 's' : ''} seguido${racha > 1 ? 's' : ''}. Hoy sumás uno más.`
    : 'Salí a la calle: el primer bloque son solo 5 minutos.'
}
const HITOS = [
  [3, '3 días seguidos'],
  [7, 'una semana entera sin cortar'],
  [14, 'dos semanas seguidas'],
  [30, '30 días: ya es un hábito'],
]

export function proximoHito(racha) {
  const h = HITOS.find(([dias]) => dias > racha)
  return h ? { faltan: h[0] - racha, texto: h[1] } : null
}