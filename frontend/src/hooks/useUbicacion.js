import { useCallback, useEffect, useRef, useState } from 'react'
import { PASO_MARCADOR, PASO_ORIGEN, debeActualizar } from '../data/ubicacion.js'

// La ubicación real del turista, en tiempo real mientras la app está abierta (mapa, traslados,
// "Mejor ve a…", chat y reporte).
//
// - seguir() empieza a seguirla (watchPosition, alta precisión) y se deja de seguir al salir
//   (clearWatch al desmontar) o con parar(). Si ya se sigue, vuelve a centrar el mapa en la última lectura.
// - Si falla, se niega o la página no es segura (http por IP en el stand), NO hay posición de respaldo:
//   se avisa el motivo con onError y quien la usa deja el mapa donde estaba. Si ya había una
//   posición, un tropiezo del GPS no se avisa (se sigue intentando); un permiso retirado, sí.
// - En una PC sin GPS, Windows la calcula por Wi-Fi o IP: `precision` (metros) dice qué tan aproximada es.
// - onPosicion(lectura, { primera }) y onError se llaman desde la respuesta del navegador (no desde un
//   efecto), y solo al moverte lo suficiente (data/ubicacion.js), no con cada lectura.
//
// estado: 'inactivo' | 'buscando' | 'ok' | 'error'
// posicion: { lat, lon, precision, t } — la última lectura dibujada (un objeto nuevo cada vez)
// centro: la lectura en la que hay que centrar el mapa: la primera con precisión ≤ precisionMax,
//   o la última al volver a pedirla con el botón. Moverse después no mueve la cámara.
// motivos de onError: 'inseguro' | 'denegado' | 'no_disponible' | 'tiempo'
export function useUbicacion({ onPosicion, onError, precisionMax = Infinity } = {}) {
  const [estado, setEstado] = useState('inactivo')
  const [posicion, setPosicion] = useState(null)
  const [centro, setCentro] = useState(null)
  const manejadores = useRef({ onPosicion, onError, precisionMax })
  useEffect(() => { manejadores.current = { onPosicion, onError, precisionMax } })
  const vigilancia = useRef(null)    // id de watchPosition, o null si no se sigue
  const dibujada = useRef(null)      // última lectura que se pasó a `posicion`
  const avisada = useRef(null)       // última lectura que se pasó a onPosicion
  const centrar = useRef(false)      // la próxima lectura confiable centra el mapa

  const detener = useCallback(() => {
    if (vigilancia.current == null) return
    navigator.geolocation.clearWatch(vigilancia.current)
    vigilancia.current = null
  }, [])
  useEffect(() => detener, [detener])

  const seguir = useCallback(() => {
    const fallar = (motivo) => { setEstado('error'); manejadores.current.onError?.(motivo) }
    if (!window.isSecureContext || !navigator.geolocation) return fallar('inseguro')
    centrar.current = true
    if (vigilancia.current != null) {
      const ultima = dibujada.current
      if (ultima && ultima.precision <= manejadores.current.precisionMax) {
        centrar.current = false
        setCentro({ ...ultima })
      }
      return
    }
    setEstado('buscando')
    dibujada.current = null
    avisada.current = null
    vigilancia.current = navigator.geolocation.watchPosition(
      (p) => {
        const nueva = { lat: p.coords.latitude, lon: p.coords.longitude, precision: p.coords.accuracy, t: Date.now() }
        setEstado('ok')
        if (centrar.current && nueva.precision <= manejadores.current.precisionMax) {
          centrar.current = false
          setCentro(nueva)
        }
        if (debeActualizar(dibujada.current, nueva, PASO_MARCADOR)) {
          dibujada.current = nueva
          setPosicion(nueva)
        }
        if (debeActualizar(avisada.current, nueva, PASO_ORIGEN)) {
          const primera = avisada.current === null
          avisada.current = nueva
          manejadores.current.onPosicion?.(nueva, { primera })
        }
      },
      (e) => {
        const denegado = e.code === e.PERMISSION_DENIED
        if (dibujada.current && !denegado) return
        detener()
        if (denegado) { dibujada.current = null; setPosicion(null) }
        fallar(denegado ? 'denegado' : e.code === e.TIMEOUT ? 'tiempo' : 'no_disponible')
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 5_000 },
    )
  }, [detener])

  // Dejar de seguirla a mano (p. ej., si en el inicio eliges otro lugar de la lista).
  const parar = useCallback(() => {
    detener()
    setEstado('inactivo')
  }, [detener])

  return { estado, posicion, centro, seguir, parar }
}
