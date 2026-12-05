import { useState } from 'react'
import Anillo from '../components/Anillo'
import { hoy, ymd, numeroSemana, sumarDias, parseYmd } from '../logic/fechas'
import { bloquesDelDia, porcentajeDia, racha } from '../logic/progreso'
import { mensajeDelDia } from '../logic/mensajes'
import { PESO_DEFAULT, caloriasBloque, textoDeBloque } from '../logic/catalogo'
import { IconoBloque } from '../components/Icono.jsx'
import { Llama } from '../components/Racha.jsx'
import PasosHoy from '../components/PasosHoy.jsx'

export default function Hoy({ perfil, registros, onCambiar, onIrARutinas, pasos }) {
  const [atras, setAtras] = useState(0)
  const fecha = sumarDias(hoy(), -atras)
  const esHoy = atras === 0
  const puedeAtras = sumarDias(fecha, -1) >= parseYmd(perfil.inicio)

  const clave = ymd(fecha)
  const semana = numeroSemana(fecha, perfil.inicio)
  const bloques = bloquesDelDia(fecha, perfil.plan)
  const hechos = registros[clave] || []
  const pct = porcentajeDia(fecha, perfil.plan, registros)
  const dias = racha(perfil.plan, registros, perfil.inicio)
  const sinPlan = Object.values(perfil.plan).every((d) => !d || d.length === 0)

  const kg = perfil.pesoKg || PESO_DEFAULT
  const kcalTotal = bloques.reduce((s, b) => s + caloriasBloque(b, kg, semana), 0)
  const kcalHechas = bloques.reduce((s, b, i) => s + (hechos.includes(i) ? caloriasBloque(b, kg, semana) : 0), 0)

  function alternar(i) {
    const nuevos = hechos.includes(i) ? hechos.filter((x) => x !== i) : [...hechos, i]
    onCambiar(clave, nuevos)
  }

  return (
    <>
      <div className="selector-dia">
        <button className="boton-link chico" disabled={!puedeAtras} onClick={() => setAtras(atras + 1)}>
          ‹ Anterior
        </button>
        <h2 className="fecha">
          {fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>
        <button className="boton-link chico" disabled={esHoy} onClick={() => setAtras(atras - 1)}>
          Siguiente ›
        </button>
      </div>
      <p className="suave centrado">
        {perfil.nombre ? `Hola, ${perfil.nombre} · ` : ''}Semana {semana}
        {perfil.horario ? ` · ⏰ ${perfil.horario}` : ''}
        {!esHoy && ' · estás viendo un día anterior'}
      </p>

      <div className="tarjeta heroe">
        <Anillo porcentaje={pct} />
        <div>
          <div className="mensaje">
            {esHoy
              ? mensajeDelDia(pct, dias)
              : pct === null ? 'Día de descanso.' : `Ese día hiciste el ${Math.round(pct * 100)}%.`}
          </div>
          <div className={`racha-lin ${dias > 0 ? 'on' : ''}`}>
            <Llama tam={20} encendida={dias > 0} />
            {dias} día{dias === 1 ? '' : 's'} de racha
          </div>
          {kcalTotal > 0 && <div className="suave">~{kcalHechas} de ~{kcalTotal} kcal</div>}
        </div>
      </div>

      {pasos && <PasosHoy fecha={clave} esHoy={esHoy} pasos={pasos} />}

      {sinPlan ? (
        <div className="tarjeta vacio">
          <h3>Armá tu primera rutina</h3>
          <p className="suave">Todavía no tenés ejercicios cargados. Respondé unas preguntas y te ofrecemos opciones, o armala vos día por día.</p>
          <button className="boton" onClick={onIrARutinas}>Crear mi rutina</button>
        </div>
      ) : (
        bloques.length === 0 && <p className="suave centrado">No hay ejercicios para este día.</p>
      )}

      {bloques.map((b, i) => {
        const listo = hechos.includes(i)
        const k = caloriasBloque(b, kg, semana)
        return (
          <button
            key={i}
            className={`bloque ${listo ? 'listo' : ''}`}
            aria-pressed={listo}
            onClick={() => alternar(i)}
          >
            <span className="check">{listo ? '✓' : ''}</span>
            <span className="icono-bloque" aria-hidden="true"><IconoBloque b={b} tam={26} /></span>
            <span className="texto">
              {textoDeBloque(b, semana)}
              {k > 0 && <small className="kcal">~{k} kcal</small>}
            </span>
          </button>
        )
      })}

      {!esHoy && (
        <button className="boton secundario" onClick={() => setAtras(0)}>Volver a hoy</button>
      )}
    </>
  )
}