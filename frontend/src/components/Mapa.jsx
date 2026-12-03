import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { CAPAS } from './capaBase.js'
import CapaCalor from './CapaCalor.jsx'
import ControlesMapa from './ControlesMapa.jsx'
import LeyendaMapa from './LeyendaMapa.jsx'
import { iconoGrupo, iconoSemaforo } from './marcadores.js'
import { agrupar, quitarTapados, resumenGrupo, variasZonas } from '../data/agrupar.js'
import { ESCALA_MARCADOR, usePreferencias } from '../preferencias/contexto.js'

const RADIO_INICIAL_M = 2000     // al entrar: tu ubicación y lo que hay alrededor
const RADIO_CERCA_M = 800        // el lugar elegido está donde ya estás
const ZOOM_GPS = 16              // al centrar en tu ubicación real
const ZOOM_SUELTOS = 17          // de aquí para arriba (calle), cada lugar va solo aunque esté pegado a otro
const ICONO_YO = L.divIcon({ className: '', html: '<div class="marcador-yo"></div>', iconSize: [22, 22], iconAnchor: [11, 11] })

// Lo que tapan el panel (escritorio) o la hoja inferior (celular), para encuadrar en lo que se ve.
// `panelAncho` es el ancho real del panel: cambia con la barra ampliada y con el tamaño de letra.
// En escritorio la leyenda tapa la esquina superior derecha: se deja libre su ancho a la derecha (como en
// el mapa del panel de la Secretaría), para que el lugar elegido y su etiqueta no queden debajo.
// En celular la leyenda es chica y va arriba a la izquierda: ya cabe en el margen de arriba.
function margenes(tamano, margenInferior, panelAncho, leyendaAncho = 0) {
  if (tamano.x <= 820) return { paddingTopLeft: [32, 96], paddingBottomRight: [64, margenInferior + 32] }
  return { paddingTopLeft: [panelAncho + 56, 64], paddingBottomRight: [Math.max(96, leyendaAncho + 40), 64] }
}

// Lo que hay que dejar libre a la derecha por la leyenda: su ancho real (crece con el tamaño de letra; vive
// junto al mapa, en el mismo contenedor) más media etiqueta, porque la etiqueta del lugar elegido va
// centrada sobre su marcador y sobresale hacia la derecha.
function anchoLeyenda(mapa) {
  const leyenda = mapa.getContainer().parentElement?.querySelector('.leyenda-mapa')?.offsetWidth ?? 0
  const etiquetas = [...mapa.getContainer().querySelectorAll('.etiqueta-mapa')].map((e) => e.offsetWidth / 2)
  return leyenda + Math.max(0, ...etiquetas)
}

// Mueve la cámara: al entrar, a tu ubicación; al elegir un lugar, a ti y al lugar (y a la
// alternativa, si la hay); al pedir tu ubicación (`centro`), a esa posición, o a ti y al lugar
// elegido si hay uno. Al volver a la lista se queda donde está. Si el GPS falla no se mueve: no
// hay posición de respaldo. Caminar con la ubicación en tiempo real mueve tu punto, no la cámara.
function Camara({ yo, enfoque, margenInferior, panelAncho, centro }) {
  const mapa = useMap()
  // La hoja cambia de alto al arrastrarla: se guarda en un ref para usar el valor más
  // reciente al encuadrar, sin volver a encuadrar cada vez que se mueve.
  const inferior = useRef(margenInferior)
  useEffect(() => { inferior.current = margenInferior }, [margenInferior])
  const izquierdo = useRef(panelAncho)
  useEffect(() => { izquierdo.current = panelAncho }, [panelAncho])
  const inicio = useRef(false)
  const enfocados = useRef(enfoque)
  useEffect(() => { enfocados.current = enfoque }, [enfoque])

  const encuadrar = useCallback((latlngs, animar) => {
    let limites = latlngs.length === 1 ? L.latLng(latlngs[0]).toBounds(RADIO_INICIAL_M) : L.latLngBounds(latlngs)
    // Si el lugar elegido es donde ya estás, no hay nada que encuadrar: se muestran sus alrededores.
    if (limites.getNorthEast().distanceTo(limites.getSouthWest()) < 300) limites = limites.getCenter().toBounds(RADIO_CERCA_M)
    const opciones = { ...margenes(mapa.getSize(), inferior.current, izquierdo.current, anchoLeyenda(mapa)), maxZoom: 16 }
    if (animar) mapa.flyToBounds(limites, { ...opciones, duration: 0.8 })
    else mapa.fitBounds(limites, opciones)
  }, [mapa])

  useEffect(() => {
    if (!yo || inicio.current) return
    inicio.current = true
    encuadrar([yo], false)
  }, [yo, encuadrar])

  // panelAncho: al abrir una ficha el panel crece a media pantalla, y el encuadre se rehace con su
  // ancho nuevo para que el lugar no quede detrás.
  useEffect(() => {
    if (yo && enfoque.length > 0) encuadrar([yo, ...enfoque], true)
  }, [enfoque, yo, encuadrar, panelAncho])

  // Al pedir tu ubicación (cada vez es un objeto nuevo): con un lugar elegido se encuadran los dos;
  // si no, se centra ahí. Si es aproximada, se encuadra su círculo de precisión completo en vez de
  // acercarse como si fuera exacta.
  useEffect(() => {
    if (!centro) return
    if (enfocados.current.length > 0) return encuadrar([[centro.lat, centro.lon], ...enfocados.current], true)
    const punto = L.latLng(centro.lat, centro.lon)
    const opciones = { ...margenes(mapa.getSize(), inferior.current, izquierdo.current, anchoLeyenda(mapa)), maxZoom: ZOOM_GPS, duration: 0.8 }
    if (centro.precision > 150) mapa.flyToBounds(punto.toBounds(centro.precision * 2), opciones)
    else mapa.flyToBounds(punto.toBounds(RADIO_CERCA_M / 2), opciones)
  }, [centro, mapa, encuadrar])

  return null
}

// Marcadores del semáforo. Al alejar, los que se enciman se juntan en una tarjeta con cuántos lugares hay y
// cuántos de cada color ahora (data/agrupar.js); al acercar se vuelven a separar. Se recalcula al terminar cada
// zoom, en píxeles de ese zoom. El lugar elegido y la alternativa de "Mejor ve a…" nunca se agrupan: siempre se
// ven con su etiqueta, y la tarjeta que les quedaría encima se quita mientras estén elegidos.
// La zona (Cd. Puebla, Atlixco…) solo se escribe en las tarjetas cuando en el mapa se ve más de una.
// Tocar un grupo acerca el mapa hasta que se separan sus lugares (`onAbrirGrupo(mapa, latlngs, centro)`).
const etiquetaCorta = (p) => p.nombre.split(' (')[0]

function Marcadores({ puntos, seleccionadoId, destacadoId, tamano, onSeleccionar, onAbrirGrupo, textos }) {
  const mapa = useMap()
  const [zoom, setZoom] = useState(() => mapa.getZoom())
  const [limites, setLimites] = useState(() => mapa.getBounds())
  useMapEvents({ zoomend: () => setZoom(mapa.getZoom()), moveend: () => setLimites(mapa.getBounds()) })
  const destacados = puntos.filter((p) => p.id === seleccionadoId || p.id === destacadoId)
  const grupos = useMemo(() => {
    const resto = puntos.filter((p) => p.id !== seleccionadoId && p.id !== destacadoId)
    if (zoom >= ZOOM_SUELTOS) return resto.map((p) => ({ miembros: [p] }))
    const proyectar = (p) => mapa.project([p.lat, p.lon], zoom)
    const escala = tamano / 44
    const tarjeta = { ancho: 150 * escala, alto: 60 * escala }
    const juntos = agrupar(resto.map((p) => { const q = proyectar(p); return { ...p, x: q.x, y: q.y } }), tamano * 1.1, tarjeta)
    // Lo que ocupa cada lugar elegido: su marcador y, encima, la etiqueta con el nombre (se estima su ancho).
    const obstaculos = puntos.filter((p) => p.id === seleccionadoId || p.id === destacadoId).map((p) => {
      const q = proyectar(p)
      const arriba = q.y - tamano * 0.7 - 36 * escala
      const abajo = q.y + tamano / 2
      return { x: q.x, y: (arriba + abajo) / 2, ancho: Math.max(tamano, (etiquetaCorta(p).length * 8.5 + 28) * escala), alto: abajo - arriba }
    })
    return quitarTapados(juntos, obstaculos, tarjeta)
  }, [puntos, seleccionadoId, destacadoId, zoom, tamano, mapa])
  const conZona = useMemo(() => variasZonas(puntos.filter((p) => limites.contains([p.lat, p.lon]))), [puntos, limites])

  const marcador = (p) => {
    const elegido = p.id === seleccionadoId
    const propuesto = p.id === destacadoId
    return (
      <Marker
        key={p.id}
        position={[p.lat, p.lon]}
        icon={iconoSemaforo(p.color, { seleccionado: elegido || propuesto, propuesto, tamano })}
        title={`${p.nombre}: ${textos.semaforo[p.color]}`}
        alt={`${p.nombre}: ${textos.semaforo[p.color]}`}
        zIndexOffset={elegido || propuesto ? 1000 : 0}
        eventHandlers={{ click: () => onSeleccionar(p.id) }}
      >
        {(elegido || propuesto) && (
          <Tooltip permanent direction="top" offset={[0, -Math.round(tamano * 0.7)]} className={`etiqueta-mapa${propuesto ? ' propuesta' : ''}`}>
            {etiquetaCorta(p)}
          </Tooltip>
        )}
      </Marker>
    )
  }

  return <>
    {grupos.map((g) => {
      if (g.miembros.length === 1) return marcador(g.miembros[0])
      const r = resumenGrupo(g.miembros)
      const zona = !conZona ? null : r.mezcla ? textos.grupo.yOtras(r.zona) : r.zona
      const total = textos.grupo.lugares(r.n)
      const detalle = Object.entries(r.porColor).filter(([, n]) => n > 0).map(([c, n]) => `${n} ${textos.semaforo[c].toLowerCase()}`).join(', ')
      const etiqueta = textos.grupo.etiqueta({ lugares: zona ? `${zona}: ${total}` : total, detalle })
      const centro = mapa.unproject([g.x, g.y], zoom)
      return (
        <Marker
          // La zona va en la clave: Leaflet fija title y alt al crear el marcador; si aparece o se va, se crea de nuevo.
          key={`grupo-${zona ?? ''}-${g.miembros.map((m) => m.id).join('-')}`}
          position={centro}
          icon={iconoGrupo(r, total, zona)}
          title={etiqueta}
          alt={etiqueta}
          zIndexOffset={500}
          eventHandlers={{ click: () => onAbrirGrupo(mapa, g.miembros.map((m) => [m.lat, m.lon]), centro) }}
        />
      )
    })}
    {destacados.map(marcador)}
  </>
}

// Acerca el mapa hasta los lugares de un grupo, dejando libre lo que tapan el panel o la hoja. Siempre acerca:
// si sus lugares ya caben en pantalla (un grupo grande), encuadrarlos no cambiaría el zoom y el grupo seguiría
// junto, así que entonces se acerca dos niveles sobre la tarjeta.
function useAbrirGrupo(margenInferior, panelAncho) {
  const datos = useRef({ margenInferior, panelAncho })
  useEffect(() => { datos.current = { margenInferior, panelAncho } }, [margenInferior, panelAncho])
  return useCallback((mapa, latlngs, centro) => {
    const { margenInferior: inferior, panelAncho: ancho } = datos.current
    const m = margenes(mapa.getSize(), inferior, ancho, anchoLeyenda(mapa))
    const limites = L.latLngBounds(latlngs)
    const actual = mapa.getZoom()
    const encuadre = Math.min(ZOOM_SUELTOS, mapa.getBoundsZoom(limites, false, L.point(m.paddingTopLeft).add(m.paddingBottomRight)))
    if (encuadre >= actual + 1) mapa.flyToBounds(limites, { ...m, maxZoom: ZOOM_SUELTOS, duration: 0.6 })
    else mapa.flyTo(centro, Math.min(ZOOM_SUELTOS, actual + 2), { duration: 0.6 })
  }, [])
}

// Mapa del turista: calor de afluencia abajo, semáforo encima y tu ubicación.
// "Tu ubicación" es la del GPS si el turista la pidió y el navegador la dio con buena precisión
// (`gps`, ya filtrado en Turista; se mueve contigo); si no, el lugar que eligió en el inicio. Una ubicación aproximada
// (Wi-Fi o IP, kilómetros de error) no mueve el mapa: es lo que lo mandaba "a otro lado".
// Las coordenadas se quedan en el celular: nunca se envían (RN_07).
// Tocar el mapa (no un marcador ni un grupo: esos no propagan el clic) pliega la hoja del celular.
function TocarMapa({ onTocar }) {
  useMapEvents({ click: () => onTocar?.() })
  return null
}

function Mapa({ puntos, seleccionadoId, destacadoId, origen, gps, centro, buscando, onUbicar, aviso, margenInferior, panelAncho = 400, onSeleccionar, onTocarMapa, textos }) {
  const { letra } = usePreferencias()
  const tamano = Math.round(44 * ESCALA_MARCADOR[letra])
  const yo = gps ? [gps.lat, gps.lon] : (origen ? [origen.lat, origen.lon] : null)
  // Para la cámara, "tú" es donde se centró al pedir la ubicación (no cada paso que das) o el lugar
  // elegido. Depende solo de coordenadas: volver a dibujar el mapa no vuelve a mover la cámara.
  const camara = gps ? (centro ?? gps) : origen
  const [cLat, cLon] = [camara?.lat, camara?.lon]
  const yoCamara = useMemo(() => (cLat == null ? null : [cLat, cLon]), [cLat, cLon])
  const seleccionado = puntos.find((p) => p.id === seleccionadoId)
  const destacado = puntos.find((p) => p.id === destacadoId)
  // Depende solo de coordenadas: recargar el semáforo cada minuto no vuelve a mover la cámara.
  const [sLat, sLon, dLat, dLon] = [seleccionado?.lat, seleccionado?.lon, destacado?.lat, destacado?.lon]
  const enfoque = useMemo(
    () => [[sLat, sLon], [dLat, dLon]].filter(([lat]) => lat != null),
    [sLat, sLon, dLat, dLon],
  )
  const abrirGrupo = useAbrirGrupo(margenInferior, panelAncho)

  return (
    <div className="mapa" aria-label={textos.etiqueta}>
      <MapContainer center={[19.04, -98.2]} zoom={13} zoomControl={false} style={{ height: '100%', width: '100%' }}>
        {CAPAS.map((c) => <TileLayer key={c.url} {...c} />)}
        <CapaCalor puntos={puntos} />
        <Marcadores puntos={puntos} seleccionadoId={seleccionadoId} destacadoId={destacadoId} tamano={tamano}
          onSeleccionar={onSeleccionar} onAbrirGrupo={abrirGrupo} textos={textos} />
        {gps && (
          <Circle
            center={[gps.lat, gps.lon]}
            radius={gps.precision}
            className="precision-gps"
            pathOptions={{ color: '#e4007c', weight: 1, fillOpacity: 0.08 }}
            interactive={false}
          />
        )}
        {yo && (
          <Marker position={yo} icon={ICONO_YO} title={gps ? textos.tu : textos.elegido} alt={gps ? textos.tu : textos.elegido}
            zIndexOffset={2000} interactive={false} keyboard={false} />
        )}
        <Camara yo={yoCamara} enfoque={enfoque} margenInferior={margenInferior} panelAncho={panelAncho} centro={centro} />
        <ControlesMapa onUbicar={onUbicar} buscando={buscando} textos={textos.controles} />
        <TocarMapa onTocar={onTocarMapa} />
      </MapContainer>
      <LeyendaMapa textos={textos.leyenda} />
      {aviso && <p key={aviso.id} className="aviso-mapa" role="status">{aviso.texto}</p>}
    </div>
  )
}

export default Mapa
