import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth'
import { auth } from '../firebase/config'
import Logo from '../components/Logo.jsx'

const mensajes = {
  'auth/invalid-email': 'Revisá el email.',
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ese email ya tiene cuenta. Tocá Entrar.',
  'auth/weak-password': 'La contraseña necesita al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [modo, setModo] = useState('entrar')
  const [error, setError] = useState('')
  const [verPass, setVerPass] = useState(false)
  const [aviso, setAviso] = useState('')

  async function recuperar() {
    setError('')
    setAviso('')
    if (!email) return setError('Escribí tu email arriba y tocá de nuevo.')
    try {
        await sendPasswordResetEmail(auth, email)
        setAviso('Si ese email tiene cuenta, te enviamos un mail para cambiar la contraseña. Revisá también el spam.')
    } catch (err) {
        setError(mensajes[err.code] || 'No se pudo enviar el mail.')
    }
  }

  async function enviar(e) {
    e.preventDefault()
    setError('')
    try {
      if (modo === 'entrar') {
        await signInWithEmailAndPassword(auth, email, password)
      } else {
        await createUserWithEmailAndPassword(auth, email, password)
      }
    } catch (err) {
      setError(mensajes[err.code] || 'No se pudo completar. Probá de nuevo.')
    }
  }

  return (
    <main>
      <div className="login-logo">
        <Logo grande />
        <p className="suave">Tu entrenamiento, día a día.</p>
      </div>
      <form className="tarjeta" onSubmit={enviar}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
            Contraseña
            <div className="campo-pass">
                <input
                type={verPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
                <button
                type="button"
                className="ver-pass"
                onClick={() => setVerPass(!verPass)}
                aria-label={verPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                {verPass ? 'Ocultar' : 'Ver'}
                </button>
            </div>
        </label>
        <p className="error">{error}</p>
        {aviso && <p className="aviso">{aviso}</p>}
        <button className="boton" type="submit">
          {modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
        </button>
        {modo === 'entrar' && (
            <button className="boton-link" type="button" onClick={recuperar}>
                Olvidé mi contraseña
            </button>
        )}
        <button
          className="boton-link"
          type="button"
          onClick={() => setModo(modo === 'entrar' ? 'crear' : 'entrar')}
        >
          {modo === 'entrar' ? 'No tengo cuenta, crear una' : 'Ya tengo cuenta, entrar'}
        </button>
      </form>
    </main>
  )
}