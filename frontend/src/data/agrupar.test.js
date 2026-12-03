import { test } from 'node:test'
import assert from 'node:assert/strict'
import { agrupar, quitarTapados, resumenGrupo, variasZonas } from './agrupar.js'

test('junta los puntos que se enciman y deja solos los lejanos', () => {
  const grupos = agrupar([{ id: 1, x: 0, y: 0 }, { id: 2, x: 10, y: 0 }, { id: 3, x: 200, y: 0 }], 44)
  assert.deepEqual(grupos.map((g) => g.miembros.map((m) => m.id)), [[1, 2], [3]])
  assert.equal(grupos[0].x, 5)
})

test('al acercar (más píxeles entre puntos) el grupo se separa', () => {
  const lejos = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 30, y: 0 }]
  const cerca = lejos.map((p) => ({ ...p, x: p.x * 4 }))
  assert.equal(agrupar(lejos, 44).length, 1)
  assert.equal(agrupar(cerca, 44).length, 2)
})

test('el resumen cuenta por color y toma la zona que más se repite', () => {
  const r = resumenGrupo([
    { destino: 'Cd. Puebla', color: 'verde' }, { destino: 'Cd. Puebla', color: 'rojo' },
    { destino: 'Cholula', color: 'verde' }, { destino: 'Cd. Puebla', color: 'desconocido' },
  ])
  assert.equal(r.zona, 'Cd. Puebla')
  assert.equal(r.mezcla, true)
  assert.equal(r.n, 4)
  assert.deepEqual(r.porColor, { verde: 2, amarillo: 0, rojo: 1, cerrado: 0, sin_dato: 1 })
})

test('dos tarjetas que chocarían se juntan en una', () => {
  // Dos pares de puntos encimados, a 100 px: como marcadores no chocan, como tarjetas de 140 sí.
  const puntos = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 5, y: 0 }, { id: 3, x: 100, y: 0 }, { id: 4, x: 105, y: 0 }]
  assert.equal(agrupar(puntos, 44).length, 2)
  const [g] = agrupar(puntos, 44, { ancho: 140, alto: 52 })
  assert.deepEqual(g.miembros.map((m) => m.id), [1, 2, 3, 4])
  assert.equal(g.x, 52.5)
})

test('una tarjeta lejos de todo no se toca', () => {
  const puntos = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 5, y: 0 }, { id: 3, x: 400, y: 0 }]
  assert.equal(agrupar(puntos, 44, { ancho: 140, alto: 52 }).length, 2)
})

test('la tarjeta que choca con el lugar elegido se quita; los marcadores sueltos se quedan', () => {
  const grupos = [
    { miembros: [{ id: 1 }, { id: 2 }], x: 100, y: 100 },
    { miembros: [{ id: 3 }, { id: 4 }], x: 400, y: 100 },
    { miembros: [{ id: 5 }], x: 110, y: 100 },
  ]
  const quedan = quitarTapados(grupos, [{ x: 130, y: 90, ancho: 120, alto: 80 }], { ancho: 150, alto: 56 })
  assert.deepEqual(quedan.map((g) => g.miembros[0].id), [3, 5])
  assert.equal(quitarTapados(grupos, [], { ancho: 150, alto: 56 }).length, 3)
})

test('la zona solo se escribe si en el mapa hay más de una', () => {
  assert.equal(variasZonas([{ destino: 'Cd. Puebla' }, { destino: 'Cd. Puebla' }]), false)
  assert.equal(variasZonas([{ destino: 'Cd. Puebla' }, { destino: 'Atlixco' }]), true)
})
