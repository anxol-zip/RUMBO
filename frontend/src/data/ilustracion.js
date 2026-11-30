// Ilustración de un lugar sin foto: un ícono propio según su tipo, sobre un fondo de su color.
// Sin licencias de por medio y funciona sin internet. Funciones puras, con pruebas.

const ICONOS = {
  restaurante: 'cubiertos', mercado: 'cubiertos', cafe: 'cafe',
  museo: 'museo', zona_arqueologica: 'museo', templo: 'edificio',
  parque: 'arbol', mirador: 'arbol', plaza: 'pin', calle: 'pin', barrio: 'pin', pueblo_magico: 'pin', atractivo: 'pin',
}
// Familia de color (index.css: .ilustracion.<familia>): comida, cultura, naturaleza o paseo.
const FAMILIAS = { cubiertos: 'comida', cafe: 'comida', museo: 'cultura', edificio: 'cultura', arbol: 'naturaleza', pin: 'paseo' }

export function ilustracion(tipo) {
  const icono = ICONOS[tipo] ?? 'pin'
  return { icono, familia: FAMILIAS[icono] }
}
