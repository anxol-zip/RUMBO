// Las acciones (calcular, ubicar, enviar, guardar) cargan con el logo de RUMBO en movimiento: sus 2 puntos giran
// en horizontal, uno pasa al frente (más grande) y el otro atrás (más chico). Las pantallas y componentes nuevos
// cargan con su esqueleto (Esqueleto.jsx). Es decorativo: quien lo usa deja su texto ("Calculando…") a la vista
// o, si no cabe, para el lector de pantalla.
function CargandoRumbo({ className = '' }) {
  return <span className={`cargando-rumbo${className ? ` ${className}` : ''}`} aria-hidden="true"><span /><span /></span>
}

export default CargandoRumbo
