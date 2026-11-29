// Ancho del panel que la persona eligió arrastrando su borde (BordePanel).
//
// Se guarda como el ancho que tendría con la letra normal del navegador (16 px por rem) y se dibuja
// en rem: así, al pasar a letra grande o muy grande (que agrandan el rem de <html>), el panel se
// ensancha en la misma proporción que el texto. Los valores ya guardados en px siguen sirviendo.

export const ANCHO_MINIMO_REM = 25   // el mismo mínimo que .panel-flotante en index.css
export const MARGEN_MAPA = 160       // lo que siempre queda del mapa a la derecha del panel
const PX_POR_REM_BASE = 16

// Mínimo y máximo, en px reales, del ancho que se puede elegir.
export function limitesAncho(pxPorRem, ventana) {
  return { minimo: ANCHO_MINIMO_REM * pxPorRem, maximo: ventana - MARGEN_MAPA }
}

// Del ancho al que se arrastró (px reales) al valor que se guarda (px a letra normal).
export function anchoGuardado(px, pxPorRem, ventana) {
  const { minimo, maximo } = limitesAncho(pxPorRem, ventana)
  const real = Math.min(Math.max(px, minimo), maximo)
  return Math.round(real * PX_POR_REM_BASE / pxPorRem)
}

// El valor de CSS `width` para un ancho guardado: crece con la letra y nunca deja menos de
// MARGEN_MAPA de mapa (ni baja del mínimo del panel).
export function estiloAncho(guardado) {
  const rem = Math.round(guardado / PX_POR_REM_BASE * 1000) / 1000
  return `clamp(${ANCHO_MINIMO_REM}rem, ${rem}rem, calc(100vw - ${MARGEN_MAPA}px))`
}

// px reales por rem en este momento (cambia con la letra elegida y con la del navegador).
export function pxPorRemActual() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || PX_POR_REM_BASE
}
