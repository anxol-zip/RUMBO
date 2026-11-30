import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anchoGuardado, estiloAncho, limitesAncho } from './anchoPanel.js'

test('con letra normal se guarda lo mismo que se arrastró', () => {
  assert.equal(anchoGuardado(620, 16, 1440), 620)
})

test('con letra más grande se guarda el ancho equivalente a letra normal', () => {
  // 930 px con letra muy grande (24 px por rem) equivalen a 620 px con letra normal.
  assert.equal(anchoGuardado(930, 24, 1920), 620)
  assert.equal(anchoGuardado(775, 20, 1920), 620)
})

test('el mínimo crece con la letra y el máximo deja mapa a la derecha', () => {
  assert.deepEqual(limitesAncho(16, 1440), { minimo: 400, maximo: 1280 })
  assert.deepEqual(limitesAncho(24, 1440), { minimo: 600, maximo: 1280 })
  assert.equal(anchoGuardado(100, 16, 1440), 400)
  assert.equal(anchoGuardado(100, 24, 1440), 400)   // 600 px reales a 24 px por rem
  assert.equal(anchoGuardado(5000, 16, 1440), 1280)
})

test('el estilo está en rem, así que escala junto con el texto', () => {
  assert.equal(estiloAncho(620), 'clamp(25rem, 38.75rem, calc(100vw - 160px))')
  assert.equal(estiloAncho(400), 'clamp(25rem, 25rem, calc(100vw - 160px))')
})
