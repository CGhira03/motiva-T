import Salidas from './Salidas.jsx'

const num = (v) => Math.round(v).toLocaleString('es-AR')

export default function PasosProgreso({ resumen, meta, actividades, onBorrar }) {
  return (
    <div className="tarjeta">
      <h3>Pasos y recorridos</h3>
      <div className="stats">
        <div className="stat"><b>{num(resumen.total)}</b><span>pasos en total</span></div>
        <div className="stat"><b>{resumen.diasMeta}</b><span>días de meta</span></div>
        <div className="stat"><b>{resumen.mejorRacha}</b><span>mejor racha</span></div>
      </div>
      <p className="suave chico">
        Meta diaria: {num(meta)} pasos · {resumen.totalKm.toLocaleString('es-AR')} km recorridos con GPS.
      </p>
      <h3 style={{ marginTop: 14 }}>Últimas salidas</h3>
      <Salidas actividades={actividades} onBorrar={onBorrar} />
    </div>
  )
}