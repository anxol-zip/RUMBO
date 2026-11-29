// Qué hacer con las lecturas del GPS (hooks/useUbicacion.js). Funciones puras, con pruebas.
// La ubicación nunca sale del navegador (RN_07): solo se usa para elegir el punto de partida.
import { distanciaM, masCercano } from './geo.js'

// La ubicación pasa a ser el punto de partida (el punto del catálogo más cercano, porque los traslados
// salen de la matriz de OpenRouteService entre puntos) solo si es confiable y estás en la zona.
export const PRECISION_MAX_M = 1000
export const DISTANCIA_MAX_M = 2000

// Con la ubicación en tiempo real llega una lectura cada pocos segundos. Tu punto en el mapa se
// redibuja al moverte 5 m (o cada 15 s, o si la precisión mejora), y el punto de partida se vuelve
// a calcular al moverte 25 m: así no se recalcula todo ni se repiten avisos a cada paso.
export const PASO_MARCADOR = { metros: 5, ms: 15_000 }
export const PASO_ORIGEN = { metros: 25 }

export const km = (m) => (m / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })

// Desde dónde se calculan los traslados con esta lectura:
// { tipo: 'aproximada' } | { tipo: 'lejos', distancia } | { tipo: 'cerca', punto, distancia }
export function origenDesdeGps(puntos, gps) {
  if (gps.precision > PRECISION_MAX_M) return { tipo: 'aproximada' }
  const cerca = masCercano(puntos, gps.lat, gps.lon)
  if (!cerca || cerca.distancia > DISTANCIA_MAX_M) return { tipo: 'lejos', distancia: cerca?.distancia ?? 0 }
  return { tipo: 'cerca', punto: cerca.punto, distancia: cerca.distancia }
}

// ¿Esta lectura cambia algo respecto a la anterior que se usó? (paso: { metros, ms? })
export function debeActualizar(anterior, nueva, { metros, ms = Infinity }) {
  if (!anterior) return true
  if (distanciaM(anterior.lat, anterior.lon, nueva.lat, nueva.lon) >= metros) return true
  if (nueva.precision < anterior.precision * 0.8) return true
  return nueva.t - anterior.t >= ms
}
