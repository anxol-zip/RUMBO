# Frontend

## Qué es

La interfaz web de RUMBO, en **React 19 + Vite 8**, con la app del turista, las cuentas de turista y el panel de la Secretaría de Turismo. Responsable: Angel.

## Para qué sirve

| Ruta      | Pantalla | Qué permite                                                                                              |
| --------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `/`       | Turista  | Elegir intereses, buscar lugares, ver el mapa y la lista con semáforo, abrir la ficha de un lugar, recibir "Mejor ve a…", reportar "¿Cómo está?" y usar el asistente. Con cuenta: Favoritos, reseñas y gustos guardados |
| `/panel`  | Panel    | Solo administradores: lo que requiere atención, indicadores, mapa de calor, redirecciones, umbrales, moderación de reseñas y fijar el color de un lugar |
| `/acerca` | Acerca   | Consultar qué es RUMBO, el equipo, el aviso de privacidad, las fuentes de datos y los créditos de las fotos |

`/?lugar=<id>` abre directo la ficha de un lugar; lo usan los Favoritos del panel de perfil.

## Cómo está construido

| Tecnología                   | Uso                                                            |
| ---------------------------- | -------------------------------------------------------------- |
| React 19 y React Router 7    | Interfaz y rutas                                               |
| Vite 8                       | Servidor de desarrollo y compilación                           |
| Leaflet y React Leaflet      | Mapas                                                          |
| `@supabase/supabase-js`      | Inicio de sesión con Microsoft, Favoritos, reseñas y gustos    |
| `@fontsource-variable/inter` | Tipografía Inter, sin depender de internet                     |
| oxlint                       | Revisión del código con `npm run lint`                         |
| `node:test`                  | Pruebas de las funciones puras, con `npm test`                 |
| Vercel                       | Deploy del frontend (`vercel.json`)                            |

`recharts` está en `package.json`, pero `src/` no lo importa.

```mermaid
flowchart TD
    entrada["main.jsx<br/>proveedores de idioma, preferencias y cuenta, y router"] --> aplicacion["App.jsx<br/>catálogo, sesión anónima y error global"]
    aplicacion -- "/" --> turista["pages/Turista.jsx"]
    aplicacion -- "/panel" --> panel["pages/Panel.jsx"]
    aplicacion -- "/acerca" --> acerca["pages/Acerca.jsx"]
    turista --> componentes["components/<br/>piezas del turista y compartidas"]
    panel --> componentes_panel["components/panel/<br/>piezas del panel"]
    componentes --> logica["data/ y cuenta/*.js<br/>funciones puras, con pruebas"]
    componentes_panel --> logica
    aplicacion --> cliente["api/cliente.js<br/>llamadas a la API"]
    turista --> cliente
    panel --> cliente
    componentes --> cliente
    cuenta["cuenta/Cuenta.jsx<br/>sesión, perfil y Favoritos"] --> supa["api/supabase.js<br/>cliente de Supabase"]
    componentes --> supa
    cliente -- "/api" --> servidor["backend/<br/>FastAPI"]
    supa -- "Auth y tablas con RLS" --> base[("Supabase")]
```

- **Datos:** la app no tiene datos propios. Hay dos salidas, las dos en `src/api/`:
  - `cliente.js` habla con la API de FastAPI. Los componentes usan los nombres del backend tal cual (`id`, `clave`, `color`, `razon`, `nivel`, `traslado.minutos`…); el contrato está en [`backend/app/schemas.py`](../backend/app/schemas.py).
  - `supabase.js` habla directo con Supabase para la cuenta: Favoritos, reseñas, denuncias y gustos. Las reglas de quién ve y cambia qué las pone la base con RLS.
- **Errores:** las llamadas fallan con un código (`sin_conexion`, `no_autenticado`, `sin_permiso`…), no con texto. `App.jsx` lo muestra con el mensaje `error.<codigo>` de `i18n/textos.js`, en el idioma de la persona.
- **Estado compartido:** `App.jsx` guarda el catálogo, la sesión anónima y el error, y los baja por props. El idioma, las preferencias y la cuenta viven en sus proveedores (Context) y se leen con `useIdioma()`, `usePreferencias()` y `useCuenta()`.
- **Hora real:** no hay modo escenario; el semáforo siempre es el de la hora actual.
- **Sesión y cuentas:**
  - Sin cuenta, el turista usa una sesión anónima del backend.
  - La cuenta es opcional: se inicia sesión con Microsoft (Supabase Auth, OAuth 2.0 con PKCE).
  - Sin `frontend/.env.local` no aparece "Iniciar sesión" y la app funciona igual, sin cuentas.
- **Panel:** solo lo abre una cuenta con rol `administrador`. La cabecera ni siquiera muestra el enlace a quien no lo es. Cada llamada del panel lleva el token de Supabase y el backend responde 401 sin sesión y 403 a quien no es administrador.
- **Lo que se guarda en el navegador:**
  - `localStorage`: idioma, preferencias, si ya se vio la guía de primer uso, el ancho del panel lateral y el tamaño del panel de perfil.
  - `sessionStorage`: el borrador de una reseña y el Favorito pendiente mientras se inicia sesión.
- **Ubicación:** la distancia al lugar se calcula en el navegador. Para los traslados, la ubicación se manda al backend redondeada a ~100 m y no se guarda (RN_07). Al reportar solo se envía la distancia al lugar.

## Qué contiene

```text
frontend/
├── index.html         # documento base de Vite
├── package.json       # dependencias y comandos
├── package-lock.json  # versiones exactas
├── vite.config.js     # proxy de /api y rutas estáticas del build
├── vercel.json        # deploy en Vercel: /api/* al backend, rutas de React y encabezados de seguridad
├── .env.example       # variables de Supabase; se copia como .env.local
├── .oxlintrc.json     # reglas de oxlint
├── .gitignore         # dependencias, build, .env.local y referencias de terceros
├── maqueta/
│   └── index.html     # maqueta de baja fidelidad con la que se diseñó la app
├── public/
│   ├── favicon.svg    # ícono de la pestaña
│   └── fotos/         # 144 fotos: 48 lugares en tamaño grande, -mini y -completa
└── src/
    ├── main.jsx       # punto de entrada
    ├── App.jsx        # estado compartido y rutas
    ├── index.css      # estilos de toda la app
    ├── api/           # clientes de la API y de Supabase
    ├── assets/        # logos de la página "Acerca de"
    ├── components/    # componentes de la app
    │   └── panel/     # componentes exclusivos del panel
    ├── cuenta/        # cuenta del turista: sesión, perfil y Favoritos
    ├── data/          # constantes y funciones puras, con sus pruebas
    ├── hooks/         # hooks propios
    ├── i18n/          # español e inglés
    ├── pages/         # una pantalla por ruta
    └── preferencias/  # opciones de lectura y accesibilidad
```

`node_modules/`, `dist/`, `.env.local` y `webDesignInspo/` existen solo en cada computadora: no se suben a git.

### `src/pages/`

| Archivo       | Qué es                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| `Turista.jsx` | Pantalla principal: coordina inicio, búsqueda, mapa, lista, ficha, recomendación, reporte y asistente     |
| `Panel.jsx`   | Panel de la Secretaría, solo para administradores, con pestañas (resumen, moderación, ajustes y Observatorio) y selector para dejar fuera la actividad del stand |
| `Acerca.jsx`  | Qué es RUMBO, equipo, aviso de privacidad, fuentes de datos y créditos de las fotos                       |

### `src/components/`

| Archivo               | Qué es                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------- |
| `Cabecera.jsx`        | Navegación, hora, idioma, cuenta y acceso a "Ver mejor"; el enlace al panel solo lo ve un administrador |
| `EnVivo.jsx`          | Indica la hora del semáforo que se está viendo                                         |
| `AvisoError.jsx`      | Mensaje único de error, en el idioma de la persona                                     |
| `Inicio.jsx`          | Primera pantalla: intereses, tiempo y punto de partida, o "Usar mi ubicación"          |
| `GuiaPrimerUso.jsx`   | Guía breve que se abre la primera vez                                                  |
| `SelectorLugar.jsx`   | Selector de lugar con foto y búsqueda                                                  |
| `BuscadorLugares.jsx` | Búsqueda de lugares por nombre o destino, sin importar acentos; filtra lista y mapa    |
| `OpcionesLectura.jsx` | "Ver mejor": letra, colores, contraste, voz e idioma                                   |
| `BotonEscuchar.jsx`   | Lectura en voz alta con la API de voz del navegador                                    |
| `BotonCuenta.jsx`     | "Iniciar sesión" o, con sesión, el avatar que abre el panel de perfil                  |
| `Mapa.jsx`            | Mapa del turista con marcadores, calor y ubicación                                     |
| `capaBase.js`         | Capas del mapa base, Esri Light Gray Canvas, y sus atribuciones                        |
| `marcadores.js`       | Marcadores del semáforo: forma, color e ícono                                          |
| `CapaCalor.jsx`       | Capa de calor por lugar                                                                |
| `ControlesMapa.jsx`   | Botones para acercar, alejar y centrar                                                 |
| `Encuadrar.jsx`       | Ajusta la vista para mostrar todos los lugares; lo usa el mapa del panel               |
| `LeyendaMapa.jsx`     | Explica el calor y los marcadores                                                      |
| `BordePanel.jsx`      | Borde del panel lateral que se arrastra para cambiar su ancho, también con teclado     |
| `ListaPuntos.jsx`     | Lista de lugares ordenada por conveniencia                                             |
| `TodosLosLugares.jsx` | Vista "Ver todos" agrupada por estado                                                  |
| `FiltrosLugares.jsx`  | Filtros de la lista y del mapa                                                         |
| `MiniaturaLugar.jsx`  | Miniatura de un lugar: su foto, la de Google Places o la ilustración de su tipo        |
| `TarjetaPunto.jsx`    | Ficha completa de un lugar                                                             |
| `GenteAhora.jsx`      | Barra "Gente ahora": la afluencia contra los umbrales del propio lugar                 |
| `DatosGoogle.jsx`     | Horario y precio de Google Places en la ficha, sin guardarlos                          |
| `Semana.jsx`          | Botón "¿Cuándo me conviene ir? Ver la semana" de la ficha                              |
| `VistaSemana.jsx`     | Tabla por día y hora que reemplaza la ficha mientras está abierta                      |
| `Recomendacion.jsx`   | Resultado de "Mejor ve a…"                                                             |
| `BotonReporte.jsx`    | Reporte "¿Cómo está?"                                                                  |
| `BotonFavorito.jsx`   | Agregar o quitar un Favorito; sin sesión, invita a iniciarla                           |
| `BotonCompartir.jsx`  | Comparte el enlace de Google Maps para llegar                                          |
| `Resenas.jsx`         | Resumen y lista de reseñas de un lugar; con sesión, la mía                             |
| `FormResena.jsx`      | Formulario de mi reseña: estrellas, "¿Es accesible?" y comentario                      |
| `Chat.jsx`            | Asistente con citas numeradas                                                          |
| `Foto.jsx`            | Foto de un lugar, con texto alternativo y crédito                                      |
| `Semaforo.jsx`        | Etiqueta del semáforo con forma, color, ícono y texto                                  |
| `IconoEstado.jsx`     | Ícono de un estado del semáforo                                                        |
| `Icono.jsx`           | Íconos de línea de la ficha y de "Acerca de", basados en Lucide                        |
| `Esqueleto.jsx`       | Esqueletos de carga de pantallas y componentes                                         |
| `CargandoRumbo.jsx`   | Logo animado mientras se calcula, ubica, envía o guarda                                |

### `src/components/panel/`

| Archivo                  | Qué es                                                          |
| ------------------------ | --------------------------------------------------------------- |
| `Atencion.jsx`           | "Requiere atención": lo primero del panel                       |
| `Indicadores.jsx`        | Indicadores del día y derrama estimada                          |
| `MapaCalor.jsx`          | Mapa de calor con el semáforo                                   |
| `LugaresAhora.jsx`       | Lugares del más al menos lleno, con atajo a "Fijar color"       |
| `Redirecciones.jsx`      | A dónde se redirigió a los turistas, solo en agregado           |
| `SemaforoEstatal.jsx`    | Destinos del Observatorio en el mes                             |
| `Umbrales.jsx`           | Por qué cada lugar tiene su color                               |
| `FijarColor.jsx`         | Fija o quita manualmente el color de un lugar                   |
| `ResenasDenunciadas.jsx` | Moderación: reseñas denunciadas, para ocultarlas o restaurarlas |

### `src/cuenta/`

| Archivo             | Qué es                                                                          |
| ------------------- | ------------------------------------------------------------------------------- |
| `Cuenta.jsx`        | Proveedor de la cuenta: sesión de Supabase, perfil (nombre, rol, gustos) y Favoritos |
| `contexto.js`       | Hook `useCuenta`                                                                |
| `PanelPerfil.jsx`   | Panel de perfil: Favoritos con su estado de ahora, mis reseñas y mis gustos     |
| `datosPerfil.js`    | Carga las reseñas propias y el color de cada Favorito                           |
| `nombre.js`         | Nombre de la persona con mayúsculas corregidas                                  |
| `ordenFavoritos.js` | Orden de los Favoritos: primero lo que conviene visitar                         |
| `pendiente.js`      | Favorito pendiente mientras se inicia sesión                                    |

### Otras carpetas de `src/`

| Archivo                         | Qué es                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------- |
| `api/cliente.js`                | Todas las llamadas a la API y sus códigos de error                                     |
| `api/supabase.js`               | Cliente de Supabase, token para el panel y errores de la base                          |
| `assets/*.png`                  | Logos de Intelligentia y Tech Capital Puebla 2026                                      |
| `data/semaforo.js`              | Textos, íconos y orden de los estados                                                  |
| `data/formas.js`                | Silueta de cada estado del semáforo                                                    |
| `data/calor.js`                 | Rampa de color e intensidad del mapa de calor                                          |
| `data/genteAhora.js`            | Geometría de la barra "Gente ahora"                                                    |
| `data/conclusion.js`            | La respuesta a "¿voy o no?" en una línea, al abrir la ficha                            |
| `data/hechos.js`                | Traslado, horario, duración y entrada en un renglón                                    |
| `data/precio.js`                | Precio de Google Places dicho en palabras                                              |
| `data/detalleLista.js`          | Lo que distingue a cada lugar en la lista                                              |
| `data/resumenSemana.js`         | Resumen de la semana de un lugar                                                       |
| `data/tablero.js`               | Lógica del panel: qué requiere atención, cómo están los lugares y las denuncias        |
| `data/formato.js`               | Formato de horas, razones, traslados y pesos                                           |
| `data/texto.js`                 | Búsqueda sin importar acentos ni mayúsculas                                            |
| `data/fotos.js`                 | Autor y licencia de cada foto, por `clave` del lugar                                   |
| `data/ilustracion.js`           | Ilustración de un lugar sin foto, según su tipo                                        |
| `data/geo.js`                   | Distancias calculadas en el navegador                                                  |
| `data/ubicacion.js`             | Qué hacer con cada lectura del GPS y redondeo de la ubicación                          |
| `data/anchoPanel.js`            | Ancho del panel lateral elegido por la persona                                         |
| `data/intereses.js`             | Intereses y tiempos disponibles en el inicio                                           |
| `data/marca.js`                 | Nombre de la app                                                                       |
| `hooks/useHoja.js`              | Hoja inferior arrastrable del celular                                                  |
| `hooks/useDialogo.js`           | Foco y teclado en ventanas y paneles                                                   |
| `hooks/useUbicacion.js`         | Ubicación del turista en tiempo real                                                   |
| `hooks/useFotoGoogle.js`        | Foto de Google Places, pedida solo cuando la miniatura entra en pantalla               |
| `hooks/useDenuncias.js`         | Reseñas denunciadas, para la moderación del panel                                      |
| `i18n/textos.js`                | Textos de la interfaz en español e inglés                                              |
| `i18n/Idioma.jsx`               | Proveedor del idioma                                                                   |
| `i18n/contexto.js`              | Hook `useIdioma` y función `t()`                                                       |
| `i18n/backend.js`               | Traduce al inglés, por patrón, las frases que redacta el backend                       |
| `i18n/fichas.en.js`             | Descripciones del catálogo en inglés                                                   |
| `preferencias/Preferencias.jsx` | Guarda las preferencias y las aplica como atributos de `<html>`                        |
| `preferencias/contexto.js`      | Hook `usePreferencias`, opciones y escalas                                             |

## Pruebas

Las funciones puras (sin React ni red) tienen pruebas con el corredor que trae Node, `node:test`. Cada archivo de pruebas vive junto al que prueba: `data/precio.js` → `data/precio.test.js`.

```bash
npm test          # node --test: busca solo los *.test.js
```

Hay 59 pruebas en 13 archivos: 10 en `data/` (`anchoPanel`, `detalleLista`, `genteAhora`, `hechos`, `ilustracion`, `precio`, `resumenSemana`, `tablero`, `texto` y `ubicacion`) y 3 en `cuenta/` (`nombre`, `ordenFavoritos` y `pendiente`). No hay pruebas de componentes, visuales ni de punta a punta.

## Cómo se usa

La guía completa está en [`INSTALACION.md`](../INSTALACION.md). Primero se levanta el backend y después:

```bash
npm ci            # instala dependencias
npm run dev       # http://localhost:5173; Vite reenvía /api a localhost:8000
npm run lint      # revisa el código, antes de cada commit
npm test          # corre las pruebas
npm run build     # genera dist/
npm run preview   # sirve el build localmente
```

- Para apuntar a otra API se define `VITE_API_URL`; por defecto se usa `/api`.
- Para tener cuentas se copia `.env.example` como `.env.local` y se llenan `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. La clave "publishable" es pública, pero `npm run build` la mete en el build: hay que compilar con la del ambiente correcto.

### Deploy

El frontend se publica en Vercel desde `main` (producción) y `develop` (preview), con la configuración de `vercel.json`. Vercel reenvía `/api/*` al backend que indica su variable `BACKEND_URL`, así que el navegador solo habla con un dominio y no hay CORS. Ambientes, URLs y variables: [`deploy/README.md`](../deploy/README.md).

### Demo con FastAPI

Para una demo sin Vercel, FastAPI sirve `frontend/dist/` en el mismo puerto que la API, así que basta un comando y una URL:

```bash
cd frontend && npm ci && npm run build
cd ../backend
PUEBLA_DEMO=1 OLLAMA_MODELO=qwen3:4b-instruct uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

- FastAPI solo monta `dist/` si existe **al arrancar**: hay que compilar antes de levantar Uvicorn.
- `/panel` y `/acerca` abren directo porque `vite.config.js` copia `index.html` a esas carpetas durante el build.
- `PUEBLA_DEMO=1` marca las sesiones como demostración. El panel las deja fuera con el selector "Qué actividad contar" → "Sin el stand de la Expo"; por defecto cuenta toda.
- Sin Ollama, el asistente avisa que no está disponible; el resto de la app sigue funcionando.

## Cómo modificar lo más común

| Quiero…                        | Dónde                                                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Agregar o cambiar un texto     | `src/i18n/textos.js`, en los dos idiomas; se usa con `t('clave')` de `useIdioma()`                          |
| Reaccionar a una frase nueva del backend | `src/i18n/backend.js`: si cambia una frase, hay que actualizar su patrón                           |
| Cambiar una descripción de lugar en inglés | `src/i18n/fichas.en.js`                                                                          |
| Agregar la foto de un lugar    | `public/fotos/<clave>.jpg`, `<clave>-mini.jpg` y `<clave>-completa.jpg`, con su crédito en `src/data/fotos.js` |
| Agregar una llamada a la API   | `src/api/cliente.js`, dentro del objeto `api`                                                               |
| Agregar una regla o un cálculo | Una función pura en `src/data/`, con su `*.test.js` al lado                                                 |
| Cambiar colores o tipografía   | `src/index.css`                                                                                             |
| Cambiar el nombre de la app    | `src/data/marca.js`                                                                                         |

## Notas

- **Idioma:** la app del turista y el panel están en español e inglés, y la primera vez usan el idioma del dispositivo. Las respuestas del asistente se quedan en español.
- **Mapa:** usa Esri Light Gray Canvas. Están pendientes de confirmar sus términos de uso sin cuenta; si no se puede usar, `capaBase.js` ya define OpenStreetMap como alternativa.
- **Sin internet:** se ve el fondo gris con los marcadores y la app sigue funcionando. Las fotos propias van incluidas en el build; las de Google Places no.
- **Mi ubicación:** el navegador solo la entrega por HTTPS o `localhost`; si no la da, la app avisa y usa el lugar elegido en el inicio.
- **Referencias de diseño:** las siglas `D1`–`D6`, `T1`–`T6` y `RN_xx` de los comentarios se explican en el [README principal](../README.md#cómo-leer-las-referencias-del-código).
