import { useMemo, useState } from 'react'
import { CATEGORIAS, EJERCICIOS } from '../data/ejercicios'
import { bloqueNuevo, caloriasBloque, textoDeBloque } from '../logic/catalogo'
import { IconoCategoria, IconoEjercicio } from './Icono.jsx'

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function SelectorEjercicio({ kg, onElegir, onCerrar }) {
  const [texto, setTexto] = useState('')
  const [cat, setCat] = useState('todas')

  const lista = useMemo(() => {
    const q = norm(texto.trim())
    return EJERCICIOS.filter(
      (e) => (cat === 'todas' || e.cat === cat) && (!q || norm(e.nombre).includes(q)),
    )
  }, [texto, cat])

  return (
    <div className="selector" role="dialog" aria-modal="true" aria-label="Catálogo de ejercicios">
      <div className="selector-cab">
        <input
          type="search"
          placeholder="Buscar: soga, fútbol, yoga…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button className="boton-link chico" onClick={onCerrar}>Cerrar</button>
      </div>

      <div className="cats" role="group" aria-label="Categorías">
        <button className={`chip ${cat === 'todas' ? 'sel' : ''}`} aria-pressed={cat === 'todas'} onClick={() => setCat('todas')}>
          Todas
        </button>
        {CATEGORIAS.map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? 'sel' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            <IconoCategoria c={c} tam={16} /> {c.nombre}
          </button>
        ))}
      </div>

      <div className="selector-lista">
        {lista.map((e) => {
          const b = bloqueNuevo(e)
          return (
            <button key={e.id} className="ej-item" onClick={() => onElegir(e)}>
              <span className="ej-icono" aria-hidden="true"><IconoEjercicio e={e} tam={26} /></span>
              <span className="ej-datos">
                <b>{e.nombre}</b>
                <small>{textoDeBloque(b)} · ~{caloriasBloque(b, kg)} kcal</small>
              </span>
            </button>
          )
        })}
        {lista.length === 0 && (
          <p className="suave centrado">No encontramos nada. Probá con otra palabra.</p>
        )}
      </div>
    </div>
  )
}