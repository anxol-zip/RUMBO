// Qué hacer con las lecturas del GPS (hooks/useUbicacion.js). Funciones puras, con pruebas.
// RN_07: la ubicación se manda al backend, redondeada a ~100 m, solo para calcular los traslados, y no se guarda.
import { distanciaM, masCercano } from './geo.js'

// Los traslados salen de tu ubicación real (el backend pide la ruta a OpenRouteService) si la lectura es
// confiable y estás en la región: a más de 50 km del lugar más cercano, los tiempos no sirven de nada.
export const PRECISION_MAX_M = 1000
export const DISTANCIA_MAX_M = 50_000

// Con la ubicación en tiempo real llega una lectura cada pocos segundos. Tu punto en el mapa se
// redibuja al moverte 5 m (o cada 15 s, o si la precisión mejora), y el punto de partida se vuelve
// a calcular al moverte 25 m: así no se recalcula todo ni se repiten avisos a cada paso.
export const PASO_MARCADOR = { metros: 5, ms: 15_000 }
export const PASO_ORIGEN = { metros: 25 }

export const km = (m) => (m / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })

// ¿Se pueden calcular los traslados desde esta lectura?
// { tipo: 'aproximada' } | { tipo: 'lejos', distancia } | { tipo: 'ok', punto, distancia }
// `punto` es el lugar del catálogo más cercano: el respaldo si el GPS se pierde, y el contexto del asistente.
export function leerGps(puntos, gps) {
  if (gps.precision > PRECISION_MAX_M) return { tipo: 'aproximada' }
  const cerca = masCercano(puntos, gps.lat, gps.lon)
  if (!cerca || cerca.distancia > DISTANCIA_MAX_M) return { tipo: 'lejos', distancia: cerca?.distancia ?? 0 }
  return { tipo: 'ok', punto: cerca.punto, distancia: cerca.distancia }
}

// Lo único que sale del navegador: la posición redondeada a 3 decimales (~110 m, la celda del backend).
export const redondear = (gps) => (gps ? { lat: Math.round(gps.lat * 1000) / 1000, lon: Math.round(gps.lon * 1000) / 1000 } : null)

// "Cómo llegar" (Google Maps, sin API ni clave): el backend manda el enlace con el destino. Sin tu
// ubicación, la ruta sale del lugar que elegiste (`desde`, un punto del catálogo); con ella no se agrega
// nada y Google Maps usa la del teléfono, así tus coordenadas no van en el enlace (RN_07).
export function urlComoLlegar(base, desde) {
  if (!base || !desde) return base
  try {
    const url = new URL(base)
    if (url.protocol !== 'https:' || url.hostname !== 'www.google.com') return base
    url.searchParams.set('origin', `${desde.lat},${desde.lon}`)
    return url.toString()
  } catch {
    return base
  }
}

// ¿Esta lectura cambia algo respecto a la anterior que se usó? (paso: { metros, ms? })
export function debeActualizar(anterior, nueva, { metros, ms = Infinity }) {
  if (!anterior) return true
  if (distanciaM(anterior.lat, anterior.lon, nueva.lat, nueva.lon) >= metros) return true
  if (nueva.precision < anterior.precision * 0.8) return true
  return nueva.t - anterior.t >= ms
}
