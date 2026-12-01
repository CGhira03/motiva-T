import { useEffect, useRef, useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase/config'
import Avatar from './Avatar.jsx'
import { Icono } from './Icono.jsx'

const OPCIONES = [
  ['datos', 'usuario', 'Mis datos'],
  ['insignias', 'medalla', 'Mis insignias'],
  ['config', 'engranaje', 'Configuración'],
]

export default function MenuUsuario({ foto, nombre, email, actual, onIr }) {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef(null)
  const boton = useRef(null)

  // Se cierra al tocar afuera o con Escape
  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => { if (!caja.current?.contains(e.target)) setAbierto(false) }
    const tecla = (e) => {
      if (e.key === 'Escape') {
        setAbierto(false)
        boton.current?.focus()
      }
    }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  function elegir(id) {
    setAbierto(false)
    onIr(id)
  }

  return (
    <div className="menu-usuario" ref={caja}>
      <button
        ref={boton}
        className="avatar-btn"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Menú de usuario"
      >
        <Avatar foto={foto} nombre={nombre || email} />
      </button>

      {abierto && (
        <div className="menu-lista" role="menu">
          <div className="menu-cab">
            <Avatar foto={foto} nombre={nombre || email} tam={36} />
            <div>
              <b>{nombre || 'Mi cuenta'}</b>
              <small>{email}</small>
            </div>
          </div>

          {OPCIONES.map(([id, icono, texto]) => (
            <button
              key={id}
              role="menuitem"
              className={`menu-item ${actual === id ? 'activo' : ''}`}
              aria-current={actual === id ? 'page' : undefined}
              onClick={() => elegir(id)}
            >
              <Icono n={icono} tam={20} />
              {texto}
            </button>
          ))}

          <div className="menu-sep" role="separator" />

          <button
            role="menuitem"
            className="menu-item salir"
            onClick={() => { setAbierto(false); signOut(auth) }}
          >
            <Icono n="salir" tam={20} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}