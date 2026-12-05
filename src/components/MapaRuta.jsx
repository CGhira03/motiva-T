import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Mapa en vivo: dibuja el recorrido a medida que llegan puntos del GPS
export default function MapaRuta({ rastreo, visible }) {
  const div = useRef(null)
  const mapa = useRef(null)

  useEffect(() => {
    const m = L.map(div.current, { zoomControl: false }).setView([-31.42, -64.19], 15)
    mapa.current = m
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m)
    const linea = L.polyline([], { color: '#cf9bf2', weight: 5, opacity: 0.95 }).addTo(m)
    const punto = L.circleMarker([0, 0], { radius: 8, color: '#ffffff', weight: 3, fillColor: '#9b4fd1', fillOpacity: 1 })

    const redibujar = () => {
      const pts = rastreo.rastro.current.puntos
      if (!pts.length) return
      const ll = pts.map((p) => [p.lat, p.lng])
      linea.setLatLngs(ll)
      const ultimo = ll[ll.length - 1]
      if (!m.hasLayer(punto)) {
        punto.addTo(m)
        m.setView(ultimo, 17)
      }
      punto.setLatLng(ultimo)
      m.panTo(ultimo)
    }
    rastreo.suscribir(redibujar)
    redibujar()
    return () => {
      rastreo.suscribir(null)
      m.remove()
      mapa.current = null
    }
  }, [])

  useEffect(() => {
    if (visible) setTimeout(() => mapa.current?.invalidateSize(), 80)
  }, [visible])

  return <div ref={div} className="mapa" role="img" aria-label="Mapa con tu recorrido" />
}