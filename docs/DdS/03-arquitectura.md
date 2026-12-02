# Arquitectura del sistema

## 1. Descripción general

RUMBO utiliza una arquitectura cliente-servidor. El frontend está desarrollado con React y Vite, mientras que el backend utiliza FastAPI para procesar las solicitudes y comunicarse con la base de datos PostgreSQL alojada en Supabase.

La aplicación se organiza en los siguientes componentes:

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Frontend | React + Vite | Interfaz e interacción con el usuario. |
| Backend | FastAPI | Procesamiento de solicitudes y lógica del servidor. |
| Base de datos | PostgreSQL (Supabase) | Almacenamiento y consulta de información. |
| Autenticación | Supabase Auth | Gestión de cuentas y autenticación de usuarios. |

## 2. Comunicación entre componentes

El frontend realiza solicitudes al backend mediante la API. El backend procesa las operaciones correspondientes y consulta o modifica la base de datos cuando es necesario.

La autenticación de usuarios se apoya en Supabase Auth, utilizando Microsoft Azure como proveedor de inicio de sesión.

```mermaid
flowchart TD
    U[Usuario] --> F[Frontend React]
    F --> API[FastAPI]
    API --> DB[(PostgreSQL - Supabase)]
    F --> AUTH[Supabase Auth]
    F --> SD[Supabase Data API]
    SD --> DB
    AUTH --> AZ[Microsoft Azure OAuth]
```

## 3. Rutas de la API

El frontend se comunica con el backend mediante solicitudes HTTP a través de la ruta base `/api`. Las respuestas se reciben en formato JSON.

Las rutas se organizan según las funcionalidades disponibles:

### 3.1. Funcionalidades del turista

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/puntos` | Obtiene los puntos turísticos disponibles. |
| GET | `/semaforo` | Consulta el semáforo de afluencia, opcionalmente considerando un punto de origen (`origen_id`). |
| GET | `/puntos/{puntoId}/estado` | Consulta el estado actual de un punto turístico, considerando opcionalmente el origen. |
| GET | `/puntos/{puntoId}/semana` | Obtiene información correspondiente a la semana de un punto turístico. |
| GET | `/puntos/{puntoId}/google` | Consulta información complementaria de Google, como horario y precio, según el idioma solicitado. |
| POST | `/sesiones` | Crea una sesión con los intereses, horas disponibles y punto de origen del visitante. |
| POST | `/recomendar` | Solicita una recomendación de destino para una sesión. |
| POST | `/busquedas/{busquedaId}/aceptar` | Registra si el visitante acepta una búsqueda o recomendación. |
| POST | `/reportes` | Registra un reporte de afluencia de un punto turístico. |

### 3.2. Asistente

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/chat` | Envía una pregunta al asistente junto con la sesión, el origen y el historial de conversación. |

### 3.3. Panel de gobierno

Estas rutas requieren un token de autenticación de Supabase. El backend verifica la sesión y los permisos administrativos.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/panel/afluencia` | Consulta información de afluencia. |
| GET | `/panel/redirecciones` | Consulta información sobre redirecciones de visitantes. |
| GET | `/panel/derrama` | Consulta información relacionada con la derrama económica. |
| GET | `/panel/semaforo-estatal` | Obtiene el semáforo de afluencia a nivel estatal. |
| GET | `/panel/umbrales` | Consulta los umbrales de afluencia configurados. |
| GET | `/panel/ajustes` | Consulta los ajustes manuales de afluencia. |
| POST | `/panel/ajustes` | Establece un ajuste manual para un punto turístico. |
| DELETE | `/panel/ajustes/{ajusteId}` | Elimina un ajuste manual. |

Las consultas del panel pueden incluir el parámetro `incluir_demo`, que permite considerar la actividad generada durante la demostración de la aplicación.

## 4. Comunicación directa con Supabase

Además de la API del backend, el frontend utiliza el cliente oficial de Supabase para las funcionalidades relacionadas con las cuentas de usuario.

Estas operaciones no utilizan endpoints propios de FastAPI, sino que acceden directamente a los servicios de Supabase:

- **Autenticación:** inicio de sesión mediante Microsoft y gestión de la sesión del usuario.
- **Preferencias:** consulta y modificación de los gustos del usuario.
- **Favoritos:** consulta, registro y eliminación de puntos turísticos favoritos.
- **Reseñas:** consulta, creación, modificación y eliminación de reseñas.
- **Votos y denuncias:** interacción con las reseñas de otros usuarios.

El acceso a los datos está restringido mediante las políticas de seguridad a nivel de fila (RLS) definidas en PostgreSQL.

## 5. Organización del frontend

El frontend está desarrollado con React y se organiza mediante carpetas que separan las responsabilidades de presentación, lógica, acceso a datos y funcionalidades específicas.

### 5.1. Estructura de carpetas

| Carpeta | Responsabilidad |
|---|---|
| `public/` | Recursos estáticos disponibles directamente para la aplicación. |
| `public/fotos/` | Fotografías utilizadas por la aplicación. |
| `src/api/` | Comunicación con el backend y configuración del cliente de Supabase. |
| `src/assets/` | Recursos estáticos importados desde el código fuente. |
| `src/components/` | Componentes reutilizables de la interfaz. |
| `src/cuenta/` | Funcionalidades relacionadas con las cuentas de usuario. |
| `src/data/` | Constantes y funciones puras (reglas y cálculos), sin React ni red, con sus pruebas. |
| `src/hooks/` | Hooks personalizados para reutilizar lógica y gestionar estados y efectos. |
| `src/i18n/` | Configuración de idiomas y traducciones. |
| `src/pages/` | Páginas y vistas principales de la aplicación. |
| `src/preferencias/` | Funcionalidades relacionadas con las preferencias del usuario. |
| `maqueta/` | Material de diseño y prototipado de la interfaz. |

### 5.2. Capas del frontend

El frontend sigue las tres capas vistas en clase con la Pokédex: pantalla, `logic/` y `data/`. En RUMBO los nombres de las carpetas no coinciden con los de clase: **`src/data/` contiene la lógica** (funciones puras) y **`src/api/` es el acceso a datos**.

| Capa (en clase) | Archivos de RUMBO | Responsabilidad |
|---|---|---|
| Pantalla (`App.jsx`) | `App.jsx`, `pages/`, `components/`, `hooks/` y los proveedores `cuenta/Cuenta.jsx`, `i18n/Idioma.jsx` y `preferencias/Preferencias.jsx` | Estado de React, efectos y eventos. Decide el orden de las operaciones: valida con la lógica, pide o guarda con los datos y actualiza el estado. |
| Lógica (`logic/`) | `data/*.js`, `cuenta/nombre.js`, `cuenta/ordenFavoritos.js`, `i18n/textos.js` e `i18n/backend.js` | Funciones puras: reciben lo que necesitan y regresan un resultado. No importan React ni hacen peticiones, así que se prueban solas con Node. |
| Datos (`data/`) | `api/cliente.js`, `api/supabase.js` y `cuenta/pendiente.js` | Comunicación con FastAPI (`/api`), con Supabase (Auth y tablas con RLS) y con el almacenamiento del navegador. Los errores se lanzan como códigos (`ErrorApi`) y la pantalla decide cómo mostrarlos. |

**Regla de dependencias:** la pantalla importa de la lógica y de los datos. La lógica no importa React, `api/` ni Supabase.

**Diferencias con el modelo de clase:**

- En la Pokédex solo `App.jsx` llama a los datos. En RUMBO varios componentes piden directamente lo que muestran (por ejemplo, `TarjetaPunto`, `Chat`, `BotonReporte` y `Resenas`), en lugar de recibirlo todo de `pages/`.
- `cuenta/datosPerfil.js`, `hooks/useDenuncias.js` y `hooks/useFotoGoogle.js` juntan en un mismo archivo el estado de React y el acceso a datos.
- El idioma, las preferencias y la cuenta se comparten con Context de React en lugar de pasar por props desde `App.jsx`.

### 5.3. Pruebas del frontend

Las pruebas usan el corredor integrado de Node (`node:test`), igual que en la Pokédex, y se corren con `npm test` desde `frontend/`. Cada archivo de pruebas vive junto al que prueba (`data/precio.js` → `data/precio.test.js`), en lugar de una carpeta `src/tests/`.

Hay 59 pruebas en 13 archivos: 10 de `data/` y 3 de `cuenta/` (`nombre`, `ordenFavoritos` y `pendiente`). Solo se prueban funciones que corren sin navegador ni red; no hay pruebas de componentes ni de punta a punta.
