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
// Un lugar sin foto propia muestra la foto de Google Places si llegó (`google`: enlace temporal y autores, que se
// citan; no se guarda; en la ficha también se amplía) y, si no, una ilustración de su tipo (`tipo`,
// data/ilustracion.js). En la miniatura no cabe el crédito completo: lleva la marca "Google" y los autores en el
// título; el crédito completo va en la ficha. `onFallaGoogle`: el enlace de Google ya no carga (caducó).
function Foto({ id, nombre, tamano = 'grande', credito = false, ampliable = false, tipo, google = null, onFallaGoogle }) {
  const { t } = useIdioma()
  const ventana = useRef(null)
  // Del visor: si la versión completa cargó y su proporción. Se guarda con su id: si la misma Foto pasa a
  // otro lugar, se empieza de nuevo.
  const [visor, setVisor] = useState({ id, completa: true, proporcion: null })
  const ampliada = visor.id === id ? visor : { id, completa: true, proporcion: null }
  const foto = FOTOS[id]
  const deGoogle = Boolean(!foto && google)
  if (!foto && !deGoogle) {
    const { icono, familia } = ilustracion(tipo)
    return <div className={`foto ${tamano} ilustracion ${familia}`} aria-hidden="true"><Icono nombre={icono} /></div>
  }
  const [ancho, alto] = tamano === 'mini' ? [200, 200] : [900, 600]
  const alt = tamano === 'mini' ? '' : t('foto.alt', { nombre })
  // La de Google ya viene sin recortar (solo la portada la recorta con CSS): el visor usa el mismo enlace.
  const src = deGoogle ? google.url : rutaFoto(id, tamano)
  const srcAmpliada = deGoogle ? google.url : rutaFoto(id, ampliada.completa ? 'completa' : 'grande')
  const autoresGoogle = deGoogle ? google.autores.map((a) => a.nombre).join(', ') || 'Google' : ''
  const enlaceCredito = deGoogle ? google.autores[0]?.uri : foto.pagina
  const textoCredito = deGoogle
    ? t('foto.creditoGoogle', { autor: autoresGoogle })
    : t('foto.credito', { autor: foto.autor, licencia: foto.licencia })
  // El crédito de Google siempre va, lo exigen sus términos: completo en la grande, como marca en la miniatura.
  const mostrarCredito = tamano === 'grande' && (credito || deGoogle)
  return (
    <figure className={`foto ${tamano}${mostrarCredito ? ' con-credito' : ''}${deGoogle ? ' foto-google' : ''}`}
      title={deGoogle && tamano === 'mini' ? textoCredito : undefined}>
      <img src={src} alt={alt} width={ancho} height={alto} loading={deGoogle ? undefined : 'lazy'} decoding="async"
        referrerPolicy={deGoogle ? 'no-referrer' : undefined} onError={deGoogle ? onFallaGoogle : undefined} />
      {deGoogle && tamano === 'mini' && <span className="foto-google-marca" aria-hidden="true">Google</span>}
      {ampliable && (
        <>
          <button type="button" className="foto-ampliar" onClick={() => ventana.current?.showModal()} aria-label={t('foto.ampliar', { nombre })}>
            <Icono nombre="expandir" />
          </button>
          <dialog ref={ventana} className="foto-ventana" aria-label={alt} onClick={(e) => { if (e.target === ventana.current) ventana.current.close() }}>
            <img
              className="foto-ampliada" alt={alt} loading="lazy" decoding="async"
              src={srcAmpliada} referrerPolicy={deGoogle ? 'no-referrer' : undefined}
              style={ampliada.proporcion ? { '--proporcion': ampliada.proporcion } : undefined}
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setVisor({ ...ampliada, proporcion: Math.round((w / h) * 1000) / 1000 })
              }}
              onError={() => { if (!deGoogle && ampliada.completa) setVisor({ id, completa: false, proporcion: null }) }}
            />
            <button type="button" className="foto-cerrar" onClick={() => ventana.current?.close()} aria-label={t('foto.cerrar')}>
              <Icono nombre="cerrar" />
            </button>
          </dialog>
        </>
      )}
      {mostrarCredito && (
        <figcaption>
          {enlaceCredito
            ? <a href={enlaceCredito} target="_blank" rel="noreferrer"><Icono nombre="camara" />{textoCredito}</a>
            : <span><Icono nombre="camara" />{textoCredito}</span>}
        </figcaption>
      )}
    </figure>
  )
}

export default Foto
