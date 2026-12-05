// Cálculos del GPS: distancia, filtrado de puntos, ruta comprimida, ritmo, pasos y calorías.

const R = 6371000
const rad = (g) => (g * Math.PI) / 180

export function haversine(a, b) {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export const MAX_PRECISION = 35 // m: se ignoran los puntos con peor precisión
export const MAX_VELOCIDAD = 12 // m/s: más rápido que eso es un salto falso del GPS
export const MIN_MOVIMIENTO = 3 // m: por debajo es el "temblor" del GPS estando quieto

export const nuevoRastro = () => ({ puntos: [], ultimo: null, metros: 0, filtro: null })

// Suaviza las posiciones del GPS (filtro de Kalman): cada lectura se mezcla con la anterior
// según qué tan precisa es, así el "temblor" no se suma como distancia recorrida.
const RUIDO_PROCESO = 3 // m/s: cuánto puede moverse una persona entre lecturas
function suavizar(rastro, p, acc) {
  const f = rastro.filtro
  if (!f) {
    rastro.filtro = { lat: p.lat, lng: p.lng, varianza: acc * acc, t: p.t }
    return { lat: p.lat, lng: p.lng, sigma: acc }
  }
  const dt = (p.t - f.t) / 1000
  if (dt > 0) {
    f.varianza += dt * RUIDO_PROCESO * RUIDO_PROCESO
    f.t = p.t
  }
  const k = f.varianza / (f.varianza + acc * acc)
  f.lat += k * (p.lat - f.lat)
  f.lng += k * (p.lng - f.lng)
  f.varianza = (1 - k) * f.varianza
  return { lat: f.lat, lng: f.lng, sigma: Math.sqrt(f.varianza) }
}

// Suma un punto al rastro si es confiable. Devuelve true si lo aceptó.
export function agregarPunto(rastro, p) {
  const acc = Math.max(p.acc ?? 20, 1)
  if (acc > MAX_PRECISION) return false
  const s = suavizar(rastro, p, acc)
  const punto = { lat: s.lat, lng: s.lng, t: p.t, acc: s.sigma }
  if (!rastro.ultimo) {
    rastro.puntos.push(punto)
    rastro.ultimo = punto
    return true
  }
  const d = haversine(rastro.ultimo, punto)
  const dt = (punto.t - rastro.ultimo.t) / 1000
  if (dt <= 0) return false
  if (d / dt > MAX_VELOCIDAD) return false
  // Un movimiento menor que el error del GPS no se distingue del "temblor": se espera a alejarse de verdad
  if (d < Math.max(MIN_MOVIMIENTO, Math.min(s.sigma, 25))) return false
  rastro.puntos.push(punto)
  rastro.ultimo = punto
  rastro.metros += d
  return true
}

// Al reanudar tras una pausa no se cuenta el tramo que hubo en el medio
export const reanudarRastro = (rastro) => { rastro.ultimo = null; rastro.filtro = null }

// ---------- Ritmo, tiempo ----------
export function ritmoMinKm(metros, segundos) {
  if (metros < 50 || segundos <= 0) return '–'
  const spk = segundos / (metros / 1000)
  if (spk > 3600) return '–'
  let m = Math.floor(spk / 60)
  let s = Math.round(spk % 60)
  if (s === 60) { m += 1; s = 0 }
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatoDuracion(seg) {
  seg = Math.max(0, Math.round(seg))
  const h = Math.floor(seg / 3600)
  const m = Math.floor((seg % 3600) / 60)
  const s = seg % 60
  const dos = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`
}

export const formatoKm = (metros) => (metros / 1000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ---------- Pasos estimados a partir de la distancia ----------
// Largo de paso como proporción de la altura (aproximado): caminando 0,415, trotando 0,60, corriendo 0,70
const ZANCADA = { caminata: 0.415, trote: 0.6, carrera: 0.7 }
export const largoDePaso = (tipo, alturaCm) => ((alturaCm || 165) / 100) * (ZANCADA[tipo] ?? 0.415)
export const pasosEstimados = (metros, tipo, alturaCm) => Math.round(metros / largoDePaso(tipo, alturaCm))

// ---------- Calorías según la velocidad (MET del Compendio de Actividades Físicas, aproximados) ----------
const CAMINAR = [[0, 2.5], [3.2, 2.8], [4.0, 3.5], [4.8, 4.3], [5.6, 5.0], [6.4, 6.3]]
const CORRER = [[6.4, 6.0], [8.0, 8.3], [9.7, 9.8], [11.3, 11.0], [12.9, 12.3], [16.1, 16.0]]
function interpolar(tabla, v) {
  if (v <= tabla[0][0]) return tabla[0][1]
  for (let i = 1; i < tabla.length; i++) {
    if (v <= tabla[i][0]) {
      const [x0, y0] = tabla[i - 1]
      const [x1, y1] = tabla[i]
      return y0 + ((y1 - y0) * (v - x0)) / (x1 - x0)
    }
  }
  return tabla.at(-1)[1]
}
export function kcalSalida(metros, segundos, tipo, kg = 70) {
  if (segundos <= 0) return 0
  const kmh = metros / 1000 / (segundos / 3600)
  const met = tipo === 'caminata' || kmh < 6.4 ? interpolar(CAMINAR, kmh) : interpolar(CORRER, kmh)
  return Math.round((met * kg * segundos) / 3600)
}

// ---------- Ruta comprimida ----------
// Douglas-Peucker: saca los puntos que no cambian la forma de la ruta (tolerancia en metros)
export function simplificar(puntos, tol = 4) {
  if (puntos.length < 3) return puntos.slice()
  const lat0 = puntos[0].lat
  const kx = Math.cos(rad(lat0)) * 111320
  const ky = 110540
  const xy = puntos.map((p) => [(p.lng - puntos[0].lng) * kx, (p.lat - lat0) * ky])
  const dist = (i, a, b) => {
    const [x, y] = xy[i]
    const [x1, y1] = xy[a]
    const [x2, y2] = xy[b]
    const dx = x2 - x1
    const dy = y2 - y1
    const l2 = dx * dx + dy * dy
    const t = l2 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2)) : 0
    return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
  }
  const queda = new Array(puntos.length).fill(false)
  queda[0] = queda[puntos.length - 1] = true
  const pila = [[0, puntos.length - 1]]
  while (pila.length) {
    const [a, b] = pila.pop()
    let max = 0
    let idx = -1
    for (let i = a + 1; i < b; i++) {
      const d = dist(i, a, b)
      if (d > max) { max = d; idx = i }
    }
    if (idx !== -1 && max > tol) {
      queda[idx] = true
      pila.push([a, idx], [idx, b])
    }
  }
  return puntos.filter((_, i) => queda[i])
}

// Formato "polyline" (el de los mapas): una cadena de texto corta, ideal para guardar en Firestore
const codificar = (n) => {
  let v = Math.round(n * 1e5)
  v = v < 0 ? ~(v << 1) : v << 1
  let s = ''
  while (v >= 0x20) {
    s += String.fromCharCode((0x20 | (v & 0x1f)) + 63)
    v >>= 5
  }
  return s + String.fromCharCode(v + 63)
}
export function codificarRuta(puntos) {
  let lat = 0
  let lng = 0
  let s = ''
  for (const p of puntos) {
    const la = Math.round(p.lat * 1e5)
    const lo = Math.round(p.lng * 1e5)
    s += codificar((la - lat) / 1e5) + codificar((lo - lng) / 1e5)
    lat = la
    lng = lo
  }
  return s
}
export function decodificarRuta(texto) {
  const pts = []
  let i = 0
  let lat = 0
  let lng = 0
  const leer = () => {
    let r = 0
    let shift = 0
    let b
    do {
      b = texto.charCodeAt(i++) - 63
      r |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    return r & 1 ? ~(r >> 1) : r >> 1
  }
  while (i < texto.length) {
    lat += leer()
    lng += leer()
    pts.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }
  return pts
}