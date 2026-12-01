import { LLAMA } from '../data/glifos'

// Llama animada de la racha. Apagada (gris y quieta) cuando la racha es 0.
export function Llama({ encendida = true, tam = 26 }) {
  return (
    <svg className={`llama ${encendida ? '' : 'apagada'}`} viewBox="0 0 24 24" width={tam} height={tam} aria-hidden="true">
      <path className="ext" d={LLAMA.ext} />
      <path className="int" d={LLAMA.int} />
    </svg>
  )
}

// Medalla de racha para la cabecera: llama + cantidad de días
export default function Racha({ dias, onClick }) {
  const encendida = dias > 0
  return (
    <button
      className={`racha ${encendida ? 'on' : ''}`}
      onClick={onClick}
      aria-label={`Racha de ${dias} ${dias === 1 ? 'día' : 'días'}. Ver mi progreso`}
    >
      <Llama encendida={encendida} />
      <b>{dias}</b>
    </button>
  )
}