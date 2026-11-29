export const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const parseYmd = (s) => {
  const [a, b, c] = s.split('-').map(Number)
  return new Date(a, b - 1, c)
}

export const sumarDias = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

// Lunes = 0 ... Domingo = 6
export const diaSemana = (d) => (d.getDay() + 6) % 7

export const hoy = () => {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

export const numeroSemana = (d, inicio) =>
  Math.max(1, Math.floor(Math.round((d - parseYmd(inicio)) / 864e5) / 7) + 1)