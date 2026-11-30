import { useState } from 'react'
import { FOTOS } from '../data/fotos.js'
import { olvidarFoto, useFotoGoogle } from '../hooks/useFotoGoogle.js'
import Foto from './Foto.jsx'

// Miniatura de un lugar en la lista y en "Ver todos": su foto propia o, si no tiene, la de Google Places (pedida al
// entrar en pantalla, hooks/useFotoGoogle.js) y, mientras llega o si no hay, la ilustración de su tipo.
function MiniaturaLugar({ punto }) {
  const propia = Boolean(FOTOS[punto.clave])
  const [caja, google] = useFotoGoogle(punto.id, !propia)
  const [rota, setRota] = useState(null)       // url de Google que dejó de cargar (los enlaces caducan)
  const usable = google && google.url !== rota ? google : null
  return (
    <span className="miniatura-lugar" ref={caja}>
      <Foto id={punto.clave} tipo={punto.tipo} tamano="mini" google={usable}
        onFallaGoogle={() => { setRota(google?.url ?? null); olvidarFoto(punto.id) }} />
    </span>
  )
}

export default MiniaturaLugar
