import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ilustracion } from './ilustracion.js'

test('cada tipo tiene su ícono y su familia de color', () => {
  assert.deepEqual(ilustracion('restaurante'), { icono: 'cubiertos', familia: 'comida' })
  assert.deepEqual(ilustracion('cafe'), { icono: 'cafe', familia: 'comida' })
  assert.deepEqual(ilustracion('museo'), { icono: 'museo', familia: 'cultura' })
  assert.deepEqual(ilustracion('parque'), { icono: 'arbol', familia: 'naturaleza' })
  assert.deepEqual(ilustracion('atractivo'), { icono: 'pin', familia: 'paseo' })
})

test('un tipo desconocido o vacío usa la ilustración de paseo', () => {
  assert.deepEqual(ilustracion('otro'), { icono: 'pin', familia: 'paseo' })
  assert.deepEqual(ilustracion(undefined), { icono: 'pin', familia: 'paseo' })
})
