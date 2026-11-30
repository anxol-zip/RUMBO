import { useIdioma } from '../i18n/contexto.js'
import Icono from './Icono.jsx'

// Barra de búsqueda de lugares (más de 120 en el catálogo): un rectángulo aparte, arriba del panel lateral y con
// su mismo ancho; en celular flota justo encima de la hoja. Filtra la lista, "Ver todos" y el mapa, por nombre o
// destino, sin importar acentos (data/texto.js). Esc la borra. El número de resultados se anuncia al lector.
function BuscadorLugares({ valor, onCambiar, resultados, style }) {
  const { t } = useIdioma()
  return (
    <div className="buscador-panel" role="search" style={style}>
      <Icono nombre="buscar" />
      <input
        type="search" className="buscador-campo" value={valor} enterKeyHint="search" autoComplete="off" spellCheck={false}
        placeholder={t('buscar.placeholder')} aria-label={t('buscar.etiqueta')}
        onChange={(e) => onCambiar(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape' && valor) { e.preventDefault(); onCambiar('') } }}
      />
      {valor && (
        <button type="button" className="buscador-limpiar" aria-label={t('buscar.limpiar')} onClick={() => onCambiar('')}>
          <Icono nombre="cerrar" />
        </button>
      )}
      <p className="oculto-accesible" role="status">{valor.trim() ? t('buscar.resultados', { n: resultados }) : ''}</p>
    </div>
  )
}

export default BuscadorLugares
