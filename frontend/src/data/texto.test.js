import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coincide, normalizar } from './texto.js'

test('normalizar quita acentos y mayúsculas', () => {
  assert.equal(normalizar('Gran Pirámide de CHOLULA'), 'gran piramide de cholula')
  assert.equal(normalizar('Ñandú'), 'nandu')
  assert.equal(normalizar(null), '')
})

test('sin texto todo coincide; con texto, cada palabra en cualquier campo', () => {
  assert.equal(coincide('', 'Museo Amparo'), true)
  assert.equal(coincide('   ', 'Museo Amparo'), true)
  assert.equal(coincide('piramide', 'Zona Arqueológica de Cholula (Gran Pirámide)', 'Cholula'), true)
  assert.equal(coincide('museo puebla', 'Museo Amparo', 'Cd. Puebla'), true)
  assert.equal(coincide('museo atlixco', 'Museo Amparo', 'Cd. Puebla'), false)
  assert.equal(coincide('xyz', 'Catedral', null), false)
})
