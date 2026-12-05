import { GLIFOS } from '../data/glifos'
import { porId, esLibre } from '../logic/catalogo'

// Respaldo: cada ejercicio tiene su ícono propio en glifos.js; si alguno nuevo todavía no lo tiene,
// usa uno de esta lista o el de su categoría.
const GLIFO_DE_EJERCICIO = {
  trote_suave: 'corredor', correr_medio: 'corredor', correr_rapido: 'corredor', intervalos: 'corredor', trail: 'corredor', rodillas_altas: 'corredor',
  caminar_suave: 'caminante', caminar_rapido: 'caminante', caminar_cuesta: 'caminante', caminar_perro: 'caminante',
  senderismo: 'caminante', caminata_nordica: 'caminante', trekking_mochila: 'caminante', camina_agua: 'caminante', golf: 'caminante',
  soga_lenta: 'soga', soga_media: 'soga', soga_rapida: 'soga',
  bici_suave: 'bici', bici_media: 'bici', bici_fuerte: 'bici', bici_fija: 'bici', mtb: 'bici',
  nat_suave: 'nadador', nat_intensa: 'nadador', nat_pecho: 'nadador', nat_espalda: 'nadador', nat_mariposa: 'nadador',
  waterpolo: 'nadador', snorkel: 'nadador', aquagym: 'nadador',
  flexiones: 'flexion', flexiones_rodillas: 'flexion', flexiones_pica: 'flexion', flexiones_inclinadas: 'flexion',
  plancha: 'plancha', plancha_lateral: 'plancha', hollow: 'plancha',
  sentadillas: 'sentadilla', sentadilla_salto: 'sentadilla', sentadilla_bulgara: 'sentadilla', sentadilla_pared: 'sentadilla',
  sentadilla_barra: 'sentadilla', sentadilla_goblet: 'sentadilla', estocadas: 'sentadilla', prensa: 'sentadilla',
}

const GLIFO_DE_INSIGNIA = {
  primero: 'bandera', dia: 'check', r3: 'llama', r7: 'calendario', sp: 'copa',
  r14: 'rayo', b50: 'diana', b100: 'medalla', r30: 'estrella',
  pasos1: 'pasos', pmeta: 'meta', pr3: 'zapatilla', pr7: 'calendario', p10k: 'rayo', ptot: 'medalla',
  km1: 'pin', km5: 'ruta', km10: 'copa', kmtot: 'estrella',
}

function elemento(el, k) {
  const [t] = el
  if (t === 'c') {
    const [, cx, cy, r, modo] = el
    return <circle key={k} cx={cx} cy={cy} r={r} {...(modo === 'f' ? { fill: 'currentColor', stroke: 'none' } : {})} />
  }
  if (t === 'r') {
    const [, x, y, w, h, rx, modo] = el
    return <rect key={k} x={x} y={y} width={w} height={h} rx={rx} {...(modo === 'f' ? { fill: 'currentColor', stroke: 'none' } : {})} />
  }
  if (t === 'l') {
    const [, x1, y1, x2, y2] = el
    return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} />
  }
  const [, d, modo] = el
  return <path key={k} d={d} {...(modo === 'f' ? { fill: 'currentColor', strokeWidth: 1 } : {})} />
}

export function Icono({ n, tam = 24 }) {
  const g = GLIFOS[n]
  if (!g) return null
  return (
    <svg
      className="icono"
      viewBox="0 0 24 24"
      width={tam}
      height={tam}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {g.map(elemento)}
    </svg>
  )
}

const Emoji = ({ texto, tam }) => (
  <span className="emoji" aria-hidden="true" style={{ fontSize: tam * 0.85 }}>{texto}</span>
)

export function IconoEjercicio({ e, tam = 24 }) {
  if (!e) return null
  const clave = GLIFOS[e.id] ? e.id : GLIFO_DE_EJERCICIO[e.id] ?? e.cat
  return GLIFOS[clave] ? <Icono n={clave} tam={tam} /> : <Emoji texto={e.icono} tam={tam} />
}

export function IconoCategoria({ c, tam = 18 }) {
  return GLIFOS[c.id] ? <Icono n={c.id} tam={tam} /> : <Emoji texto={c.icono} tam={tam} />
}

export function IconoBloque({ b, tam = 24 }) {
  if (esLibre(b)) return <Icono n="texto" tam={tam} />
  return <IconoEjercicio e={porId[b?.ej]} tam={tam} />
}

export function IconoInsignia({ i, tam = 40 }) {
  const clave = GLIFO_DE_INSIGNIA[i.id]
  return GLIFOS[clave] ? <Icono n={clave} tam={tam} /> : <Emoji texto={i.icono} tam={tam} />
}