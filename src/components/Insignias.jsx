export default function Insignias({ lista }) {
  const ganadas = lista.filter((i) => i.ganada).length
  return (
    <div className="tarjeta">
      <h3>Insignias ({ganadas} de {lista.length})</h3>
      <div className="insignias">
        {lista.map((i) => (
          <div key={i.id} className={`insignia ${i.ganada ? 'ganada' : ''}`}>
            <span className="medalla" aria-hidden="true">{i.ganada ? '★' : '○'}</span>
            <b>{i.nombre}</b>
            <small>{i.ganada ? 'Conseguida' : i.detalle}</small>
          </div>
        ))}
      </div>
    </div>
  )
}