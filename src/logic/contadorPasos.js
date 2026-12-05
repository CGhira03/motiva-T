// Contador de pasos con el acelerómetro del celular (solo funciona con la app abierta y la pantalla encendida).
// Detecta los picos de aceleración de cada paso y recién empieza a contar cuando hay 3 pasos seguidos,
// así un movimiento suelto del celular no suma pasos.

const INTERVALO_MIN = 280 // ms entre pasos (hasta unos 3,5 pasos por segundo)
const SECUENCIA_MAX = 1600 // ms: si pasa más tiempo, se reinicia la secuencia
const UMBRAL_MIN = 1.0 // m/s²: por debajo es ruido

export function crearContador() {
  let gravedad = null
  let tPrev = null
  const ventana = []
  let envolvente = 0
  let alto = false
  let ultimoPaso = -1e9
  let ultimoCandidato = -1e9
  let secuencia = 0
  let pasos = 0

  return {
    get pasos() { return pasos },
    reiniciar() { gravedad = null; tPrev = null; ventana.length = 0; envolvente = 0; alto = false; ultimoPaso = -1e9; ultimoCandidato = -1e9; secuencia = 0; pasos = 0 },
    // t en milisegundos; x, y, z en m/s² (con gravedad)
    procesar(t, x, y, z) {
      const m = Math.hypot(x, y, z)
      const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0.001, (t - tPrev) / 1000))
      tPrev = t
      gravedad = gravedad === null ? m : gravedad + (dt / (1 + dt)) * (m - gravedad)
      ventana.push(m - gravedad)
      if (ventana.length > 3) ventana.shift()
      const s = ventana.reduce((a, b) => a + b, 0) / ventana.length
      envolvente = Math.max(Math.abs(s), envolvente * 0.998)
      const umbral = Math.max(UMBRAL_MIN, 0.45 * envolvente)
      if (!alto && s > umbral && t - ultimoPaso >= INTERVALO_MIN) {
        alto = true
        ultimoPaso = t
        secuencia = t - ultimoCandidato <= SECUENCIA_MAX ? secuencia + 1 : 1
        ultimoCandidato = t
        if (secuencia === 3) pasos += 3
        else if (secuencia > 3) pasos += 1
      } else if (alto && s < umbral * 0.4) {
        alto = false
      }
      return pasos
    },
  }
}