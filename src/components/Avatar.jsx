export default function Avatar({ foto, nombre, tam = 40 }) {
  if (foto) return <img className="avatar" src={foto} alt="" width={tam} height={tam} />
  const inicial = (nombre || '?').trim().charAt(0).toUpperCase() || '?'
  return (
    <span className="avatar sin" style={{ width: tam, height: tam, fontSize: tam * 0.45 }} aria-hidden="true">
      {inicial}
    </span>
  )
}