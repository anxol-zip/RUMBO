# TODO's — RUMBO

Lo que falta, por persona, para HCI y DdS. Actualizado el 2026-11-30.
**Producción:** https://rumbo-production.vercel.app/ · **Release:** `v0.1.0`

**Próxima fecha:** mar 1 dic, defensa de HCI (cambio en vivo, sin IA). Documentos de DdS: fecha por confirmar en Moodle.

**Reglas:** todo entra por PR a `develop` (desde `feature/…`, `fix/…` o `docs/…`). Solo Angel mergea `develop` → `main` (despliega). No se mergea un draft ajeno. Cada quien commitea su trabajo con su cuenta. Cristian solo participa en DdS.

## Angel — HCI y DdS

- [ ] Mergear `feature/mejoras-busqueda-ubicacion` (búsqueda, ubicación real, fotos de Google en la lista, animaciones y lista del Dashboard). Avisar a Axel: toca `backend/`.
- [ ] Sacar `v0.2.0` con notas escritas.
- [ ] Rulesets de `main` y `develop` (sin force push ni borrado, PR obligatorio).
- [ ] GitHub: About y topics (#8), cerrar #5 y #6, limpiar ramas viejas y poner la imagen de *Social preview*.
- [ ] Antes de la defensa: despertar `rumbo-api` (Render) y revisar que Supabase no haya pausado `rumbo-demo`.
- [ ] Coordinar la presentación del 1 dic.

## Axel — HCI y DdS

- [ ] Regla de la base por usuario: hoy `reporte_uno_cada_30_min` cuenta por `sesion_id`. Con pruebas, y con la migración en `rumbo-dev` y luego en `rumbo-demo` (`pg_dump` antes).
- [ ] Asistente en Hugging Face Spaces: el chat de producción responde sin 503.
- [ ] Asistente listo en la laptop para la defensa (Ollama, modelos e índice).
- [ ] Revisar el PR de Diego que quita `PUEBLA_DEMO`.

## Diego — HCI y DdS

- [ ] Quitar `PUEBLA_DEMO` y RN_11 (`feature/quitar-demo`). Listo cuando `git grep -nE "es_demo|EsDemo|incluir_demo|incluirDemo|PUEBLA_DEMO|modo_demo"` no encuentre nada fuera de `docs/hackathon/` y las pruebas pasen.
- [ ] `docs/HCI/accesibilidad.md`: tres decisiones de accesibilidad, para quién y con qué principio.

## Yohualli — HCI y DdS

- [ ] Capa `frontend/src/logic/` con pruebas. Que solo `api/` y `data/` hablen con Supabase (hoy lo importan `FormResena.jsx`, `Resenas.jsx`, `cuenta/Cuenta.jsx` y `hooks/useDenuncias.js`). Agregar `"test": "node --test"` a `frontend/package.json`.

## Cristian — solo DdS

- [ ] Abrir el PR de `documentacion-upd-26-11-29`, donde ya están los documentos 01 a 04 y el README de DdS. Van en `docs/`, pero se pidieron en `docs/DdS/`.
- [ ] **Pruebas con usuarios**: al menos 2 personas ajenas al equipo (mejor de 3 a 5), en producción y en celular. Tarea: *"Estás en el zócalo y la Catedral está llena. ¿Qué haces?"*. Se anota si encuentran "Mejor ve a…", cuánto tardan, dónde se atoran y el SUS de cada quien. Se deja por escrito quién probó, qué hizo y qué cambió por eso.
- [ ] Declaración de uso de IA del equipo: qué herramientas, para qué y quién.

## Equipo de HCI (sin Cristian)

- [ ] **Capa `logic/` del frontend, con pruebas** (requisito de DdS: "lógica aparte, las capas de la Pokédex").
  - Pasar las funciones puras de los componentes a `frontend/src/logic/` (sin React ni Supabase).
  - Que solo `data/` y `api/` hablen con Supabase: hoy `FormResena.jsx`, `Resenas.jsx`, `cuenta/Cuenta.jsx` y `hooks/useDenuncias.js` lo importan directo.
  - Agregar `"test": "node --test"` a `frontend/package.json`: ya hay archivos `*.test.js` en `data/` y `cuenta/`, pero no hay comando para correrlos.
  - *Listo cuando:* `npm test` corre todas las pruebas del frontend y ningún componente importa `supabase` directo.
- [ ] **Documento de las pruebas de usabilidad** (`docs/HCI/pruebas-usabilidad.md`): junta los resultados que aplique el equipo de HCI (ver abajo), con hallazgos, cambios hechos y el SUS de cada participante.

## Cristian (`Alexei-el-Ruso`) — solo DdS

- [X] **Documentos de diseño en `docs/DdS/`**, cada uno en su propio commit:
  - `01-requerimientos.md`: visión, actores, 10 historias de usuario o más, requerimientos funcionales y no funcionales.
  - `02-modelo-datos.md`: tablas, campos, relaciones, políticas RLS y la regla de la base (desde `backend/sql/esquema_postgres.sql`).
  - `03-arquitectura.md`: rutas de la API y capas pantalla / lógica / datos del frontend.
  - `04-pantallas.md`: flujos y wireframes de los dos roles (turista y administrador).
  - Punto de partida: `docs/hackathon/10 - Análisis FIS.md` (actores, casos de uso, reglas de negocio), `docs/hackathon/12 - Especificación del frontend.md` y la app en producción.
- [ ] **Declaración de uso de IA** del equipo (requisito de DdS): qué herramientas se usaron, para qué y quién.
- [ ] **Evidencia de usuarios reales** para DdS: quién probó la app (con nombre), qué hizo y qué cambió por eso. Sale de las pruebas de usabilidad; sirve también para el resumen de la Expo.
- [X] **Poner al día `docs/DdS/README.md`** ("Estado frente a los requisitos" sigue en el 7 de noviembre: dice Firebase, sin login y sin deploy) y borrar `docs/DdS/TODO's.md`, que ya no aplica.
- [ ] **Correcciones de contenido de la Expo** (mié 25 – jue 26), junto con Angel como representante, si el comité las pide.

---

## En equipo

### Equipo de HCI (Angel, Axel, Diego y Yohualli; sin Cristian)

- [ ] **Pruebas de usabilidad**, antes del jueves 26 (requisito de HCI: al menos 2 personas ajenas al equipo; idealmente 3 a 5).
  - Sobre producción, en celular. Tarea: *"Estás en el zócalo y la Catedral está llena. ¿Qué haces?"*
  - Se anota si encuentran "Mejor ve a…", cuánto tardan y dónde se atoran; al final, el cuestionario SUS (0–100; el promedio es ~68).
  - Cada quien consigue al menos un participante y le pasa sus notas a Yohualli.
- [ ] **Presentación del 1 de diciembre** (PDF o diapositivas): problema y justificación, aportación social, principios de IPM aplicados y demostración. Angel coordina.
- [ ] **Practicar la defensa sin IA:** cada quien explica un fragmento de lo que hizo, sin comentarios, y hace un cambio acotado en vivo.

### Expo Ibero (todo el equipo de DdS)

- [ ] Póster impreso (`docs/DdS/Expo Ibero/poster_RUMBO.pptx`) y un QR a producción.
- [ ] Laptop con el asistente (Axel) y producción despierta (Angel) antes de las 9:00.
