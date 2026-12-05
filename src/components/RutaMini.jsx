import { decodificarRuta } from '../logic/gps'
import { Icono } from './Icono.jsx'

const r1 = (n) => Math.round(n * 10) / 10

// Dibujito de la ruta (sin mapa de fondo, funciona sin conexión)
export default function RutaMini({ ruta, tam = 60 }) {
  const pts = ruta ? decodificarRuta(ruta) : []
  if (pts.length < 2) {
    return <div className="ruta-mini vacia" style={{ width: tam, height: tam }}><Icono n="ruta" tam={tam * 0.5} /></div>
  }
  const kx = Math.cos((pts[0].lat * Math.PI) / 180)
  const xy = pts.map((p) => [p.lng * kx, -p.lat])
  const xs = xy.map((p) => p[0])
  const ys = xy.map((p) => p[1])
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const w = Math.max(...xs) - minX || 1e-6
  const h = Math.max(...ys) - minY || 1e-6
  const esc = 80 / Math.max(w, h)
  const ox = (100 - w * esc) / 2
  const oy = (100 - h * esc) / 2
  const q = xy.map(([x, y]) => [r1((x - minX) * esc + ox), r1((y - minY) * esc + oy)])
  return (
    <svg className="ruta-mini" viewBox="0 0 100 100" width={tam} height={tam} aria-hidden="true">
      <path d={q.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={q[0][0]} cy={q[0][1]} r="5" fill="#5be3a8" />
      <circle cx={q.at(-1)[0]} cy={q.at(-1)[1]} r="5" fill="#ffc83d" />
    </svg>
  )
}