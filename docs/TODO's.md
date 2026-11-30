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

- [ ] ⚠️ Las pruebas de usabilidad de HCI no pueden quedar a nombre de Cristian. Alguien de HCI las acompaña y escribe `docs/HCI/pruebas-usabilidad.md`.
- [ ] Presentación del 1 dic: problema, aportación social, principios de IPM y demo.
- [ ] Practicar la defensa: cada quien explica lo suyo y hace un cambio acotado en vivo.
