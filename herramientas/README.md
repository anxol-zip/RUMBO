# Herramientas

## Qué es

Scripts de apoyo para el equipo. No forman parte de la app en ejecución: el backend y el frontend nunca los importan.

## Para qué sirve

Tiene dos herramientas. La principal carga la **base de desarrollo**: el proyecto `rumbo-dev` de Supabase, que comparte todo el equipo. Con ella, cualquier integrante puede correr y modificar la interfaz sin `backend/data/raw/`, sin claves de ORS o TomTom y sin Ollama. Solo necesita `backend/.env` con la URL de `rumbo-dev` ([INSTALACION.md](../INSTALACION.md#31-tu-backendenv)).

La demo, la presentación y las pruebas con usuarios se hacen con `rumbo-demo`, cargada con el [pipeline del backend](../backend/README.md#scripts-pipeline-de-datos).

La otra, `fotos_lugares.py`, prepara las fotos de los lugares ([abajo](#fotos-de-los-lugares)).

## Qué contiene

```text
herramientas/
├── README.md          # este archivo
├── bd_desarrollo.py   # carga o recarga rumbo-dev
└── fotos_lugares.py   # de la foto original a las versiones que usa la app
```

## Cómo está construido

`bd_desarrollo.py` reutiliza el pipeline del backend, sin duplicar su lógica:

| Paso | Qué hace                                                      | Con qué                                  |
| ---- | ------------------------------------------------------------- | ---------------------------------------- |
| 1    | Carga catálogo, eventos, calendario y datos procesados        | `backend/scripts/cargar_bd.py`           |
| 2    | Calcula traslados aproximados entre todos los pares de lugares | `traslados_aproximados()`, en este script |
| 3    | Calcula umbrales y afluencia estimada de los próximos días    | `backend/scripts/calcular_afluencia.py`  |

### Qué datos resultan

| Dato                                              | Resultado                                                    |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Lugares, horarios, eventos y datos oficiales      | Reales, tomados de lo que ya está en git                     |
| Afluencia estimada                                | Calculada con el mismo modelo, sin efecto de clima           |
| Traslados                                         | **Aproximados**, no oficiales                                |
| Clima y tráfico                                   | Vacíos: se comportan como "sin lluvia" y "sin tráfico"       |
| Asistente                                         | Responde 503 si no hay Ollama                                |

Los traslados se calculan con la distancia en línea recta y estas constantes:

| Constante            | Valor   | Significado                                  |
| -------------------- | ------- | -------------------------------------------- |
| `FACTOR_CALLE`       | `1.35`  | La ruta en coche es más larga que la línea recta |
| `FACTOR_PIE`         | `1.25`  | Lo mismo, caminando                          |
| `KMH_COCHE`          | `24`    | Velocidad promedio en ciudad, sin tráfico    |
| `KMH_PIE`            | `4.5`   | Velocidad caminando                          |
| `MINUTOS_ESTACIONAR` | `4`     | Tiempo fijo que se suma a cada viaje en coche |

## Cómo se usa

Se corre desde `backend/`, porque usa su entorno de Python:

```bash
cd backend
uv run python ../herramientas/bd_desarrollo.py            # 14 días de afluencia
uv run python ../herramientas/bd_desarrollo.py --dias 7   # otro número de días
uv run python ../herramientas/bd_desarrollo.py --si       # sin pedir confirmación
```

Escribe en la base de `DATABASE_URL` de `backend/.env`, después de mostrar a cuál va y pedir confirmación. Después, se levanta el backend como siempre:

```bash
PUEBLA_TAREAS=0 uv run uvicorn app.main:app --reload --port 8000
```

### Cuándo regenerarla

- Cuando `/api/salud` diga `"afluencia_cubre_esta_hora": false`, porque la afluencia se venció.
- Cuando cambie el catálogo, los eventos o los datos procesados.

### A tomar en cuenta

- **Solo escribe en `rumbo-dev`:** lee el proyecto de Supabase de `DATABASE_URL` y se detiene si no es el de
  `rumbo-dev` (`PROYECTOS_DESARROLLO`, en el script). No depende de que `RUMBO_AMBIENTE` esté bien puesto,
  aunque también se detiene con `RUMBO_AMBIENTE=demo`.
- **Las dos URLs del mismo proyecto:** si `SUPABASE_URL` es de un proyecto y `DATABASE_URL` de otro, se
  detiene: es la señal de un `.env` armado a medias.
- **Pide confirmación:** muestra el nombre y el host de la base antes de escribir. Sin terminal (por ejemplo,
  en un script) solo corre con `--si`.
- **Si `rumbo-dev` se recrea**, su identificador cambia: actualizar `PROYECTOS_DESARROLLO`.
- **Conserva lo generado por la app:** al recargar, las sesiones y los reportes existentes se quedan en la base.
- **Todo o nada:** la carga va en una sola transacción; si falla a la mitad, la base queda como estaba.
- **Base compartida:** recargarla afecta a todo el equipo; no borra sesiones ni reportes.

## Fotos de los lugares

`fotos_lugares.py` convierte la imagen original de un lugar (de Wikimedia Commons o de Openverse, solo con licencia CC0, dominio público, CC BY o CC BY-SA) en los tres archivos que usa la app, en `frontend/public/fotos/`:

| Archivo             | Tamaño                                   | Dónde se ve                         |
| ------------------- | ---------------------------------------- | ----------------------------------- |
| `<id>.jpg`          | 900 × 600 (3:2), recortada al centro     | Ficha y recomendación               |
| `<id>-mini.jpg`     | 200 × 200 (1:1), recortada al centro     | Listas                              |
| `<id>-completa.jpg` | Sin recortar, de 900 a 1400 px el lado largo | Solo el visor de la foto ampliada |

Recibe un JSON con `[{"id": "<clave del lugar>", "archivo": "<imagen original>"}]`; con `"solo_completa": true` escribe solo la versión completa. Los archivos salen sin metadatos (sin EXIF). No usa el entorno del backend: `uv` instala Pillow solo para el script.

```bash
uv run herramientas/fotos_lugares.py lista.json --dry-run   # qué escribiría y cuánto pesa
uv run herramientas/fotos_lugares.py lista.json
```

El autor, la licencia y la página de cada foto se agregan a mano en `frontend/src/data/fotos.js`, y la app los muestra en la ficha y en "Acerca de", como pide la licencia.
