// Achica la foto a un cuadrado de 256 px para guardarla en Firestore (pesa unos 15-30 KB)
export function reducirFoto(archivo, lado = 256) {
  return new Promise((resolve, reject) => {
    if (!archivo.type.startsWith('image/')) return reject(new Error('El archivo no es una imagen.'))
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.onload = () => {
      const m = Math.min(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = lado
      canvas.height = lado
      canvas.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, lado, lado)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen. Probá con una foto JPG o PNG.'))
    }
    img.src = url
  })
}

const DIAS_ICS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
const p2 = (n) => String(n).padStart(2, '0')

// Genera un evento de calendario repetido, con alarma, en los días que tienen ejercicios
export function descargarAlarma(hora, plan) {
  const [h, m] = hora.split(':').map(Number)
  const dias = DIAS_ICS.filter((_, i) => (plan[i] || []).length)
  const hoy = new Date()
  const inicio = `${hoy.getFullYear()}${p2(hoy.getMonth() + 1)}${p2(hoy.getDate())}T${p2(h)}${p2(m)}00`
  const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const lineas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Motiva-T//ES',
    'BEGIN:VEVENT', 'UID:alarma@motiva-t', `DTSTAMP:${sello}`, `DTSTART:${inicio}`, 'DURATION:PT45M',
    `RRULE:FREQ=WEEKLY;BYDAY=${(dias.length ? dias : DIAS_ICS).join(',')}`,
    'SUMMARY:Motiva-T: hora de entrenar',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Hora de entrenar', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ]
  const blob = new Blob([lineas.join('\r\n')], { type: 'text/calendar' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'motiva-t-alarma.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}

// Descarga una copia de tus datos (sin la foto) en un archivo JSON
export function descargarDatos(perfil, registros) {
  const { foto, ...resto } = perfil
  const contenido = JSON.stringify({ exportado: new Date().toISOString(), perfil: resto, registros }, null, 2)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }))
  a.download = 'motiva-t-datos.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}