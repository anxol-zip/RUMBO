import { useEffect, useRef, useState } from 'react'
import { api } from '../api/cliente.js'

// Foto de Google Places para los lugares sin foto propia (catálogo ampliado), pedida desde la miniatura de la lista.
// - Se pide solo cuando la miniatura entra en pantalla (IntersectionObserver): cada foto son dos llamadas de pago
//   a Google (Place Details con solo `photos` y Place Photos), así que no se piden las de toda la lista.
// - Se pide a 900 px, como nuestras fotos grandes: así la ficha usa la misma y no vuelve a llamar a Google.
// - Se recuerda solo en memoria, mientras la pestaña está abierta: los términos de Google no dejan guardarla
//   (ni en localStorage ni en la base). El enlace es temporal; si deja de cargar, se olvida y se vuelve a pedir.
const memoria = new Map()      // puntoId → { url, autores } o null (Google no tiene foto de ese lugar)
const pendientes = new Map()   // puntoId → promesa en curso (dos miniaturas del mismo lugar piden una vez)

// undefined: no se ha pedido; null: no hay foto de Google.
export const fotoEnMemoria = (puntoId) => memoria.get(puntoId)
export function recordarFoto(puntoId, foto) { memoria.set(puntoId, foto ?? null) }
export function olvidarFoto(puntoId) { memoria.delete(puntoId) }

function pedirFoto(puntoId) {
  if (memoria.has(puntoId)) return Promise.resolve(memoria.get(puntoId))
  if (!pendientes.has(puntoId)) {
    pendientes.set(puntoId, api.obtenerFotoGoogle(puntoId, 'grande')
      .then((r) => { recordarFoto(puntoId, r.disponible ? r.foto : null); return memoria.get(puntoId) })
      .catch(() => null)                       // sin red o sin backend: no se recuerda, se intenta otra vez después
      .finally(() => pendientes.delete(puntoId)))
  }
  return pendientes.get(puntoId)
}

// [ref para la caja de la miniatura, foto o null]. `activo`: el lugar no tiene foto propia.
export function useFotoGoogle(puntoId, activo) {
  const caja = useRef(null)
  const [, setLlego] = useState(0)             // vuelve a dibujar cuando llega la foto
  useEffect(() => {
    if (!activo || memoria.has(puntoId) || !caja.current) return undefined
    let vigente = true
    const pedir = () => pedirFoto(puntoId).then(() => { if (vigente) setLlego((n) => n + 1) })
    if (typeof IntersectionObserver === 'undefined') {
      pedir()
      return () => { vigente = false }
    }
    // Un poco antes de que se vea (200 px), para que al bajar por la lista ya esté.
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return
      observador.disconnect()
      pedir()
    }, { rootMargin: '200px 0px' })
    observador.observe(caja.current)
    return () => { vigente = false; observador.disconnect() }
  }, [puntoId, activo])
  return [caja, activo ? memoria.get(puntoId) ?? null : null]
}
