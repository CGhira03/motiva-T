import { useEffect, useRef, useState } from 'react'

export default function Temporizador() {
  const [trabajo, setTrabajo] = useState(40)
  const [descanso, setDescanso] = useState(20)
  const [rondas, setRondas] = useState(15)
  const [fase, setFase] = useState('listo') // listo | trabajo | descanso | fin
  const [ronda, setRonda] = useState(1)
  const [resta, setResta] = useState(0)
  const fin = useRef(0)
  const audio = useRef(null)
  const pantalla = useRef(null)
  const cfg = useRef({ trabajo: 40, descanso: 20, rondas: 15 })

  function pitar() {
    try {
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gan = ctx.createGain()
      osc.connect(gan)
      gan.connect(ctx.destination)
      osc.frequency.value = 880
      gan.gain.value = 0.25
      osc.start()
      osc.stop(ctx.currentTime + 0.25)
    } catch { /* sin sonido */ }
    navigator.vibrate?.(200)
  }

  function liberar() {
    pantalla.current?.release?.().catch(() => {})
    pantalla.current = null
  }

  async function empezar() {
    const c = {
      trabajo: Math.max(1, trabajo || 1),
      descanso: Math.max(1, descanso || 1),
      rondas: Math.max(1, rondas || 1),
    }
    cfg.current = c
    audio.current = audio.current || new (window.AudioContext || window.webkitAudioContext)()
    audio.current.resume?.()
    try { pantalla.current = await navigator.wakeLock?.request('screen') } catch { /* opcional */ }
    fin.current = Date.now() + c.trabajo * 1000
    setRonda(1)
    setResta(c.trabajo)
    setFase('trabajo')
    pitar()
  }

  function detener() {
    liberar()
    setFase('listo')
  }

  useEffect(() => {
    if (fase !== 'trabajo' && fase !== 'descanso') return
    const id = setInterval(() => {
      const r = Math.ceil((fin.current - Date.now()) / 1000)
      if (r > 0) return setResta(r)
      const c = cfg.current
      pitar()
      if (fase === 'trabajo') {
        if (ronda >= c.rondas) {
          liberar()
          setFase('fin')
        } else {
          fin.current = Date.now() + c.descanso * 1000
          setResta(c.descanso)
          setFase('descanso')
        }
      } else {
        fin.current = Date.now() + c.trabajo * 1000
        setResta(c.trabajo)
        setRonda(ronda + 1)
        setFase('trabajo')
      }
    }, 250)
    return () => clearInterval(id)
  }, [fase, ronda])

  useEffect(() => liberar, [])

  const activo = fase === 'trabajo' || fase === 'descanso'
  const minutos = Math.round(((trabajo + descanso) * rondas) / 60)

  return (
    <>
      <h2 className="titulo-pantalla">Temporizador</h2>

      <div className={`tarjeta reloj ${fase}`} role="timer" aria-live="off">
        <div className="reloj-fase">
          {fase === 'listo' && 'Listo para empezar'}
          {fase === 'trabajo' && 'Trabajo'}
          {fase === 'descanso' && 'Descanso'}
          {fase === 'fin' && '¡Terminaste!'}
        </div>
        <div className="reloj-num">{activo ? resta : fase === 'fin' ? '✓' : trabajo}</div>
        <div className="suave">
          {activo ? `Ronda ${ronda} de ${cfg.current.rondas}` : `${rondas} rondas · unos ${minutos} min`}
        </div>
      </div>

      {!activo && (
        <div className="tarjeta">
          <label>
            Segundos de trabajo
            <input type="number" min="1" value={trabajo} onChange={(e) => setTrabajo(Number(e.target.value))} />
          </label>
          <label>
            Segundos de descanso
            <input type="number" min="1" value={descanso} onChange={(e) => setDescanso(Number(e.target.value))} />
          </label>
          <label>
            Rondas
            <input type="number" min="1" value={rondas} onChange={(e) => setRondas(Number(e.target.value))} />
          </label>
          <p className="suave">Para la soga: 40 s de trabajo, 20 s de descanso y 15 rondas.</p>
        </div>
      )}

      {activo
        ? <button className="boton secundario" onClick={detener}>Detener</button>
        : <button className="boton" onClick={empezar}>{fase === 'fin' ? 'Repetir' : 'Empezar'}</button>}
    </>
  )
}