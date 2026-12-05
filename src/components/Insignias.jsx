import { IconoInsignia } from './Icono.jsx'

export default function Insignias({ lista }) {
  const ganadas = lista.filter((i) => i.ganada).length
  return (
    <>
      <div className="tarjeta logros-resumen">
        <div>
          <b>{ganadas} de {lista.length}</b>
          <span className="suave"> insignias conseguidas</span>
        </div>
        <div className="barra-fina" aria-hidden="true">
          <i style={{ width: `${(ganadas / lista.length) * 100}%` }} />
        </div>
      </div>

      <div className="logros">
        {lista.map((i) => (
          <div key={i.id} className={`logro ${i.ganada ? 'ganada' : ''}`}>
            <span className="medalla" aria-hidden="true"><IconoInsignia i={i} tam={40} /></span>
            <b>{i.nombre}</b>
            <small>{i.ganada ? '¡Conseguida!' : i.detalle}</small>
            {!i.ganada && (
              <>
                <div className="barra-fina" aria-hidden="true">
                  <i style={{ width: `${(Math.min(i.valor, i.meta) / i.meta) * 100}%` }} />
                </div>
                {i.meta > 1 && <small className="logro-num">{Math.min(i.valor, i.meta).toLocaleString('es-AR')} / {i.meta.toLocaleString('es-AR')}</small>}
              </>
            )}
          </div>
        ))}
      </div>
    </>
  )
}