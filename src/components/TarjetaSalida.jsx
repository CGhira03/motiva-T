import RutaMini from './RutaMini.jsx'
import { formatoDuracion, formatoKm, ritmoMinKm } from '../logic/gps'

export default function TarjetaSalida({ s }) {
  return (
    <div className="tarjeta salida-tarjeta">
      <RutaMini ruta={s.ruta} tam={72} />
      <div className="salida-datos">
        <b>{s.nombre}</b>
        <span>{formatoKm(s.metros)} km · {formatoDuracion(s.segundos)} · {ritmoMinKm(s.metros, s.segundos)} min/km</span>
        <small>
          {s.pasos.toLocaleString('es-AR')} pasos {s.pasosFuente === 'sensor' ? '(sensor)' : '(estimados)'} · ~{s.kcal} kcal
        </small>
      </div>
    </div>
  )
}