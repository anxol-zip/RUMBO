# Diseño de Software — proyecto final y Expo Ibero

Mtro. Rafael Pérez Aguirre · Diseño de Software (LIIS1208) · Otoño 2026

Equipo: Angel Rugerio Jiménez (201720, representante), Axel García Arellano (201251), Diego Navarro Sánchez (202497), Yohualli Ollin Luna Reyes (189670) y Cristian Alexei Romero Martínez (203739).

## Documentos

| Documento | Qué es |
| --- | --- |
| [Instrucciones del proyecto final](Instrucciones_ProyectoFinal.pdf) | Sesión 22, «Proyecto final y Expo Ibero»: requisitos comunes, temas, ficha y documentos de diseño. Al PDF le faltan las láminas 02 y 06; la numeración salta, pero no es relevante |
| [Ficha de proyecto](00b%20-%20Proyecto_PDF.pdf) | Ficha entregada y validada el 4 de noviembre de 2026. Transcrita en [`00 - Proyecto.md`](00%20-%20Proyecto.md) |
| [01 - Pre-registro Expo Ibero](01%20-%20Pre-registro%20Expo%20Ibero.md) | Datos del pre-registro de la Expo, enviado el 8 de noviembre de 2026 |
| [Calendario de la Expo](../ExpoIbero/00%20-%20Calendario%20ExpoIbero.png) y [instrucciones del pre-registro](../ExpoIbero/01%20-%20Instrucciones%20Pre-registro.png) | Capturas de la plataforma de la Expo, en `docs/ExpoIbero/` |

## Requisitos
### Lo que pide el profesor

**Requisitos comunes** (iguales para todos los equipos, en React, Vite y Firebase):

1. Login y dos roles: usuario y administrador.
2. Datos con dueño: cada quien ve lo suyo y el administrador ve todo.
3. Una regla en la base: Security Rules propias del tema.
4. Lógica aparte: las capas de la Pokédex, con pruebas.
5. URL desplegada: se abre desde cualquier navegador.
6. Usuarios reales: alguien la prueba, y esa es la evidencia del resumen. Para una propuesta propia, el usuario real tiene que tener nombre.

*Los commits son la evidencia individual. Reciclar proyectos de otras generaciones es plagio.*

**Documentos de diseño** (después de validar la ficha). Las instrucciones los piden en `docs/`; en este repo, compartido por dos materias, van en `docs/DdS/`:

| Archivo | Contenido |
| --- | --- |
| `00-proyecto.md` | La ficha (ya está: [`00 - Proyecto.md`](00%20-%20Proyecto.md)) |
| `01-requerimientos.md` | Visión, actores, 10 historias o más, RF y RNF |
| `02-modelo-datos.md` | Colecciones, campos y reglas de la base |
| `03-arquitectura.md` | Rutas y capas: pantalla, lógica y datos |
| `04-pantallas.md` | Flujos y wireframes de los dos roles |

Todo en el repo del equipo, con commits de cada integrante y declaración de uso de IA. Como punto de partida sirven el análisis de septiembre (el método) y la Pokédex (la estructura). Del hackathon hay material reutilizable en [`docs/hackathon/`](../hackathon/): `10 - Análisis FIS.md` (actores, casos de uso, reglas de negocio) y `12 - Especificación del frontend.md` (pantallas).

## Estado frente a los requisitos

Revisado el 29 de noviembre de 2026 sobre `develop` ([`b9b8e43`](https://github.com/anxol-zip/RUMBO/commit/b9b8e43acbd7db72638e8618f66cda6ecda37ad0)). Las filas de pruebas, usuarios reales y experiencia de usuarios se actualizaron el 2 de diciembre de 2026 sobre [`3ab9edb`](https://github.com/anxol-zip/RUMBO/commit/3ab9edbf5f7424008458055181102aab6f5ac30d).

| Requisito | Estado | Detalles | Notas |
| --- | --- | --- | --- |
| React, Vite y Firebase | ✅ | Frontend en React 19 y Vite 8. Backend en FastAPI con PostgreSQL alojado en Supabase. | Se descartó Firebase. Se adoptó Supabase para mantener una base de datos relacional SQL y aprovechar el trabajo previo realizado con SQLite. |
| Login y dos roles | ✅ | Integrado mediante Supabase Auth con Microsoft Azure como proveedor de identidad, utilizando OAuth 2.0. | Se implementó autenticación con cuentas de Microsoft y gestión de acceso según los roles de usuario. |
| Datos con dueño | ✅ | Los datos se asocian a cada usuario: favoritos y opiniones. Reportes por sesión. El administrador puede consultar la información de todos los usuarios. | El historial de actividad no se implementó y quedó fuera del alcance final. |
| Regla en la base | ✅ | Trigger en PostgreSQL: un reporte válido por sesión y punto cada 30 minutos. | Se conservó la restricción por sesión; no se migró a una restricción por usuario autenticado. |
| Lógica aparte | ✅ | Se separó el frontend en `/api`, `/assets`, `/components`, `/cuenta`, `/data`, `/hooks`, `/i18n`, `/pages` y `/preferencias`.| Se separó por funcionalidades y no responsabilidades ni unidades independientes de trabajo. |
| Pruebas | ✅ | El backend tiene 364 pruebas con pytest. El frontend tiene 59 con `node --test`, sobre las funciones puras de `data/` y `cuenta/`. | Las pruebas del frontend viven junto a su archivo (`precio.js` → `precio.test.js`). No hay pruebas de componentes ni de punta a punta. |
| URL desplegada | ✅ | Desplegado mediante Vercel desde el repositorio. | Despliegue en dos capas (frontend y backend). |
| Asistente con Ollama| ✅ | El asistente, con modelos qwen3 y bge-m3, funciona de manera local. | Se planea pasar a usar un modelo en la nube. |
| Usuarios reales | ✅ | Tres pruebas con usuarios, del 1 de diciembre de 2026, documentadas en [`ResultadosPruebas/`](ResultadosPruebas/). | Las aplicó Cristian con el cuestionario de [`Prueba-de-usuario.md`](Prueba-de-usuario.md). |
| Experiencia de usuarios | ✅ | El cuestionario de calidad de la experiencia de uso está en [`Prueba-de-usuario.md`](Prueba-de-usuario.md) y se aplicó en las tres pruebas. | Las respuestas están en [`ResultadosPruebas/`](ResultadosPruebas/). |
| Documentos `01` a `04` | ✅ | En preparación para ser realizados. | La revisión a fondo ocurrirá al final del desarrollo del proyecto. |

*Estados posibles: Terminado (✅), en progreso (🔄), pendiente (⬜), por verificar (⚠️), descartado (❌).*

### Capas del frontend

| Capa | Carpeta | Responsabilidad |
| --- | --- | --- |
| Conexiones | [`api/`](../../frontend/src/api/) | Comunicación con la API de FastAPI (`cliente.js`) y con Supabase (`supabase.js`). Equivale a `data/` de la Pokédex. |
| Recursos | [`assets/`](../../frontend/src/assets/) | Recursos estáticos. |
| Componentes de interfaz | [`components/`](../../frontend/src/components/) | Componentes reutilizables de interfaz. |
| Datos de usuario | [`cuenta/`](../../frontend/src/cuenta/) | Funcionalidades relacionadas con la cuenta del usuario. |
| Reglas y cálculos | [`data/`](../../frontend/src/data/) | Constantes y funciones puras, sin React ni red, con sus pruebas. Equivale a `logic/` de la Pokédex: el nombre no indica acceso a datos. |
| Hooks | [`hooks/`](../../frontend/src/hooks/) | Hooks personalizados de React para gestionar estados y efectos de la aplicación. |
| Internacionalización | [`i18n/`](../../frontend/src/i18n/) | Recursos y configuración para la internacionalización y traducción de la interfaz. |
| Presentación | [`pages/`](../../frontend/src/pages/) | Páginas y vistas de la aplicación. |
| Preferencias del usuario | [`preferencias/`](../../frontend/src/preferencias/) | Funcionalidades relacionadas con las preferencias del usuario. |

## Decisiones

- **2026-11-04:** Se entrega la ficha y el profesor da el visto bueno a lo que había y a lo planeado, sin comentarios sobre el backend.

- **2026-11-07:** Al contrastar la ficha con las instrucciones de la sesión 22:
  - Se migra el backend a Firebase. Si resulta muy complicado, se platica con el profesor.
  - Se integran el login con dos roles y los datos con dueño. De la regla RN_07 del hackathon ("sin cuenta ni datos personales") se quita la parte de "sin cuenta". Se conserva la otra mitad: la ubicación no se guarda, solo se usa en el momento para localizar al usuario y los puntos cercanos.
  - La regla de la base se reescribe como Security Rules.
  - El frontend adopta las capas de clase, con nombres de carpetas coherentes, y lleva pruebas propias.
  - Sí se despliega, en dos capas. El asistente puede quedar fuera del despliegue.
  - El pre-registro de la Expo describe lo que la app hace y lo que es. Los registros de Diseño de Software y de Interacción Persona Máquina se hacen por separado.

- **2026-11-xx:** Basado en un análisis de la situación, se decidió utilizar Supabase como base de datos en la nube, ya que los diseños de la implementación anterior para SQLite podían aprovecharse en gran medida.

- **2026-11-xx:** Se determinó que la mejor solución para la autenticación sería propia del sistema integrado de Supabase, usando Supabase Auth con Microsoft Azure como proveedor de identidad.

- **2026-11-xx:** Se solicitó un despliegue accesible en internet. Para esto, se consideró Vercel, por su facilidad de uso para el proyecto ya desarrollado.