import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore'
import { db } from './config'
import { PLAN_VACIO } from '../logic/plan'
import { hoy, ymd } from '../logic/fechas'

const refPerfil = (uid) => doc(db, 'motivat_usuarios', uid)

export async function cargarOCrearPerfil(user) {
  const ref = refPerfil(user.uid)
  const snap = await getDoc(ref)
  const base = { plan: PLAN_VACIO, inicio: ymd(hoy()) }

  if (!snap.exists()) {
    const perfil = { email: user.email, creado: new Date().toISOString(), ...base }
    await setDoc(ref, perfil)
    return perfil
  }

  const datos = snap.data()
  const faltan = {}
  if (!datos.plan) faltan.plan = base.plan
  if (!datos.inicio) faltan.inicio = base.inicio
  if (Object.keys(faltan).length) {
    await setDoc(ref, faltan, { merge: true })
    return { ...datos, ...faltan }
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

export const guardarPlan = (uid, plan, inicio) =>
  updateDoc(refPerfil(uid), { plan, inicio })

// Datos del perfil: nombre, edad, altura, peso, horario, foto
export const guardarPerfil = (uid, datos) => setDoc(refPerfil(uid), datos, { merge: true })

// Guarda el plan convertido y las tildes corregidas en una sola operación
export async function guardarMigracion(uid, plan, registrosNuevos) {
  const lote = writeBatch(db)
  lote.update(refPerfil(uid), { plan })
  Object.entries(registrosNuevos).forEach(([fecha, hechos]) => {
    lote.set(doc(db, 'motivat_usuarios', uid, 'registros', fecha), { hechos })
  })
  await lote.commit()
}

// ----- Salidas con GPS y pasos cargados a mano -----
export async function cargarActividades(uid) {
  const q = query(collection(db, 'motivat_usuarios', uid, 'actividades'), orderBy('inicio', 'desc'), limit(300))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function guardarActividad(uid, actividad) {
  const ref = await addDoc(collection(db, 'motivat_usuarios', uid, 'actividades'), actividad)
  return { id: ref.id, ...actividad }
}

export const borrarActividad = (uid, id) => deleteDoc(doc(db, 'motivat_usuarios', uid, 'actividades', id))

// Devuelve { '2026-12-10': 2500, ... }
export async function cargarPasosExtra(uid) {
  const snap = await getDocs(collection(db, 'motivat_usuarios', uid, 'pasos'))
  const resultado = {}
  snap.forEach((d) => { resultado[d.id] = d.data().extra || 0 })
  return resultado
}

export const guardarPasosExtra = (uid, fecha, extra) =>
  setDoc(doc(db, 'motivat_usuarios', uid, 'pasos', fecha), { extra })