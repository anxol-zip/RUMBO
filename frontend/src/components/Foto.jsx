import { useRef, useState } from 'react'
import { FOTOS, rutaFoto } from '../data/fotos.js'
import { ilustracion } from '../data/ilustracion.js'
import { useIdioma } from '../i18n/contexto.js'
import Icono from './Icono.jsx'

// Foto de un lugar. "mini" es decorativa (el nombre va al lado); "grande" lleva texto
// alternativo y, si se pide, el crédito que exige la licencia (encima de la foto, abajo a la izquierda).
// "ampliable" agrega un botón para verla en grande en una ventana (dialog: Esc la cierra). La ventana
// muestra la foto completa, sin el recorte 3:2 (rutaFoto 'completa'), con su proporción real; si esa
// versión no carga, muestra la grande.
//
// Un lugar sin foto propia muestra, en la ficha, la foto de Google Places si llegó (`google`: enlace temporal
// y autores, que se citan; no se guarda) y, si no, una ilustración de su tipo (`tipo`, data/ilustracion.js).
function Foto({ id, nombre, tamano = 'grande', credito = false, ampliable = false, tipo, google = null }) {
  const { t } = useIdioma()
  const ventana = useRef(null)
  // Del visor: si la versión completa cargó y su proporción. Se guarda con su id: si la misma Foto pasa a
  // otro lugar, se empieza de nuevo.
  const [visor, setVisor] = useState({ id, completa: true, proporcion: null })
  const ampliada = visor.id === id ? visor : { id, completa: true, proporcion: null }
  const foto = FOTOS[id]
  if (!foto && google && tamano === 'grande') {
    const autores = google.autores.map((a) => a.nombre).join(', ')
    return (
      <figure className="foto grande con-credito foto-google">
        <img src={google.url} alt={t('foto.alt', { nombre })} width={900} height={600} decoding="async" referrerPolicy="no-referrer" />
        <figcaption>
          {google.autores[0]?.uri
            ? <a href={google.autores[0].uri} target="_blank" rel="noreferrer"><Icono nombre="camara" />{t('foto.creditoGoogle', { autor: autores })}</a>
            : <span><Icono nombre="camara" />{t('foto.creditoGoogle', { autor: autores || 'Google' })}</span>}
        </figcaption>
      </figure>
    )
  }
  if (!foto) {
    const { icono, familia } = ilustracion(tipo)
    return <div className={`foto ${tamano} ilustracion ${familia}`} aria-hidden="true"><Icono nombre={icono} /></div>
  }
  const [ancho, alto] = tamano === 'mini' ? [200, 200] : [900, 600]
  const alt = tamano === 'mini' ? '' : t('foto.alt', { nombre })
  const textoCredito = t('foto.credito', { autor: foto.autor, licencia: foto.licencia })
  return (
    <figure className={`foto ${tamano}${credito ? ' con-credito' : ''}`}>
      <img src={rutaFoto(id, tamano)} alt={alt} width={ancho} height={alto} loading="lazy" decoding="async" />
      {ampliable && (
        <>
          <button type="button" className="foto-ampliar" onClick={() => ventana.current?.showModal()} aria-label={t('foto.ampliar', { nombre })}>
            <Icono nombre="expandir" />
          </button>
          <dialog ref={ventana} className="foto-ventana" aria-label={alt} onClick={(e) => { if (e.target === ventana.current) ventana.current.close() }}>
            <img
              className="foto-ampliada" alt={alt} loading="lazy" decoding="async"
              src={rutaFoto(id, ampliada.completa ? 'completa' : 'grande')}
              style={ampliada.proporcion ? { '--proporcion': ampliada.proporcion } : undefined}
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setVisor({ ...ampliada, proporcion: Math.round((w / h) * 1000) / 1000 })
              }}
              onError={() => { if (ampliada.completa) setVisor({ id, completa: false, proporcion: null }) }}
            />
            <button type="button" className="foto-cerrar" onClick={() => ventana.current?.close()} aria-label={t('foto.cerrar')}>
              <Icono nombre="cerrar" />
            </button>
          </dialog>
        </>
      )}
      {credito && (
        <figcaption>
          <a href={foto.pagina} target="_blank" rel="noreferrer"><Icono nombre="camara" />{textoCredito}</a>
        </figcaption>
      )}
    </figure>
  )
}

export default Foto
