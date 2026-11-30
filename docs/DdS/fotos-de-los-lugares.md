# Fotos de los lugares: de dónde salen y por qué

Decisión del 2026-11-29. El catálogo ampliado (PR #18) agregó unos 100 lugares, que llegaron sin foto. Esta nota explica cómo se resolvió y por qué no se usaron imágenes tomadas de internet sin permiso.

## Decisión

Cada lugar muestra la mejor imagen disponible, en este orden:

| Orden | Fuente | Dónde vive | Cuántos lugares (2026-11-29) |
| --- | --- | --- | --- |
| 1 | **Foto propia con licencia libre**: Wikimedia Commons, o Flickr encontrada con Openverse (CC0, dominio público, CC BY o CC BY-SA) | Archivos en `frontend/public/fotos/`, servidos con la app | 48 (los 23 curados y 25 del catálogo ampliado) |
| 2 | **Foto de Google Places, en vivo**, solo en la ficha | En los servidores de Google; no se guarda | Los del catálogo ampliado con `google_place_id`, al abrir su ficha |
| 3 | **Ilustración de su tipo**: comida, cultura, naturaleza o paseo | Íconos propios en el código (`data/ilustracion.js`) | El resto, y en las listas |

Así ningún lugar se queda vacío, todo lo que se muestra tiene permiso de usarse, y cada foto lleva su crédito.

## Por qué no imágenes de internet sin permiso

- **La app está publicada.** RUMBO es un proyecto escolar, pero está en producción (`rumbo-production.vercel.app`) y el repositorio es público: cualquiera puede ver y descargar lo que contiene.
- **Las fotos tienen dueño.** Las que salen en buscadores, reseñas o Google Maps son de los negocios, de fotógrafos o de las personas que las subieron. Que estén en internet no da permiso de copiarlas.
- **Google lo prohíbe expresamente.** Los términos de Google Maps Platform no permiten descargar ni guardar su contenido, salvo el `place_id`. Lo que sí permiten es mostrarlo en vivo con su atribución.
- **Es lo que se evalúa.** En Diseño de Software, cómo se usan los datos y los recursos de terceros es parte del diseño. Coincide con lo que la app ya hace con el resto de sus fuentes: cita el origen de cada dato en "Acerca de" (RN_13).

## Cómo funciona cada fuente

**Fotos propias (1).**
- Se preparan con `herramientas/fotos_lugares.py`, que genera tres versiones de cada una: 900 × 600 para la ficha, 200 × 200 para las listas y la completa para el visor ampliado.
- Les quita los metadatos (EXIF), incluidas las coordenadas de la cámara.
- El autor, la licencia y la página de origen están en `frontend/src/data/fotos.js` y se muestran en la ficha y en "Acerca de".

**Google Places (2).**
- Al abrir la ficha de un lugar sin foto propia, el frontend pide `/api/puntos/{id}/google?foto=true`.
- El backend, que es el único que tiene la llave (`GOOGLE_MAPS_API_KEY`, nunca en el frontend), pide a Google los datos del lugar con su primera foto.
- Google devuelve un **enlace temporal en su propio dominio**; el backend lo pasa tal cual.
- El navegador carga la imagen directo de Google y la muestra con el crédito de su autor ("Foto: autor · Google Maps").
- No se guarda en la base, ni en archivos, ni en caché. Un enlace que no sea `https` de Google se descarta.
- Solo se pide en la ficha, nunca en las listas: así se gasta una consulta por ficha abierta y no decenas por lista.

**Ilustraciones (3).**
- Son íconos propios sobre un color por tipo de lugar.
- No dependen de internet ni de licencias, y respetan el modo de alto contraste.

## Costo de Google

- Cada ficha abierta de un lugar sin foto propia hace dos consultas: los detalles (horario y precio, que ya se pedían) y la foto.
- Google da una cantidad gratis al mes por cada tipo de consulta. Para el uso de un proyecto escolar alcanza, pero conviene revisar los montos vigentes en la consola de Google Cloud.
- La consola tiene un **tope diario de consultas**. Al pasarlo, Google responde 429 y la ficha muestra la ilustración, sin error.

## Pendiente

- [ ] Conseguir la llave y ponerla en Render (`GOOGLE_MAPS_API_KEY`), con un tope diario en la consola.
- [ ] Correr `backend/scripts/buscar_place_id.py` para los lugares que no tienen `google_place_id` (83 al 2026-11-29). Revisar los que queden sin coincidencia (`-`) y corregirlos a mano en `catalogo/puntos_ampliados.csv` si se encuentra el lugar.
- [ ] Opcional: fotos tomadas por el equipo de los lugares que sigan sin foto propia, procesadas con `herramientas/fotos_lugares.py`.
