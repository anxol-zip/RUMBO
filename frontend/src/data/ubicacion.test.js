import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PASO_MARCADOR, PASO_ORIGEN, debeActualizar, leerGps, redondear, urlComoLlegar } from './ubicacion.js'

const ZOCALO = { id: 1, lat: 19.0433, lon: -98.1981 }
const CATEDRAL = { id: 2, lat: 19.0428, lon: -98.1986 }
const PUNTOS = [ZOCALO, CATEDRAL]
const lectura = (lat, lon, precision = 10, t = 0) => ({ lat, lon, precision, t })

test('una lectura confiable en la región sirve, y da el lugar más cercano como respaldo', () => {
  const r = leerGps(PUNTOS, lectura(19.04285, -98.19855))
  assert.equal(r.tipo, 'ok')
  assert.equal(r.punto.id, 2)
  assert.ok(r.distancia < 20)
  // Ya no hace falta estar a 2 km de un lugar: a 10 km (en Cholula, por ejemplo) también sirve.
  assert.equal(leerGps(PUNTOS, lectura(19.0633, -98.3064)).tipo, 'ok')
})

test('una lectura aproximada o fuera de la región no sirve', () => {
  assert.deepEqual(leerGps(PUNTOS, lectura(19.0433, -98.1981, 5000)), { tipo: 'aproximada' })
  const lejos = leerGps(PUNTOS, lectura(19.4326, -99.1332))   // Ciudad de México
  assert.equal(lejos.tipo, 'lejos')
  assert.ok(lejos.distancia > 100_000)
  assert.equal(leerGps([], lectura(19.0433, -98.1981)).tipo, 'lejos')
})

test('solo sale la posición redondeada a ~100 m, sin precisión ni hora', () => {
  assert.deepEqual(redondear(lectura(19.043349, -98.198151, 12, 99)), { lat: 19.043, lon: -98.198 })
  assert.equal(redondear(null), null)
})

test('"Cómo llegar" sale del lugar elegido; con ubicación, de la del teléfono', () => {
  const base = 'https://www.google.com/maps/dir/?api=1&destination=19.0428,-98.1986'
  assert.equal(urlComoLlegar(base, { lat: 19.0433, lon: -98.1981 }),
    'https://www.google.com/maps/dir/?api=1&destination=19.0428%2C-98.1986&origin=19.0433%2C-98.1981')
  assert.equal(urlComoLlegar(base, null), base)
})

test('"Cómo llegar" no toca enlaces que no son de Google Maps', () => {
  assert.equal(urlComoLlegar('javascript:alert(1)', { lat: 1, lon: 2 }), 'javascript:alert(1)')
  assert.equal(urlComoLlegar('https://otro.example/maps', { lat: 1, lon: 2 }), 'https://otro.example/maps')
  assert.equal(urlComoLlegar('no es url', { lat: 1, lon: 2 }), 'no es url')
  assert.equal(urlComoLlegar(undefined, { lat: 1, lon: 2 }), undefined)
})

test('la primera lectura siempre cuenta', () => {
  assert.equal(debeActualizar(null, lectura(19.0433, -98.1981), PASO_ORIGEN), true)
})

test('moverse menos que el paso no actualiza; moverse más, sí', () => {
  const antes = lectura(19.0433, -98.1981, 10, 0)
  assert.equal(debeActualizar(antes, lectura(19.04332, -98.1981, 10, 1000), PASO_MARCADOR), false)   // ~2 m
  assert.equal(debeActualizar(antes, lectura(19.04340, -98.1981, 10, 1000), PASO_MARCADOR), true)    // ~11 m
  assert.equal(debeActualizar(antes, lectura(19.04340, -98.1981, 10, 1000), PASO_ORIGEN), false)     // ~11 m < 25 m
  assert.equal(debeActualizar(antes, lectura(19.04360, -98.1981, 10, 1000), PASO_ORIGEN), true)      // ~33 m
})

test('el marcador se redibuja si mejora la precisión o pasa el tiempo; el origen no', () => {
  const antes = lectura(19.0433, -98.1981, 100, 0)
  assert.equal(debeActualizar(antes, lectura(19.0433, -98.1981, 30, 1000), PASO_MARCADOR), true)
  assert.equal(debeActualizar(antes, lectura(19.0433, -98.1981, 100, 16_000), PASO_MARCADOR), true)
  assert.equal(debeActualizar(antes, lectura(19.0433, -98.1981, 100, 16_000), PASO_ORIGEN), false)
})
