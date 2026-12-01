import { useState } from 'react'
import { textoNivel } from '../../data/genteAhora.js'
import { lugaresPorAfluencia } from '../../data/tablero.js'
import { coincide } from '../../data/texto.js'
import { useIdioma } from '../../i18n/contexto.js'
import IconoEstado from '../IconoEstado.jsx'

// Al lado del mapa: todos los lugares del más al menos lleno (contra su propia normal), con su estado y un atajo a
// "Fijar color" para ese lugar. Va en una caja de la misma altura que el mapa, con scroll adentro (sin "Ver
// todos" ni hueco bajo el mapa), y una búsqueda arriba que se queda fija.
function LugaresAhora({ puntos, onFijar }) {
  const { t } = useIdioma()
  const [busqueda, setBusqueda] = useState('')
  const orden = lugaresPorAfluencia(puntos)
  const visibles = orden.filter((p) => coincide(busqueda, p.nombre, p.destino))
  return (
    <div className="lugares-ahora-caja">
      <div className="lugares-ahora-buscar" role="search">
        <input
          type="search" className="campo" value={busqueda} autoComplete="off" spellCheck={false}
          placeholder={t('tablero.buscarLugar')} aria-label={t('tablero.buscarLugar')}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && busqueda) { e.preventDefault(); setBusqueda('') } }}
        />
        <p className="oculto-accesible" role="status">{busqueda.trim() ? t('buscar.resultados', { n: visibles.length }) : ''}</p>
      </div>
      {/* Con teclado se puede recorrer la lista con las flechas: la región con scroll recibe el foco. */}
      <ul className="lugares-ahora" tabIndex={0} aria-label={t('tablero.lugaresTitulo')}>
        {visibles.length === 0 && <li className="lugares-ahora-vacio">{t('buscar.vacio', { q: busqueda.trim() })}</li>}
        {visibles.map((p) => (
          <li key={p.id} className={p.color === 'cerrado' ? 'apagado' : undefined}>
            <IconoEstado color={p.color} />
            <div className="lugares-ahora-texto">
              <p className="lugares-ahora-nombre">{p.nombre}</p>
              <p className="lugares-ahora-meta">
                {p.ajuste_manual
                  ? <span className="ajuste-etiqueta">{t('tablero.ajustado')}</span>
                  : <>{t(`sem.${p.color}`)}{p.nivel != null && p.color !== 'cerrado' ? `. ${textoNivel(p.nivel, t)}` : ''}</>}
                {p.n_reportes > 0 && <span> · {t(p.n_reportes === 1 ? 'tablero.unReporte' : 'tablero.reportes', { n: p.n_reportes })}</span>}
              </p>
            </div>
            <button type="button" className="boton-texto" onClick={() => onFijar(p.id)} aria-label={t('tablero.fijarLugar', { lugar: p.nombre })}>
              {t('tablero.fijar')}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default LugaresAhora
