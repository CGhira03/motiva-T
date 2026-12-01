import { useState } from 'react'
import { ofrecerRutinas } from '../logic/motor'
import { PESO_DEFAULT, textoDeBloque } from '../logic/catalogo'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const PASOS = [
  {
    id: 'objetivo', tipo: 'uno', titulo: '¿Cuál es tu objetivo principal?',
    opciones: [
      ['musculo', 'Ganar músculo', 'Más masa y tono muscular'],
      ['bajar', 'Bajar de peso', 'Quemar grasa y sentirte con más energía'],
      ['fuerza', 'Ganar fuerza', 'Levantar más, con buena técnica'],
      ['correr', 'Correr y resistencia', 'Empezar a trotar o mejorar tu aguante'],
      ['salud', 'Salud y movilidad', 'Moverte mejor y sentirte bien'],
    ],
  },
  {
    id: 'nivel', tipo: 'uno', titulo: '¿Cómo es tu experiencia entrenando?',
    opciones: [
      [1, 'Principiante', 'Recién empiezo o volví hace poco'],
      [2, 'Intermedio', 'Entreno seguido hace 6 meses o más'],
      [3, 'Avanzado', 'Años entrenando y buena técnica'],
    ],
  },
  { id: 'dias', tipo: 'fila', titulo: '¿Cuántos días por semana podés entrenar?', opciones: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], sufijo: 'días' },
  { id: 'minutos', tipo: 'fila', titulo: '¿Cuánto tiempo tenés por sesión?', opciones: [[20, '20'], [30, '30'], [45, '45'], [60, '60']], sufijo: 'min' },
  {
    id: 'equipo', tipo: 'uno', titulo: '¿Con qué equipo contás?',
    opciones: [
      ['sin_equipo', 'Sin equipo', 'Solo tu peso corporal'],
      ['casa_basico', 'En casa', 'Mancuernas, bandas o soga'],
      ['gimnasio_completo', 'Gimnasio', 'Máquinas, barras y pesas'],
    ],
  },
  {
    id: 'lesiones', tipo: 'multi', titulo: '¿Tenés alguna molestia o lesión?',
    ayuda: 'Podés marcar más de una. Si no tenés ninguna, seguí.',
    opciones: [['rodilla', 'Rodilla'], ['lumbar', 'Espalda baja'], ['hombro', 'Hombro']],
  },
  { id: 'datos', tipo: 'datos', titulo: 'Tus datos (opcional)' },
  {
    id: 'enfoque', tipo: 'uno', titulo: '¿Querés priorizar alguna zona?',
    opciones: [
      ['ninguno', 'Ninguna en particular'],
      ['gluteos', 'Glúteos y piernas'],
      ['espalda', 'Espalda y brazos'],
      ['core', 'Abdomen y core'],
    ],
  },
]

const numero = (t, min, max) => {
  const n = Number(String(t).replace(',', '.'))
  return n >= min && n <= max ? n : null
}

export default function Encuesta({ perfil, onElegir, onCerrar }) {
  const [paso, setPaso] = useState(0)
  const [resp, setResp] = useState({
    objetivo: null, nivel: null, dias: null, minutos: null, equipo: null, lesiones: [],
    edad: perfil.edad ? String(perfil.edad) : '',
    pesoKg: perfil.pesoKg ? String(perfil.pesoKg) : '',
    alturaCm: perfil.alturaCm ? String(perfil.alturaCm) : '',
    enfoque: 'ninguno',
  })
  const [res, setRes] = useState(null)
  const [abierta, setAbierta] = useState(null)
  const p = PASOS[paso]

  function calcular(final) {
    const r = {
      ...final,
      edad: numero(final.edad, 10, 100),
      pesoKg: numero(final.pesoKg, 30, 250),
      alturaCm: numero(final.alturaCm, 100, 250),
    }
    setRes(ofrecerRutinas(r, r.pesoKg || perfil.pesoKg || PESO_DEFAULT))
    setAbierta(null)
  }

  function elegir(valor) {
    const nueva = { ...resp, [p.id]: valor }
    setResp(nueva)
    if (paso === PASOS.length - 1) calcular(nueva)
    else setPaso(paso + 1)
  }

  const siguiente = () => (paso === PASOS.length - 1 ? calcular(resp) : setPaso(paso + 1))
  const atras = () => (res ? setRes(null) : paso > 0 && setPaso(paso - 1))
  const alternarLesion = (id) =>
    setResp((x) => ({ ...x, lesiones: x.lesiones.includes(id) ? x.lesiones.filter((l) => l !== id) : [...x.lesiones, id] }))

  const avisos = res ? [...new Set(res.flatMap((o) => o.avisos))] : []

  return (
    <div className="selector" role="dialog" aria-modal="true" aria-label="Armar mi rutina">
      <div className="selector-cab">
        <button className="boton-link chico" onClick={atras} disabled={!res && paso === 0}>‹ Atrás</button>
        <span className="suave" style={{ flex: 1, textAlign: 'center' }}>
          {res ? 'Tus rutinas' : `Pregunta ${paso + 1} de ${PASOS.length}`}
        </span>
        <button className="boton-link chico" onClick={onCerrar}>Cerrar</button>
      </div>
      <div className="encuesta-prog">
        <div className="barra-fina" aria-hidden="true">
          <i style={{ width: `${res ? 100 : (paso / PASOS.length) * 100}%` }} />
        </div>
      </div>

      <div className="encuesta-cuerpo">
        {!res && (
          <>
            <h2 className="encuesta-titulo">{p.titulo}</h2>

            {p.tipo === 'uno' && p.opciones.map(([valor, nombre, detalle]) => (
              <button key={valor} className={`opcion ${resp[p.id] === valor ? 'sel' : ''}`} onClick={() => elegir(valor)}>
                <b>{nombre}</b>
                {detalle && <small>{detalle}</small>}
              </button>
            ))}

            {p.tipo === 'fila' && (
              <div className="opciones-fila">
                {p.opciones.map(([valor, nombre]) => (
                  <button key={valor} className={`opcion ${resp[p.id] === valor ? 'sel' : ''}`} onClick={() => elegir(valor)}>
                    <b>{nombre}</b>
                    <small>{p.sufijo}</small>
                  </button>
                ))}
              </div>
            )}

            {p.tipo === 'multi' && (
              <>
                <p className="suave">{p.ayuda}</p>
                {p.opciones.map(([valor, nombre]) => (
                  <button
                    key={valor}
                    className={`opcion ${resp.lesiones.includes(valor) ? 'sel' : ''}`}
                    aria-pressed={resp.lesiones.includes(valor)}
                    onClick={() => alternarLesion(valor)}
                  >
                    <b>{nombre}</b>
                  </button>
                ))}
                <button className="boton" onClick={siguiente}>Siguiente</button>
              </>
            )}

            {p.tipo === 'datos' && (
              <>
                <p className="suave">
                  Los usamos solo para ajustar el impacto de la rutina (por ejemplo, si conviene evitar saltos). Podés dejarlos vacíos.
                </p>
                <div className="fila-campos">
                  <label>Edad<input type="text" inputMode="numeric" value={resp.edad} onChange={(e) => setResp({ ...resp, edad: e.target.value })} /></label>
                  <label>Peso (kg)<input type="text" inputMode="decimal" value={resp.pesoKg} onChange={(e) => setResp({ ...resp, pesoKg: e.target.value })} /></label>
                  <label>Altura (cm)<input type="text" inputMode="numeric" value={resp.alturaCm} onChange={(e) => setResp({ ...resp, alturaCm: e.target.value })} /></label>
                </div>
                <button className="boton" onClick={siguiente}>Siguiente</button>
              </>
            )}
          </>
        )}

        {res && (
          <>
            <h2 className="encuesta-titulo">Rutinas para vos</h2>
            <p className="suave">Elegí una y la cargamos en tu plan para que la revises antes de guardarla.</p>

            {avisos.map((a) => <p key={a} className="aviso-caja">{a}</p>)}

            {res.map((o) => (
              <div key={o.id} className="tarjeta rutina-op">
                <div className="rutina-cab">
                  <h3>{o.titulo}</h3>
                  {o.id === 'equilibrada' && <span className="etiqueta-rec">Recomendada</span>}
                </div>
                <p className="suave" style={{ margin: '0 0 8px' }}>{o.descripcion}</p>
                <div className="chips-info">
                  <span>{o.etiquetaDivision}</span>
                  <span>{o.diasPorSemana} días</span>
                  <span>~{o.minPorSesion} min</span>
                  <span>~{o.kcalSemana} kcal/sem</span>
                </div>

                <button className="boton-link chico" aria-expanded={abierta === o.id} onClick={() => setAbierta(abierta === o.id ? null : o.id)}>
                  {abierta === o.id ? 'Ocultar detalle' : 'Ver detalle'}
                </button>
                {abierta === o.id && (
                  <div className="rutina-detalle">
                    {o.detalle.map((d) => (
                      <div key={d.dia} className="rutina-dia">
                        <b>{DIAS[d.dia]} · {d.titulo}</b>
                        <ul>{o.plan[d.dia].map((b, i) => <li key={i}>{textoDeBloque(b)}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                )}

                <button className="boton" onClick={() => onElegir(o.plan)}>Usar esta rutina</button>
              </div>
            ))}

            <button className="boton secundario" onClick={() => { setRes(null); setPaso(0) }}>Cambiar mis respuestas</button>
            <p className="suave chico">
              Son rutinas orientativas: no reemplazan a un entrenador ni a un médico. Si tenés una condición de salud, consultá antes de empezar.
            </p>
          </>
        )}
      </div>
    </div>
  )
}