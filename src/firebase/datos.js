import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './config'
import { PLAN_DEFAULT, INICIO_DEFAULT } from '../logic/plan'

const refPerfil = (uid) => doc(db, 'motivat_usuarios', uid)

export async function cargarOCrearPerfil(user) {
  const ref = refPerfil(user.uid)
  const snap = await getDoc(ref)
  const base = { plan: PLAN_DEFAULT, inicio: INICIO_DEFAULT }

  if (!snap.exists()) {
    const perfil = { email: user.email, creado: new Date().toISOString(), ...base }
    await setDoc(ref, perfil)
    return perfil
  }
  const datos = snap.data()
  if (!datos.plan) {
    await setDoc(ref, base, { merge: true })
    return { ...datos, ...base }
  }
  return datos
}

// Devuelve { '2026-11-29': [0, 1], ... }
export async function cargarRegistros(uid) {
  const snap = await getDocs(collection(db, 'motivat_usuarios', uid, 'registros'))
  const resultado = {}
  snap.forEach((d) => { resultado[d.id] = d.data().hechos || [] })
  return resultado
}

export const guardarRegistro = (uid, fecha, hechos) =>
  setDoc(doc(db, 'motivat_usuarios', uid, 'registros', fecha), { hechos })

export const guardarPlan = (uid, plan) =>
  updateDoc(doc(db, 'motivat_usuarios', uid), { plan })