# TODO's — RUMBO

Lo que falta, por persona, para HCI y DdS. Es la única lista de pendientes del repo: lo que esté en otro documento se pasa aquí. Actualizado el 2026-12-03.
**Producción:** https://rumbo-live.org/ (desde la red de la Ibero: https://rumbo-production.vercel.app/) · **Release:** `v0.2.1`

**Próximas fechas:** jue 3 dic, montaje de la Expo Ibero; **vie 4 dic, Expo Ibero** (horarios por definir, ver [`ExpoIbero/Fechas.md`](ExpoIbero/Fechas.md)). Documentos de DdS: fecha por confirmar en Moodle.

**Reglas:** todo entra por PR a `develop` (desde `feature/…`, `fix/…` o `docs/…`). Solo Angel mergea `develop` → `main` (despliega). No se mergea un draft ajeno. Cada quien commitea su trabajo con su cuenta. Cristian solo participa en DdS.

## Angel — HCI y DdS

- [x] Mergear `feature/mejoras-busqueda-ubicacion` (#24).
- [x] Sacar `v0.2.0` con notas escritas.
- [x] Rulesets de `main` y `develop`.
- [x] GitHub: About y topics (#8), cerrar #5 y #6 y poner la imagen de *Social preview*.
- [x] Presentación y defensa del 1 dic.
- [x] Mergear el PR #26 (`develop` → `main`), revisar producción y sacar `v0.2.1`.
- [ ] Limpiar ramas viejas: en GitHub queda `beta-testers` (ya está en `develop`, se puede borrar); en local, las que salen como `gone`.
- [ ] Dominio `rumbo-live.org` para producción: agregado en Vercel (`www` redirige) y en las Redirect URLs de `rumbo-demo`. Falta el DNS en Cloudflare (Axel) y comprobar sitio, `/api/salud` y login. Desde la red de la Ibero se sigue usando `rumbo-production.vercel.app` (Umbrella bloquea el dominio).
- [ ] Asistente en producción: variables del túnel en `rumbo-api-dev`, revisar `/api/salud`; después PR `develop` → `main` y las mismas variables en `rumbo-api` (`deploy/asistente-laboratorio.md`).
- [ ] **Retoques finales** (`feature/retoques-interfaz`):
  - [x] Quitar `PUEBLA_DEMO` y el selector "Qué actividad contar" del panel.
  - [x] Ficha: la barra de "Estoy aquí" / "Cómo llegar" deja un hueco debajo.
  - [x] Mapa: agrupar los marcadores al alejar (zona, cuántos lugares y de qué color).
  - [x] Acerca de: premio "Mejor solución basada en datos" del hackathon, con foto.
  - [x] Panel: "Fijar color" no cambia un lugar cerrado, y no hay forma clara de deshacerlo.
  - [x] El logo regresa al inicio de la página, como al recargar.
  - [x] Celular: mapa grande, buscador y menú arriba, lista en la hoja inferior y letra más compacta.
- [ ] Lugares sin `google_place_id`: 22 de los 99 visibles del catálogo ampliado no tuvieron coincidencia con `backend/scripts/buscar_place_id.py`. Corregirlos a mano en `catalogo/puntos_ampliados.csv` si se encuentra el lugar ([fotos de los lugares](DdS/fotos-de-los-lugares.md)).
- [ ] Confirmar el tope diario de consultas de Places en la consola de Google Cloud (con la foto en las miniaturas hay más llamadas).
- [ ] Opcional: fotos tomadas por el equipo de los lugares que sigan sin foto propia, procesadas con `herramientas/fotos_lugares.py`.

## Axel — HCI y DdS

- [ ] Regla de la base por usuario: hoy `reporte_uno_cada_30_min` cuenta por `sesion_id`. Con pruebas, y con la migración en `rumbo-dev` y luego en `rumbo-demo` (`pg_dump` antes).
- [x] ~~Asistente en Hugging Face Spaces~~: se cambió por la computadora con GPU detrás del túnel `rumbo-lab` (PR #28).
- [ ] Túnel: la ruta pública de `ia.rumbo-live.org` no llega a Ollama (404 vacío del túnel); `chroma` sí responde.
- [ ] DNS de `rumbo-live.org` y `www` hacia Vercel en Cloudflare (nube gris).
- [ ] Desinstalar el servicio `cloudflared` viejo de la computadora del laboratorio.

## Diego — HCI y DdS

- [x] ~~Quitar `PUEBLA_DEMO` y RN_11 (`feature/quitar-demo`)~~: lo hizo Angel en `feature/retoques-interfaz`. Listo cuando `git grep -nE "es_demo|EsDemo|incluir_demo|incluirDemo|PUEBLA_DEMO|modo_demo"` no encuentre nada fuera de `docs/hackathon/` y las pruebas pasen.
- [ ] `docs/HCI/accesibilidad.md`: tres decisiones de accesibilidad, para quién y con qué principio.

## Yohualli — HCI y DdS

- [ ] **Capa `logic/` del frontend, con pruebas** (requisito de DdS: "lógica aparte, las capas de la Pokédex").
  - Pasar las funciones puras de los componentes a `frontend/src/logic/` (sin React ni Supabase).
  - Que solo `data/` y `api/` hablen con Supabase: hoy `FormResena.jsx`, `Resenas.jsx`, `cuenta/Cuenta.jsx`, `cuenta/datosPerfil.js` y `hooks/useDenuncias.js` lo importan directo.
  - [x] `"test": "node --test"` en `frontend/package.json` (`ba578d8`).
  - *Listo cuando:* `npm test` corre todas las pruebas del frontend y ningún componente importa `supabase` directo.

## Cristian (`Alexei-el-Ruso`) — solo DdS

- [x] **Documentos de diseño en `docs/DdS/`** (#23 y #25): `01-requerimientos.md`, `02-modelo-datos.md`, `03-arquitectura.md` y `04-pantallas.md`.
- [x] **Poner al día `docs/DdS/README.md`** y borrar `docs/DdS/TODO's.md`.
- [x] Corregir la fila "Pruebas" de `docs/DdS/README.md` (364 de backend y 59 de frontend).
- [x] **Pruebas con usuarios** para DdS (#34, tres pruebas en [`DdS/ResultadosPruebas/`](DdS/ResultadosPruebas/)): al menos 2 personas ajenas al equipo (mejor de 3 a 5), en producción y en celular. Tarea: *"Estás en el zócalo y la Catedral está llena. ¿Qué haces?"*. Se anota si encuentran "Mejor ve a…", cuánto tardan, dónde se atoran y el SUS de cada quien. Se deja por escrito quién probó (con nombre), qué hizo y qué cambió por eso; sirve también para el resumen de la Expo.
- [ ] **Declaración de uso de IA** del equipo (requisito de DdS): qué herramientas se usaron, para qué y quién.

---

## En equipo

### Equipo de HCI (Angel, Axel, Diego y Yohualli; sin Cristian)

- [ ] **Pruebas de usabilidad de HCI** (al menos 2 personas ajenas al equipo; idealmente 3 a 5), con la misma tarea y el cuestionario SUS (0–100; el promedio es ~68). Cada quien consigue al menos un participante y le pasa sus notas a Yohualli.
  - ⚠️ No pueden quedar a nombre de Cristian: alguien de HCI las acompaña.
  - Se documentan en `docs/HCI/pruebas-usabilidad.md`: hallazgos, cambios hechos y el SUS de cada participante.
- [x] **Presentación del 1 de diciembre**: problema y justificación, aportación social, principios de IPM aplicados y demostración.
- [x] **Defensa sin IA:** cada quien explicó lo suyo e hizo un cambio acotado en vivo.

### Expo Ibero, vie 4 dic (todo el equipo de DdS)

- [ ] Póster impreso (`docs/DdS/Expo Ibero/poster_RUMBO.pptx`) y un QR a producción: a `rumbo-production.vercel.app`, que sí abre desde la red de la Ibero.
- [ ] Laptop con el asistente listo (Ollama, modelos e índice) (Axel) y producción despierta (Angel) antes de que abra la Expo: despertar `rumbo-api` (Render) y revisar que Supabase no haya pausado `rumbo-demo`.
