import { useEffect, useRef, useState } from 'react'

// Hoja inferior del celular, como la de Google Maps: se arrastra desde la manija o el
// encabezado y se acomoda en tres alturas. Empieza plegada, con el mapa en grande; sube al tocar un
// lugar, al buscar o al deslizarla, y se pliega al tocar el mapa. En escritorio no hace nada (panel lateral).
const MOVIL = '(max-width: 820px)'
const ORDEN = ['plegada', 'media', 'alta']
const ASOMADA = 156          // manija (44 px, D5) + encabezado: se sigue viendo cuántos lugares hay
const UMBRAL_MOVIMIENTO = 6  // px antes de considerar que es arrastre y no toque
const VELOCIDAD_RAPIDA = 0.5 // px/ms: un deslizamiento rápido avanza un paso aunque sea corto

// `escala` es la del tamaño de letra elegido: con letra grande, el encabezado de la hoja y la
// barra de arriba miden más, y la hoja plegada debe seguir mostrándolos completos.
// Arriba de la hoja alta queda la barra de búsqueda flotante (8 px + 3rem + 8 px, que crece con la letra).
const SOBRE_ALTA = 64
function medir(alto, escala) {
  return {
    plegada: Math.round(ASOMADA * escala), media: Math.round(alto * 0.58),
    alta: alto - Math.round(SOBRE_ALTA * escala) - 8,
  }
}

const limitar = (v, min, max) => Math.min(max, Math.max(min, v))

export function useHoja(escala = 1) {
  const [movil, setMovil] = useState(() => window.matchMedia(MOVIL).matches)
  const [altoVentana, setAltoVentana] = useState(() => window.innerHeight)
  const alturas = medir(altoVentana, escala)
  const [estado, setEstado] = useState('plegada')
  const [arrastre, setArrastre] = useState(null)   // alto en px mientras el dedo la mueve
  const gesto = useRef(null)

  useEffect(() => {
    const consulta = window.matchMedia(MOVIL)
    const actualizar = () => { setMovil(consulta.matches); setAltoVentana(window.innerHeight) }
    consulta.addEventListener('change', actualizar)
    window.addEventListener('resize', actualizar)
    return () => {
      consulta.removeEventListener('change', actualizar)
      window.removeEventListener('resize', actualizar)
    }
  }, [])

  function soltar(evento, cancelado) {
    const g = gesto.current
    gesto.current = null
    if (!g?.movido) return
    const dy = evento.clientY - g.y
    const velocidad = dy / Math.max(1, evento.timeStamp - g.t)
    const final = g.alto - dy
    let destino
    if (!cancelado && Math.abs(velocidad) > VELOCIDAD_RAPIDA) {
      const paso = velocidad > 0 ? -1 : 1
      destino = ORDEN[limitar(ORDEN.indexOf(estado) + paso, 0, ORDEN.length - 1)]
    } else {
      destino = ORDEN.reduce((a, b) => (Math.abs(alturas[b] - final) < Math.abs(alturas[a] - final) ? b : a))
    }
    setEstado(destino)
    setArrastre(null)
  }

  const zona = {
    onPointerDown(evento) {
      if (!movil || (evento.pointerType === 'mouse' && evento.button !== 0)) return
      gesto.current = { y: evento.clientY, t: evento.timeStamp, alto: alturas[estado], id: evento.pointerId, movido: false }
    },
    onPointerMove(evento) {
      const g = gesto.current
      if (!g) return
      const dy = evento.clientY - g.y
      if (!g.movido) {
        if (Math.abs(dy) < UMBRAL_MOVIMIENTO) return
        // Se captura hasta aquí para que un toque simple siga llegando a la manija como clic.
        g.movido = true
        evento.currentTarget.setPointerCapture(g.id)
      }
      setArrastre(limitar(g.alto - dy, alturas.plegada, alturas.alta))
    },
    onPointerUp: (evento) => soltar(evento, false),
    onPointerCancel: (evento) => soltar(evento, true),
  }

  return {
    movil,
    estado,
    alto: arrastre ?? alturas[estado],
    arrastrando: arrastre !== null,
    plegada: estado === 'plegada' && arrastre === null,
    // La manija alterna entre plegada y media; también funciona con teclado.
    alternar: () => setEstado((e) => (e === 'plegada' ? 'media' : 'plegada')),
    mostrar: () => setEstado((e) => (e === 'plegada' ? 'media' : e)),
    plegar: () => setEstado('plegada'),
    // "Ver todos los lugares" en celular: la hoja sube hasta arriba.
    expandir: () => setEstado('alta'),
    zona,
    asistenteVisible: estado !== 'alta' || arrastre !== null,
  }
}
