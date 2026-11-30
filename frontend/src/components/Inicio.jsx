import { useState } from 'react'
import { codigoDe } from '../api/cliente.js'
import { rutaFoto } from '../data/fotos.js'
import { km, leerGps } from '../data/ubicacion.js'
import { useUbicacion } from '../hooks/useUbicacion.js'
import { useCuenta } from '../cuenta/contexto.js'
import { INTERESES, TIEMPOS } from '../data/intereses.js'
import { useIdioma } from '../i18n/contexto.js'
import CargandoRumbo from './CargandoRumbo.jsx'
import Icono from './Icono.jsx'
import SelectorLugar from './SelectorLugar.jsx'

// Una postal por destino de la zona piloto.
const POSTALES = [
  { id: 'catedral', destino: 'Puebla' },
  { id: 'zona_arq_cholula', destino: 'Cholula' },
  { id: 'atlixco_centro', destino: 'Atlixco' },
]

// Punto de partida por omisión: el zócalo de Puebla, donde empieza casi cualquier visita.
const porClave = (puntos, clave) => puntos.find((p) => p.clave === clave)

// T1 — Inicio (CU_01): intereses, tiempo disponible y dónde está el turista.
// Pantalla propia, sin el mapa detrás: el mapa aparece hasta que el turista termina.
// Dos caminos, uno sobre otro y separados por "o": "Usar mi ubicación" (los traslados salen de donde estás
// y, al empezar, la visita te sigue en tiempo real) o elegir un lugar de la lista. Sin permiso o sin https
// (http por la red del stand, docs/05c §4) se dice por qué y se elige de la lista, como siempre.
// RN_07: la ubicación solo se manda, redondeada, para calcular los traslados; no se guarda.
function Inicio({ puntos, onListo, onError }) {
  const { t } = useIdioma()
  const { perfil, guardarGustos } = useCuenta()
  // Con cuenta, empiezan marcados los gustos guardados (FR-017); sin cuenta, los de siempre.
  const [elegidos, setIntereses] = useState(null)
  const guardados = (perfil?.gustos ?? []).filter((g) => INTERESES.includes(g))
  const intereses = elegidos ?? (guardados.length > 0 ? guardados : ['historia', 'arte'])
  const [horas, setHoras] = useState(5)
  const [origenId, setOrigenId] = useState(() => (porClave(puntos, 'zocalo_puebla') ?? porClave(puntos, 'catedral') ?? puntos[0]).id)
  const [enviando, setEnviando] = useState(false)
  const [conUbicacion, setConUbicacion] = useState(false)   // el origen salió del GPS
  const [avisoUbicacion, setAvisoUbicacion] = useState(null)
  const ubicacion = useUbicacion({
    onError: (motivo) => { setConUbicacion(false); setAvisoUbicacion(t(`ubic.${motivo}`)) },
    onPosicion: (gps) => {
      const r = leerGps(puntos, gps)
      if (r.tipo === 'ok') {
        // El lugar más cercano queda de respaldo, por si el GPS se pierde durante la visita.
        setOrigenId(r.punto.id)
        setConUbicacion(true)
        setAvisoUbicacion(t('inicio.ubicReal', { m: Math.round(gps.precision) }))
        return
      }
      setConUbicacion(false)
      setAvisoUbicacion(r.tipo === 'aproximada'
        ? t('inicio.ubicAproximada', { km: km(gps.precision) })
        : t('inicio.ubicLejos', { km: km(r.distancia) }))
    },
  })
  const buscando = ubicacion.estado === 'buscando'

  // Elegir un lugar a mano deja de seguir la ubicación: manda lo que eligió la persona.
  function elegirOrigen(id) {
    setOrigenId(id)
    if (ubicacion.estado === 'inactivo' || ubicacion.estado === 'error') return
    ubicacion.parar()
    setConUbicacion(false)
    setAvisoUbicacion(null)
  }

  function alternarInteres(id) {
    if (intereses.includes(id)) setIntereses(intereses.filter((i) => i !== id))
    else setIntereses([...intereses, id])
  }

  async function enviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    onError(null)
    try {
      if (perfil) guardarGustos(intereses)          // la cuenta los recuerda (FR-016)
      await onListo({ intereses, horas, origenId }, { seguirUbicacion: conUbicacion })
    } catch (e) {
      onError(codigoDe(e))
      setEnviando(false)
    }
  }

  return (
    <div className="inicio">
      <div className="inicio-portada">
        <div className="portada-texto">
          <h1 className="titular">{t('inicio.titular')}</h1>
          <p className="lema">{t('inicio.lema')}</p>
        </div>
        <div className="postales" aria-hidden="true">
          {POSTALES.map((p) => (
            <figure key={p.id} className="postal">
              <img src={rutaFoto(p.id)} alt="" width="900" height="600" />
              <figcaption>{p.destino}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <form className="inicio-contenido" onSubmit={enviar}>
        <fieldset className="pregunta">
          <legend>{t('inicio.gusta')}</legend>
          <p className="ayuda">{t('inicio.gustaAyuda')}</p>
          <div className="chips">
            {INTERESES.map((id) => (
              <button key={id} type="button" className="chip" aria-pressed={intereses.includes(id)} onClick={() => alternarInteres(id)}>
                {t(`interes.${id}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="pregunta">
          <legend>{t('inicio.tiempo')}</legend>
          <div className="segmentado ancho">
            {TIEMPOS.map((h) => (
              <button key={h} type="button" aria-pressed={horas === h} onClick={() => setHoras(h)}>
                {t(`tiempo.${h}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="pregunta">
          <legend id="etiqueta-origen">{t('inicio.donde')}</legend>
          <p className="ayuda">{t('inicio.dondeAyuda')}</p>
          <button type="button" className={`boton ancho usar-ubicacion${conUbicacion ? ' activa' : ''}`} onClick={ubicacion.seguir}
            disabled={buscando} aria-busy={buscando} aria-pressed={conUbicacion}>
            {buscando ? <CargandoRumbo /> : <Icono nombre="pin" />}
            {buscando ? t('mapa.buscando') : conUbicacion ? t('inicio.usandoUbicacion') : t('inicio.usarUbicacion')}
          </button>
          <p className="aviso-ubicacion" role="status">{avisoUbicacion}</p>
          <p className="divisor-o" aria-hidden="true"><span>{t('inicio.o')}</span></p>
          <SelectorLugar
            puntos={puntos}
            valor={conUbicacion ? null : origenId}
            onCambiar={elegirOrigen}
            etiquetaId="etiqueta-origen"
            textos={{ elige: t('selector.elige'), buscar: t('selector.buscar'), sinResultados: t('selector.vacio') }}
          />
        </fieldset>

        <button type="submit" className="boton primario ancho grande" disabled={intereses.length === 0 || enviando} aria-busy={enviando}>
          {enviando && <CargandoRumbo />}{enviando ? t('inicio.calculando') : t('inicio.boton')}
        </button>
        <p className="nota-privacidad">{t('inicio.privacidad')}</p>
      </form>
    </div>
  )
}

export default Inicio
