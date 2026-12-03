// Agrupar marcadores que se enciman al alejar el mapa (sin React ni Leaflet, para poder probarlo).
// Se trabaja en píxeles del mapa al zoom actual: dos lugares se juntan si sus centros quedan a menos de
// `radio` px, que es más o menos lo que mide un marcador. Al acercar, las distancias en píxeles crecen y
// los grupos se separan solos.

export const ORDEN_COLORES = ['verde', 'amarillo', 'rojo', 'cerrado', 'sin_dato']

// puntos: [{ id, x, y, ... }] ya proyectados. Devuelve [{ miembros, x, y }] con el centro de cada grupo.
// Codicioso y estable: recorre en el orden dado y mete cada punto en el primer grupo cuyo centro esté
// cerca; si ninguno, abre uno nuevo. Con ~150 lugares es instantáneo.
// tarjeta = { ancho, alto } en px: un grupo se dibuja como tarjeta, más grande que un marcador, así que
// después se juntan las tarjetas que chocarían con otra tarjeta o con un marcador suelto.
export function agrupar(puntos, radio, tarjeta = null) {
  const grupos = []
  const r2 = radio * radio
  for (const p of puntos) {
    const g = grupos.find((c) => (c.x - p.x) ** 2 + (c.y - p.y) ** 2 < r2)
    if (g) {
      g.miembros.push(p)
      g.x += (p.x - g.x) / g.miembros.length      // el centro se mueve al promedio
      g.y += (p.y - g.y) / g.miembros.length
    } else {
      grupos.push({ miembros: [p], x: p.x, y: p.y })
    }
  }
  return tarjeta ? juntarTarjetas(grupos, radio, tarjeta) : grupos
}

// El lugar elegido (y la alternativa de "Mejor ve a…") se dibuja solo, con su etiqueta encima, y nunca se agrupa.
// Si una tarjeta quedaría encima o debajo de él, se quita mientras siga elegido: así no se enciman. Sus lugares
// vuelven a aparecer al acercar, al mover el zoom o al cerrar la ficha.
// obstaculos: [{ x, y, ancho, alto }] centrados, en px. Los marcadores sueltos se quedan (el elegido va encima).
export function quitarTapados(grupos, obstaculos, tarjeta) {
  if (!obstaculos.length) return grupos
  return grupos.filter((g) => g.miembros.length === 1 || !obstaculos.some((o) =>
    Math.abs(g.x - o.x) < (tarjeta.ancho + o.ancho) / 2 && Math.abs(g.y - o.y) < (tarjeta.alto + o.alto) / 2))
}

// Medio ancho y medio alto de lo que se dibuja: tarjeta si es grupo, marcador (radio) si va solo.
const medio = (g, radio, tarjeta) => (g.miembros.length > 1 ? [tarjeta.ancho / 2, tarjeta.alto / 2] : [radio / 2, radio / 2])

function juntarTarjetas(grupos, radio, tarjeta) {
  let cambio = true
  while (cambio) {
    cambio = false
    for (let i = 0; i < grupos.length && !cambio; i++) {
      for (let j = i + 1; j < grupos.length && !cambio; j++) {
        const a = grupos[i]
        const b = grupos[j]
        if (a.miembros.length === 1 && b.miembros.length === 1) continue     // dos marcadores ya se revisaron
        const [aw, ah] = medio(a, radio, tarjeta)
        const [bw, bh] = medio(b, radio, tarjeta)
        if (Math.abs(a.x - b.x) < aw + bw && Math.abs(a.y - b.y) < ah + bh) {
          const n = a.miembros.length + b.miembros.length
          grupos[i] = { miembros: [...a.miembros, ...b.miembros], x: (a.x * a.miembros.length + b.x * b.miembros.length) / n,
            y: (a.y * a.miembros.length + b.y * b.miembros.length) / n }
          grupos.splice(j, 1)
          cambio = true
        }
      }
    }
  }
  return grupos
}

// Lo que dice la etiqueta de un grupo: la zona que más se repite, cuántos lugares y cuántos de cada color.
// mezcla = true si hay lugares de más de una zona.
export function resumenGrupo(miembros) {
  const zonas = new Map()
  const porColor = Object.fromEntries(ORDEN_COLORES.map((c) => [c, 0]))
  for (const m of miembros) {
    zonas.set(m.destino, (zonas.get(m.destino) ?? 0) + 1)
    porColor[m.color in porColor ? m.color : 'sin_dato'] += 1
  }
  const [zona] = [...zonas.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['']
  return { zona, mezcla: zonas.size > 1, n: miembros.length, porColor }
}

// ¿Vale la pena escribir la zona en las tarjetas? Solo si en lo que se ve del mapa hay lugares de más de una
// (Puebla y Cholula, por ejemplo). Dentro de la ciudad casi todo es "Cd. Puebla" y repetirlo en cada tarjeta
// no dice nada: ahí la tarjeta dice solo cuántos lugares hay y cómo están ahora.
export function variasZonas(puntos) {
  return new Set(puntos.map((p) => p.destino)).size > 1
}
