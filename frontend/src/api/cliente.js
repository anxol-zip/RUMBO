// Todas las llamadas a la API de Axel (backend/app, contrato en backend/app/schemas.py).
// Las respuestas llegan tal cual las da el backend: los componentes usan sus mismos nombres
// (id, clave, color, razon, nivel, traslado.minutos…). Swagger: http://localhost:8000/docs
//
// En desarrollo, Vite reenvía /api a localhost:8000 (vite.config.js). En el stand, FastAPI
// sirve este build en el mismo puerto, así que /api es del mismo origen.
import { tokenActual } from './supabase.js'

const API = import.meta.env.VITE_API_URL ?? '/api'

// Los errores viajan como códigos, no como texto: el componente que falla reporta el código a su
// padre y App lo muestra con el mensaje asignado en i18n/textos.js ('error.<codigo>'), en el idioma
// de la persona. El detalle técnico se queda en la consola.
export class ErrorApi extends Error {
  constructor(codigo, detalle = null) {
    super(codigo)
    this.codigo = codigo
    this.detalle = detalle
  }
}

export const codigoDe = (error) => error?.codigo ?? 'servidor'

function codigoHttp(status) {
  if (status === 401) return 'no_autenticado'
  if (status === 403) return 'sin_permiso'
  if (status === 404) return 'no_encontrado'
  if (status === 503) return 'no_disponible'
  return status < 500 ? 'solicitud' : 'servidor'
}

async function pedir(ruta, { token = null, ...opciones } = {}) {
  let res
  try {
    const headers = { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
    res = await fetch(`${API}${ruta}`, { headers, ...opciones })
  } catch {
    throw new ErrorApi('sin_conexion')
  }
  const cuerpo = await res.json().catch(() => null)
  if (!res.ok) {
    // FastAPI responde { detail: "…" }; en validaciones, detail es una lista.
    const detalle = typeof cuerpo?.detail === 'string' ? cuerpo.detail : `HTTP ${res.status}`
    console.warn(`API ${ruta}:`, detalle)
    throw new ErrorApi(codigoHttp(res.status), detalle)
  }
  return cuerpo
}

// El panel pide sesión de administrador: cada llamada lleva el token de Supabase (el backend responde
// 401 sin sesión válida y 403 a quien no es administrador).
const pedirPanel = async (ruta, opciones = {}) => pedir(ruta, { ...opciones, token: await tokenActual() })
const enviar = (ruta, cuerpo, metodo = 'POST') => pedir(ruta, { method: metodo, body: JSON.stringify(cuerpo) })
const consulta = (params) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null)).toString()
  return q ? `?${q}` : ''
}

export const api = {
  // CU_01 a CU_05: turista
  obtenerPuntos: () => pedir('/puntos'),
  // gps: { lat, lon } ya redondeado (data/ubicacion.redondear) o null. Con él, los traslados salen de tu ubicación
  // real; origenId queda de respaldo. El backend no lo guarda (RN_07).
  obtenerSemaforo: (origenId, gps = null) => pedir(`/semaforo${consulta({ origen_id: origenId, lat: gps?.lat, lon: gps?.lon })}`),
  obtenerEstadoPunto: (puntoId, origenId, gps = null) =>
    pedir(`/puntos/${puntoId}/estado${consulta({ origen_id: origenId, lat: gps?.lat, lon: gps?.lon })}`),
  obtenerSemana: (puntoId) => pedir(`/puntos/${puntoId}/semana`),
  // Horario y precio de Google al abrir la ficha (feature 004); el backend nunca falla por Google (disponible: false).
  obtenerDatosGoogle: (puntoId, idioma, foto = false) => pedir(`/puntos/${puntoId}/google${consulta({ idioma, foto: foto || null })}`),
  // Solo la foto de Google (miniatura de la lista): más barata que la ficha completa (hooks/useFotoGoogle.js).
  obtenerFotoGoogle: (puntoId, tamano = 'mini') => pedir(`/puntos/${puntoId}/google/foto${consulta({ tamano })}`),
  crearSesion: ({ intereses, horas, origenId }) => enviar('/sesiones', { intereses, horas, origen_id: origenId }),
  // origenId va en cada llamada: si el GPS cambió el punto de partida, la sesión del backend no lo sabe.
  pedirRecomendacion: ({ sesionId, puntoId, origenId, gps = null }) =>
    enviar('/recomendar', { sesion_id: sesionId, punto_id: puntoId, origen_id: origenId, ...(gps && { lat: gps.lat, lon: gps.lon }) }),
  responderBusqueda: (busquedaId, sesionId, aceptada) =>
    enviar(`/busquedas/${busquedaId}/aceptar`, { sesion_id: sesionId, aceptada }),
  // distanciaM: solo la distancia al lugar, nunca la ubicación (RN_04 y RN_07); sin ella el reporte vale la mitad.
  enviarReporte: ({ sesionId, puntoId, nivel, distanciaM }) =>
    enviar('/reportes', { sesion_id: sesionId, punto_id: puntoId, nivel, distancia_m: distanciaM ?? null }),

  // CU_06: asistente (Ollama local o en la computadora del laboratorio; si no está, el backend responde 503)
  preguntarAsistente: ({ sesionId, pregunta, origenId, historial = [] }) => enviar('/chat', { sesion_id: sesionId, pregunta, origen_id: origenId, historial }),

  // CU_07: panel de gobierno. incluirDemo suma la actividad de la demo del stand (RN_11).
  obtenerPanel: async ({ incluirDemo }) => {
    const q = consulta({ incluir_demo: incluirDemo })
    const [afluencia, redirecciones, derrama, estatal, umbrales, ajustes] = await Promise.all([
      pedirPanel(`/panel/afluencia${q}`), pedirPanel(`/panel/redirecciones${q}`), pedirPanel(`/panel/derrama${q}`),
      pedirPanel('/panel/semaforo-estatal'), pedirPanel('/panel/umbrales'), pedirPanel('/panel/ajustes'),
    ])
    return { afluencia, redirecciones, derrama, estatal, umbrales, ajustes }
  },
  fijarColor: ({ puntoId, color, motivo, horas }) => pedirPanel('/panel/ajustes', { method: 'POST', body: JSON.stringify({ punto_id: puntoId, color, motivo, horas }) }),
  quitarAjuste: (ajusteId) => pedirPanel(`/panel/ajustes/${ajusteId}`, { method: 'DELETE' }),
}
