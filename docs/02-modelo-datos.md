# Modelo de datos

## 1. Descripción general

La base de datos de RUMBO utiliza PostgreSQL y está alojada en Supabase. Su estructura permite almacenar y organizar la información necesaria para el funcionamiento de la aplicación, incluyendo los destinos y puntos turísticos, fuentes de información, estadísticas oficiales, condiciones actuales y estimaciones de afluencia.

También almacena información generada durante el uso de la aplicación, como sesiones, búsquedas y reportes de los visitantes. Además, incorpora tablas destinadas a la gestión de cuentas de usuario, preferencias, lugares favoritos y reseñas.

La estructura se compone de tablas relacionadas mediante identificadores y restricciones de integridad. El acceso a los datos se controla mediante políticas de seguridad a nivel de fila (RLS), mientras que determinadas reglas de negocio se implementan directamente en la base de datos mediante restricciones, funciones y disparadores.

## 2. Tablas y campos

### 2.1 Catálogos

#### fuente

| Nombre | Tipo | Función |
| --- | --- | --- |
| id | BIGINT | Identificador único de la fuente. Es la clave primaria y se genera automáticamente. |
| nombre | TEXT | Nombre de la fuente. Es obligatorio y no puede repetirse. |
| url | TEXT | Dirección web de la fuente de información. |
| licencia | TEXT | Licencia o condiciones de uso de los datos. |
| frecuencia | TEXT | Frecuencia de actualización o consulta de la fuente. |
| fecha_descarga | TEXT | Fecha en que se descargó la información. |
| archivo | TEXT | Nombre o referencia del archivo obtenido de la fuente. |
| hash_archivo | TEXT | Huella digital del archivo para identificar su contenido. |

#### destino

| Nombre | Tipo | Función |
| --- | --- | --- |
| id | BIGINT | |
| nombre | TEXT | Como lo nombra el Observatorio, normalizado, un nombre único para el destino. |
| cve_mun | TEXT | Cclave INEGI del municipio (del propio DENUE). |
| lat y lon | DOUBLE PRECISION  | Coordenadas de la ubicación del sitio. |
| es_piloto | INTEGER | Indicador de pertenencia del destino al área piloto. Por defecto 0.|
| es_agregado | INTEGER | Indica si el destino representa un agregado estadístico y no un lugar específico. Por defecto 0. |

#### punto

| Nombre | Tipo | Función |
| --- | --- | --- |
| id                | BIGINT | Identificador único. |
| clave             | TEXT | Clave única del punto. |
| nombre            | TEXT | Nombre del lugar turístico. Es bligatorio. |
| destino_id        | BIGINT | Identificador del destino en la tabla `destino`. |
| municipio         | TEXT | Nombre del municipio en el que se encuentra. |
| tipo              | TEXT | Tipo de lugar turístico. |
| categorias        | TEXT | Categorías a las que pertenece. |
| interior          | INTEGER | Identifica si el lugar es un interior o no. |
| lat y lon         | DOUBLE PRECISION | Coordenadas de ubicación del lugar.|
| horario           | TEXT | Horario de atención o apertura del lugar.   |
| costo_mxn         | DOUBLE PRECISION | Costo de ingreso, en Pesos Mexicanos (MXN).  |
| duracion_sugerida | TEXT | Duración de la visita sugerida al lugar. |
| ficha             | TEXT | Descripción del lugar. |
| es_inah           | INTEGER | Identifica si el lugar está asociado al INAH. |
| clee_denue        | TEXT | Clave de registro del establecimiento en DENUE. |
| osm_id            | TEXT | Identificador del lugar correspondiente en OSM.|
| fuente_texto      | TEXT | Referencia textual de la fuente de información. |
| fuente_id         | BIGINT | Identificador de la fuente en la tabla `fuente`|
| verificado        | INTEGER | Indica si la información ha sido verificada. |
| google_place_id   | TEXT | Identificador del lugar en Google Places.^|

*^Esta columna se agrega durante la ejecución.*

#### recinto_inah

| Nombre | Tipo | Función |
| --- | --- | --- |
| clave_siinah | TEXT | Clave única que identifica el recinto para el INAH. |
| nombre       | TEXT | Nombre del recinto. |
| siglas       | TEXT | Siglas del recinto. |
| punto_id     | BIGINT | Referencia a al identificador del punto correspondiente en la tabla `punto`. |

#### evento

| Nombre | Tipo | Función |
| --- | --- | --- |
| id           | BIGINT | Identificador del evento. |
| nombre       | TEXT | Nombre del evento. |
| punto_id     | BIGINT | Identificador del punto correspondiente. |
| destino_id   | BIGINT | Identificador del destino correspondiente. |
| inicio y fin | TEXT | Indican Las fechas de inicio y fin del evento. |
| impacto      | TEXT | Indica el impacto de tal evento para su visita turística. Puede ser 'bajo', 'medio' o 'alto'. |
| fuente_url   | TEXT | Fuente de información del evento. |
| verificado   | INTEGER | Indica si ha sido verificado o no. En la versión actual no se usa. |
| nota         | TEXT | Notas extra sobre el evento. |

#### calendario

| Nombre | Tipo | Función |
| --- | --- | --- |
| fecha         | TEXT       | Indica la fecha para identificarse. |
| dia_semana    | INTEGER    | Indica el día de la semana, comenzando por el lunes como día 0. |
| es_festivo    | INTEGER    | Indica si es festivo. |
| es_puente     | INTEGER    | Indica si es un puente. |
| es_vacaciones | INTEGER    | Indica si es un día de vacaciones. |

### 2.2. Hechos oficiales

#### hecho_observatorio

| Nombre | Tipo | Función |
| --- | --- | --- |
| destino_id	| BIGINT	| Referencia al destino correspondiente. |
| periodo	| TEXT	| Periodo al que corresponde el indicador, en formato AAAA-MM. |
| indicador	| TEXT	| Nombre o clave del indicador estadístico. |
| valor	| DOUBLE PRECISION	| Valor numérico del indicador. |
| es_pandemia	| INTEGER	| Indica si el registro correspon de al periodo de pandemia. |
| fuente_id	| BIGINT	| Referencia a la fuente de información. |

#### hecho_inah

| Nombre | Tipo | Función |
| --- | --- | --- |
| clave_siinah	| TEXT	| Referencia al recinto registrado en el INAH. |
| periodo	| TEXT	| Periodo al que corresponden los datos. |
| tipo_visitante	| TEXT	| Tipo de visitante registrado. |
| nacionalidad	| TEXT	| Nacionalidad del visitante: nacional o extranjero. |
| visitas	| INTEGER	| Cantidad de visitas registradas. |
| fuente_id	| BIGINT	| Referencia a la fuente de información. |

#### establecimiento

| Nombre | Tipo | Función |
| --- | --- | --- |
| clee	| TEXT	| Clave única del establecimiento. |
| nombre	| TEXT	| Nombre del establecimiento. |
| codigo_act	| TEXT	| Código de la actividad económica. |
| nombre_act	| TEXT	| Nombre de la actividad económica. |
| giro	| TEXT	| Clasificación del giro del establecimiento. |
| per_ocu	| TEXT	| Personal ocupado, según el registro de origen. |
| cve_mun	| TEXT	| Clave del municipio. |
| municipio	| TEXT	| Nombre del municipio. |
| lat y lon	| DOUBLE PRECISION	| Coordenadas geográficas. |
| fuente_id	| BIGINT	| Referencia a la fuente de información. |

#### matriz_traslado

| Nombre | Tipo | Función |
| --- | --- | --- |
| origen_id	| BIGINT	| Punto desde el que comienza el traslado. |
| destino_id	| BIGINT	| Punto al que se dirige el traslado. |
| minutos_base	| DOUBLE PRECISION	| Tiempo estimado en automóvil, sin considerar el tráfico. |
| km	| DOUBLE PRECISION	| Distancia en automóvil, en kilómetros. |
| minutos_pie	| DOUBLE PRECISION	| Tiempo estimado de traslado a pie. |
| km_pie	| DOUBLE PRECISION	| Distancia del recorrido a pie, en kilómetros. |
| fuente_id	| BIGINT	| Referencia a la fuente de información. |


### 2.3. En vivo

#### obs_clima

| Nombre | Tipo | Función |
| --- | --- | --- |
| punto_id	| BIGINT	| Referencia al punto turístico. |
| consultado_en	| TEXT	| Fecha y hora en que se consultó la información. |
| valido_para	| TEXT	| Fecha y hora para las que es válida la observación o pronóstico. |
| temp_c	| DOUBLE PRECISION	| Temperatura en grados Celsius. |
| prob_lluvia_pct	| DOUBLE PRECISION	| Probabilidad de lluvia, expresada en porcentaje. |
| lluvia_mm	| DOUBLE PRECISION	| Cantidad de lluvia en milímetros. |
| weather_code	| INTEGER	| Código que identifica la condición meteorológica. |

#### obs_trafico

| Nombre | Tipo | Función |
| --- | --- | --- |
| tramo	| TEXT	| Identificador del tramo de tráfico. |
| consultado_en	| TEXT	| Fecha y hora de consulta de la información. |
| vel_actual	| DOUBLE PRECISION	| Velocidad actual del tráfico. |
| vel_libre	| DOUBLE PRECISION	| Velocidad del tramo sin tráfico. |
| factor	| DOUBLE PRECISION	| Factor de tráfico calculado a partir de las condiciones observadas. |
| minutos_actual	| DOUBLE PRECISION	| Tiempo actual estimado de recorrido. |
| minutos_libre	| DOUBLE PRECISION	| Tiempo de recorrido sin tráfico. |
| minutos_historico	| DOUBLE PRECISION	| Tiempo histórico estimado de recorrido. |
| km	| DOUBLE PRECISION	| Distancia del tramo en kilómetros. |

### 2.4. Lo que genera la app

#### sesion

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| TEXT	| Identificador único de la sesión. |
| creada_en	| TEXT	| Fecha y hora de creación de la sesión. |
| perfil	| TEXT	| Perfil asociado a la sesión. |
| es_demo	| INTEGER	| Indica si se trata de una sesión de demostración. |

#### reporte

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| BIGINT	| Identificador único del reporte. |
| sesion_id	| TEXT	| Referencia a la sesión que generó el reporte. |
| punto_id	| BIGINT	| Referencia al punto turístico reportado. |
| creado_en	| TEXT	| Fecha y hora de creación del reporte. |
| nivel	| INTEGER	| Nivel reportado. Solo admite los valores 1, 2 y 3. |
| espera_min	| INTEGER	| Tiempo de espera reportado, en minutos. |
| distancia_m	| DOUBLE PRECISION	| Distancia reportada, en metros. |
| peso	| DOUBLE PRECISION	| Peso asignado al reporte. |
| estado	| TEXT	| Estado del reporte. Por defecto, valido. |
| motivo	| TEXT	| Motivo o explicación del reporte. |

#### busqueda

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| BIGINT	| Identificador único de la búsqueda. |
| sesion_id	| TEXT	| Referencia a la sesión en la que se realizó la búsqueda. |
| creada_en	| TEXT	| Fecha y hora de la búsqueda. |
| punto_pedido	| BIGINT	| Punto turístico solicitado originalmente. |
| punto_sugerido	| BIGINT	| Punto turístico sugerido por la aplicación. |
| motivo	| TEXT	| Motivo de la sugerencia. |
| aceptada	| INTEGER	| Indica si la sugerencia fue aceptada. |

### 2.5. Derivados

#### afluencia_estimada

| Nombre | Tipo | Función |
| --- | --- | --- |
| punto_id	| BIGINT	| Referencia al punto turístico. |
| para_hora	| TEXT	| Fecha y hora para las que se calcula la estimación. |
| base	| DOUBLE PRECISION	| Valor base utilizado para calcular la afluencia. |
| f_dia_hora	| DOUBLE PRECISION	| Factor correspondiente al día y la hora. |
| f_evento	| DOUBLE PRECISION	| Factor relacionado con los eventos. |
| f_clima	| DOUBLE PRECISION	| Factor relacionado con las condiciones climáticas. |
| estimacion	| DOUBLE PRECISION	| Estimación calculada de afluencia. |
| n_reportes	| INTEGER	| Cantidad de reportes considerados. |
| valor_final	| DOUBLE PRECISION	| Valor final de afluencia estimada. |
| semaforo	| TEXT	| Indicador de afluencia mediante colores. |
| confianza	| TEXT	| Nivel de confianza de la estimación. |

#### umbral_punto

| Nombre | Tipo | Función |
| --- | --- | --- |
| punto_id	| BIGINT	| Referencia al punto turístico. |
| bajo	| DOUBLE PRECISION	| Límite inferior del umbral de afluencia. |
| alto	| DOUBLE PRECISION	| Límite superior del umbral de afluencia. |
| metodo	| TEXT	| Método utilizado para establecer los umbrales: percentil, general o manual. |
| n_muestras	| INTEGER	| Cantidad de muestras utilizadas en el cálculo. |
| calculado_en	| TEXT	| Fecha y hora en que se calcularon los umbrales. |

#### ajuste_manual

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| BIGINT	| Identificador único del ajuste. |
| punto_id	| BIGINT	| Referencia al punto turístico. |
| color | TEXT	| Color asignado manualmente: verde, amarillo o rojo. |
| motivo	| TEXT	| Justificación del ajuste. |
| creado_en	| TEXT	| Fecha y hora de creación del ajuste. |
| hasta	| TEXT	| Fecha y hora hasta la que se mantiene el ajuste. |

### 2.6. Usuarios

#### perfil

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| UUID	| Identificador del usuario. Corresponde al identificador de Supabase Auth. |
| nombre	| TEXT	| Nombre del usuario. |
| rol	| TEXT	| Rol del usuario: turista o administrador. |
| gustos	| TEXT[]	| Lista de preferencias e intereses del usuario. |
| creado_en	| TIMESTAMPTZ	| Fecha y hora de creación del perfil. |

#### favorito

| Nombre | Tipo | Función |
| --- | --- | --- |
| usuario_id	| UUID	| Referencia al perfil del usuario. |
| punto_id	| BIGINT	| Referencia al punto turístico guardado. |
| creado_en	| TIMESTAMPTZ	| Fecha y hora en que se agregó el favorito. |

#### resena

| Nombre | Tipo | Función |
| --- | --- | --- |
| id	| BIGINT	| Identificador único de la reseña. |
| usuario_id	| UUID	| Referencia al perfil del autor. |
| punto_id	| BIGINT	| Referencia al punto turístico reseñado. |
| autor	| TEXT	| Nombre público del autor de la reseña. |
| estrellas	| SMALLINT	| Calificación del lugar, de 1 a 5 estrellas. |
| accesible	| BOOLEAN	| Indica si el lugar es accesible. Puede ser nulo cuando se desconoce. |
| texto	| TEXT	| Contenido escrito de la reseña, con un máximo de 1000 caracteres. |
| estado	| TEXT	| Estado de la reseña: visible u oculta. |
| utiles	| INTEGER	| Cantidad de votos que indican que la reseña fue útil. |
| creada_en	 |TIMESTAMPTZ	| Fecha y hora de creación. |
| editada_en	| TIMESTAMPTZ	| Fecha y hora de la última edición. |

#### resena_util

| Nombre | Tipo | Función |
| --- | --- | --- |
| usuario_id	| UUID	| Referencia al usuario que realizó el voto. |
| resena_id	| BIGINT	| Referencia a la reseña que recibió el voto. |

#### resena_denuncia

| Nombre | Tipo | Función |
| --- | --- | --- |
| usuario_id	| UUID	| Referencia al usuario que realizó la denuncia. |
| resena_id	| BIGINT	| Referencia a la reseña denunciada. |
| motivo	| TEXT	| Motivo de la denuncia, con una longitud de entre 1 y 300 caracteres. |
| creada_en	| TIMESTAMPTZ	| Fecha y hora de creación de la denuncia. |

## 3. Relaciones entre tablas

Los siguientes diagramas representan las relaciones entre las tablas de la base de datos de RUMBO. Se identifican las claves primarias (PK) y las claves foráneas (FK), que permiten establecer las conexiones entre los registros. Las claves no relevantes para los diagramas fueron omitidas por simplicidad.

### 3.1. Catálogos e información turística
```mermaid
erDiagram
    FUENTE {
    BIGINT id PK
    }
    DESTINO {
    BIGINT id PK
    }
    PUNTO {
    BIGINT id PK
    BIGINT destino_id FK
    BIGINT fuente_id FK
    }
    RECINTO_INAH {
    TEXT clave_siinah PK
    BIGINT punto_id FK
    }
    EVENTO {
    BIGINT id PK
    BIGINT punto_id FK
    BIGINT destino_id FK
    }
    HECHO_OBSERVATORIO {
    BIGINT destino_id PK, FK
    TEXT periodo PK
    TEXT indicador PK
    BIGINT fuente_id FK
    }
    HECHO_INAH {
    TEXT clave_siinah PK, FK
    TEXT periodo PK
    TEXT tipo_visitante PK
    TEXT nacionalidad PK
    BIGINT fuente_id FK
    }
    ESTABLECIMIENTO {
    TEXT clee PK
    BIGINT fuente_id FK
    }
    MATRIZ_TRASLADO {
    BIGINT origen_id PK, FK
    BIGINT destino_id PK, FK
    BIGINT fuente_id FK
    }
    CALENDARIO {
    TEXT fecha PK
    }

    DESTINO ||--o{ PUNTO : contiene
    FUENTE o|--o{ PUNTO : proporciona
    PUNTO o|--o{ RECINTO_INAH : identifica
    PUNTO o|--o{ EVENTO : asociado
    DESTINO o|--o{ EVENTO : asociado
    DESTINO ||--o{ HECHO_OBSERVATORIO : registra
    FUENTE o|--o{ HECHO_OBSERVATORIO : proporciona
    RECINTO_INAH ||--o{ HECHO_INAH : registra
    FUENTE o|--o{ HECHO_INAH : proporciona
    FUENTE o|--o{ ESTABLECIMIENTO : proporciona
    PUNTO ||--o{ MATRIZ_TRASLADO : origen
    PUNTO ||--o{ MATRIZ_TRASLADO : destino
    FUENTE o|--o{ MATRIZ_TRASLADO : proporciona
```

### 3.2. Actividad y condiciones de la aplicación
```mermaid
erDiagram
    PUNTO {
        BIGINT id PK
    }
    SESION {
        TEXT id PK
    }
    REPORTE {
        BIGINT id PK
        TEXT sesion_id FK
        BIGINT punto_id FK
    }
    BUSQUEDA {
        BIGINT id PK
        TEXT sesion_id FK
        BIGINT punto_pedido FK
        BIGINT punto_sugerido FK
    }
    OBS_CLIMA {
        BIGINT punto_id PK, FK
        TEXT consultado_en PK
        TEXT valido_para PK
    }
    OBS_TRAFICO {
        TEXT tramo PK
        TEXT consultado_en PK
    }
    AFLUENCIA_ESTIMADA {
        BIGINT punto_id PK, FK
        TEXT para_hora PK
    }
    UMBRAL_PUNTO {
        BIGINT punto_id PK, FK
    }
    AJUSTE_MANUAL {
        BIGINT id PK
        BIGINT punto_id FK
    }

    SESION ||--o{ REPORTE : genera
    PUNTO o|--o{ REPORTE : recibe
    SESION o|--o{ BUSQUEDA : registra
    PUNTO o|--o{ BUSQUEDA : solicitado
    PUNTO o|--o{ BUSQUEDA : sugerido
    PUNTO ||--o{ OBS_CLIMA : registra
    PUNTO ||--o{ AFLUENCIA_ESTIMADA : estima
    PUNTO ||--o| UMBRAL_PUNTO : configura
    PUNTO o|--o{ AJUSTE_MANUAL : recibe
```
### 3.3. Cuentas y participación de usuarios
```mermaid
erDiagram
    AUTH_USERS {
        UUID id PK
    }
    PERFIL {
        UUID id PK, FK
    }
    PUNTO {
        BIGINT id PK
    }
    FAVORITO {
        UUID usuario_id PK, FK
        BIGINT punto_id PK, FK
    }
    RESENA {
        BIGINT id PK
        UUID usuario_id FK
        BIGINT punto_id FK
    }
    RESENA_UTIL {
        UUID usuario_id PK, FK
        BIGINT resena_id PK, FK
    }
    RESENA_DENUNCIA {
        UUID usuario_id PK, FK
        BIGINT resena_id PK, FK
    }

    AUTH_USERS ||--|| PERFIL : tiene
    PERFIL ||--o{ FAVORITO : guarda
    PUNTO ||--o{ FAVORITO : es_guardado
    PERFIL ||--o{ RESENA : publica
    PUNTO ||--o{ RESENA : recibe
    PERFIL ||--o{ RESENA_UTIL : vota
    RESENA ||--o{ RESENA_UTIL : recibe
    PERFIL ||--o{ RESENA_DENUNCIA : realiza
    RESENA ||--o{ RESENA_DENUNCIA : recibe
```

## 4. Políticas de seguridad (RLS)

La base de datos utiliza Row Level Security (RLS) de PostgreSQL para controlar el acceso a los registros según el rol y la identidad del usuario.

Todas las tablas tienen habilitada esta protección. Sin embargo, las políticas de acceso varían según su función.

### 4.1. Tablas gestionadas mediante el backend

Las tablas correspondientes a destinos, puntos turísticos, fuentes de información, estadísticas, condiciones actuales y actividad de las sesiones no cuentan con políticas RLS específicas.

Por esta razón, los roles públicos `anon` y `authenticated` no pueden consultar ni modificar directamente sus registros. Las operaciones sobre estas tablas se realizan mediante el backend, que utiliza el rol `postgres` y opera como propietario de las tablas.

### 4.2. Tablas de cuentas y participación de usuarios

Las tablas relacionadas con las cuentas utilizan políticas específicas para permitir el acceso desde el frontend mediante Supabase.

| Tabla | Políticas de acceso |
|---|---|
| `perfil` | Los usuarios autenticados pueden consultar su propio perfil y modificar sus preferencias (`gustos`). |
| `favorito` | Los usuarios autenticados pueden consultar, agregar y eliminar sus propios favoritos. |
| `resena` | Cualquier visitante puede consultar reseñas visibles. Los usuarios autenticados pueden crear, modificar y eliminar sus propias reseñas. Los administradores pueden moderar las reseñas. |
| `resena_util` | Cualquier visitante puede consultar los votos de utilidad. Los usuarios autenticados pueden votar por reseñas de otros usuarios y retirar sus propios votos. |
| `resena_denuncia` | Los usuarios autenticados pueden denunciar reseñas de otros usuarios. Únicamente los administradores pueden consultar las denuncias. |

### 4.3. Control de permisos

Además de las políticas RLS, se utilizan permisos SQL (`GRANT` y `REVOKE`) para limitar las operaciones disponibles sobre las tablas y sus columnas.

Esto permite restringir las modificaciones a los campos autorizados y evitar que los usuarios alteren información que debe permanecer bajo control del sistema.

Las funciones de verificación de roles y las reglas adicionales de integridad complementan estos mecanismos de seguridad.


## 5. Reglas de integridad y lógica de la base de datos

La base de datos incorpora restricciones, funciones y disparadores (*triggers*) para mantener la integridad de la información y hacer cumplir determinadas reglas de negocio.

### 5.1. Restricciones de integridad

Se utilizan los siguientes mecanismos:

- **Claves primarias (`PRIMARY KEY`):** identifican de manera única cada registro. Algunas tablas utilizan claves compuestas para identificar registros mediante más de un campo.
- **Claves foráneas (`FOREIGN KEY`):** establecen relaciones entre tablas y evitan referencias a registros inexistentes. Por ejemplo, cada punto turístico está asociado a un destino.
- **Restricciones de unicidad (`UNIQUE`):** impiden duplicados en campos o combinaciones de campos determinados. Por ejemplo, cada usuario puede tener como máximo una reseña por punto turístico.
- **Restricciones de validación (`CHECK`):** limitan los valores permitidos. Entre ellas se encuentran la escala de estrellas de las reseñas (1 a 5), los niveles de los reportes (1, 2 o 3) y los estados permitidos para las reseñas (`visible` y `oculta`).
- **Valores predeterminados (`DEFAULT`):** asignan valores automáticamente cuando no se proporciona uno, como la fecha de creación de una reseña o el rol inicial de un usuario.

También se establecen restricciones de longitud para algunos campos, como el texto de las reseñas (máximo 1000 caracteres) y el motivo de las denuncias (entre 1 y 300 caracteres).

### 5.2. Reglas implementadas mediante disparadores

Los disparadores ejecutan funciones automáticamente ante determinadas operaciones sobre las tablas.

| Disparador | Regla o función |
|---|---|
| `reporte_uno_cada_30_min` | Impide registrar más de un reporte válido para la misma sesión y punto turístico dentro de un intervalo de 30 minutos. |
| `antes_de_resena` | Limita la creación a un máximo de 10 reseñas por usuario en una hora y genera el nombre público del autor a partir de su perfil. |
| `al_editar_resena` | Restringe la moderación del estado de las reseñas a los administradores y la edición de su contenido al autor. También actualiza la fecha de edición. |
| `contar_util` | Actualiza automáticamente el contador de votos de utilidad de una reseña cuando se agrega o elimina un voto. |
| `crear_perfil` | Crea automáticamente el perfil de un usuario cuando se registra o inicia sesión mediante Supabase Auth, si corresponde. |

### 5.3. Funciones auxiliares

La base de datos también incluye funciones para operaciones específicas:

- `es_admin()`: comprueba si el usuario autenticado tiene el rol de administrador.
- `borrar_mi_cuenta()`: elimina la cuenta del usuario autenticado de Supabase Auth. La eliminación en cascada permite borrar también los registros relacionados.
- `resumen_resenas(p_punto)`: obtiene el promedio de estrellas, el total de reseñas, la distribución por calificación y el porcentaje de reseñas que indican accesibilidad para un punto turístico. Solo considera reseñas visibles.

Estas reglas complementan las políticas RLS y los permisos SQL, permitiendo mantener la consistencia de los datos y controlar las operaciones realizadas sobre ellos.
