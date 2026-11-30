// Búsqueda de texto sin importar acentos ni mayúsculas: "Catedral" encuentra "catedral" y "Tonantzintla",
// "tonantzintla". La usan el selector de lugar, la barra de búsqueda del panel y la lista del Dashboard.

// "Cholula, Pirámide" → "cholula, piramide"
export const normalizar = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// ¿El texto de búsqueda aparece en alguno de los campos? Sin texto, todo coincide.
// Cada palabra se busca por separado: "museo puebla" encuentra "Museo Amparo" en "Cd. Puebla".
export function coincide(busqueda, ...campos) {
  const palabras = normalizar(busqueda).trim().split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return true
  const texto = normalizar(campos.filter(Boolean).join(' '))
  return palabras.every((p) => texto.includes(p))
}
