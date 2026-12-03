import L from 'leaflet'
import { svgForma } from '../data/formas.js'
import { ORDEN_COLORES } from '../data/agrupar.js'

// Marcador del semáforo: forma + color + ícono (nunca solo color, WCAG). Lo usan el mapa
// del turista y el del panel. El tamaño crece con la letra (ESCALA_MARCADOR).
// "propuesto" es la alternativa de "Mejor ve a…": borde rosa para distinguirla del lugar pedido.
export function iconoSemaforo(color, { seleccionado = false, propuesto = false, tamano = 44 } = {}) {
  const t = seleccionado ? Math.round(tamano * 1.3) : tamano
  const clases = `marcador ${color}${seleccionado ? ' seleccionado' : ''}${propuesto ? ' propuesto' : ''}`
  return L.divIcon({
    className: '',
    html: `<div class="${clases}" style="width:${t}px;height:${t}px">${svgForma(color)}</div>`,
    iconSize: [t, t],
    iconAnchor: [t / 2, t / 2],
  })
}

const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Grupo de lugares que se enciman al alejar: una tarjeta con cuántos lugares son y cuántos hay de cada color
// ahora (con su forma, igual que la leyenda). Sin tamaño fijo: el CSS la centra sobre el punto.
// resumen: data/agrupar.js · resumenGrupo. total: "5 lugares". zona: "Atlixco", o null si no hace falta.
export function iconoGrupo(resumen, total, zona = null) {
  const chips = ORDEN_COLORES.filter((c) => resumen.porColor[c] > 0)
    .map((c) => `<span class="grupo-color">${svgForma(c)}<span>${resumen.porColor[c]}</span></span>`).join('')
  return L.divIcon({
    className: '',
    iconSize: null,
    html: `<div class="grupo-mapa"><span class="grupo-titulo"><span class="grupo-total">${escapar(total)}</span>`
      + (zona ? `<span class="grupo-zona">${escapar(zona)}</span>` : '') + '</span>'
      + `<span class="grupo-colores">${chips}</span></div>`,
  })
}
