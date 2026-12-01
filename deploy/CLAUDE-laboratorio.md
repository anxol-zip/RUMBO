# Instrucciones para Claude: dejar el asistente de RUMBO corriendo en la computadora del laboratorio

Eres Claude Code en la computadora del laboratorio (GPU **NVIDIA RTX PRO 4000 Blackwell**, 24 GB).
Tu trabajo: instalar **solo** lo necesario para que esta computadora sirva el asistente de RUMBO a
internet. La guía humana completa, con las capturas de pantalla que tú no puedes hacer, está en
`deploy/asistente-laboratorio.md` del repo; este archivo es su versión para ejecutar.

Qué corre aquí al terminar:

- **Ollama** en `127.0.0.1:11434` con `qwen3:4b-instruct` y `bge-m3`, en la GPU.
- **Chroma** en `127.0.0.1:8001` con el índice del asistente.
- **cloudflared** como servicio, publicando los dos anteriores como `ia.<dominio>` y `chroma.<dominio>`.

## Reglas

1. **No instales nada fuera de esta lista:** driver de NVIDIA (solo si falta), Git, uv, Ollama,
   cloudflared y las dependencias de `backend/` que instala `uv sync`. **No** instales Node, no compiles
   el frontend, no levantes el backend (`uvicorn`) y no instales Docker.
2. **La base es producción (`rumbo-demo`): solo se lee.** El único script que corres contra ella es
   `scripts.indexar_chroma`. **Nunca** corras `scripts.pipeline`, `scripts.cargar_bd`, `pytest` ni
   migraciones en esta computadora.
3. **Secretos:** `DATABASE_URL`, el token del túnel y el token de Access los escribe la persona, no tú.
   Pídele que los pegue ella (en el `.env` con un editor, o con `! comando` en esta sesión). **Nunca**
   imprimas, leas en voz alta ni copies a otro lado el contenido de `backend/.env` ni esos tokens.
4. No hagas commits ni push. No cambies código del repo.
5. Antes de cada paso, revisa si ya está hecho (comando de comprobación) y sáltalo si sí.
6. Al terminar cada paso, corre su comprobación y no sigas si falla: explica qué viste y qué falta.

## Paso 0. Sistema

Detecta si es Windows o Linux (y la distribución). En Windows usa PowerShell; después de cada
`winget install`, abre una terminal nueva o recarga el `PATH` antes de usar el programa.

## Paso 1. GPU

```bash
nvidia-smi
```

Debe mostrar **RTX PRO 4000 Blackwell** con ~24,000 MiB. Si el comando no existe o no ve la tarjeta,
detente y pide a la persona que instale el driver actual de NVIDIA (rama R570 o más nueva) desde
nvidia.com; tú no lo instales a ciegas.

## Paso 2. Git y uv

- Windows: `winget install --id Git.Git -e` y `winget install --id astral-sh.uv -e`
- Debian/Ubuntu: `sudo apt update && sudo apt install -y git curl` y
  `curl -LsSf https://astral.sh/uv/install.sh | sh`

Comprobación: `git --version` y `uv --version`.

## Paso 3. Ollama y modelos

- Windows: `winget install --id Ollama.Ollama -e`
- Linux: `curl -fsSL https://ollama.com/install.sh | sh` (deja el servicio `ollama` de systemd)

```bash
ollama pull qwen3:4b-instruct
ollama pull bge-m3
ollama run qwen3:4b-instruct "Responde solo: listo" --verbose
ollama ps
```

Comprobación: responde en segundos y `ollama ps` dice **100% GPU**. Si dice CPU, la versión de Ollama
o el driver no soportan Blackwell: actualiza Ollama y revisa el driver.

- Usa `qwen3:4b-instruct`, **no** `qwen3:4b` (escribe su razonamiento y el chat falla).
- No cambies `OLLAMA_HOST`: debe escuchar solo en `127.0.0.1`.
- En Windows, Ollama arranca al iniciar sesión: avisa a la persona que la sesión debe quedar abierta
  (bloqueada está bien) o con inicio de sesión automático.

## Paso 4. Repo

Clona en una ruta sin espacios (por ejemplo `C:\rumbo\RUMBO` o `~/RUMBO`):

```bash
git clone https://github.com/anxol-zip/RUMBO.git
cd RUMBO
git checkout develop
cd backend
uv sync
```

Comprobación: `uv run python -c "import chromadb; print(chromadb.__version__)"` imprime una versión.

## Paso 5. `backend/.env`

Si no existe, crea `backend/.env` con **solo** esto y pide a la persona que reemplace el valor de
`DATABASE_URL` ella misma (Supabase `rumbo-demo` → **Connect** → **Session pooler**, puerto 5432):

```env
DATABASE_URL=PEGAR_AQUI
RUMBO_AMBIENTE=demo
TZ=America/Mexico_City
```

Comprobación (lee la base sin Ollama ni Chroma, y no muestra la URL):
`uv run python -m scripts.indexar_chroma --ver | head -5` (Windows: `| Select-Object -First 5`)
debe imprimir `===== puntos (N)` con N mayor que 0.

## Paso 6. Índice

Con Ollama corriendo, desde `backend/`:

```bash
uv run python -m scripts.indexar_chroma
```

Comprobación: imprime una línea por colección (`puntos`, `eventos`, `conocimiento`, `bitacora`,
`establecimientos`) y existe `backend/data/chroma`.

## Paso 7. Servidor de Chroma con arranque automático

Prueba primero a mano, desde `backend/`:

```bash
uv run chroma run --path data/chroma --host 127.0.0.1 --port 8001
curl http://127.0.0.1:8001/api/v2/heartbeat     # en otra terminal
```

Luego déjalo arrancando solo (detén el de prueba antes):

- **Linux:** crea `/etc/systemd/system/rumbo-chroma.service` con el contenido de la sección 4 de
  `deploy/asistente-laboratorio.md` (ajusta usuario y ruta), y
  `sudo systemctl daemon-reload && sudo systemctl enable --now rumbo-chroma`.
- **Windows:** registra una tarea programada al iniciar sesión (ajusta la ruta):

  ```powershell
  $ruta = "C:\rumbo\RUMBO\backend"
  $accion = New-ScheduledTaskAction -Execute "$ruta\.venv\Scripts\chroma.exe" `
    -Argument "run --path data/chroma --host 127.0.0.1 --port 8001" -WorkingDirectory $ruta
  Register-ScheduledTask -TaskName "rumbo-chroma" -Action $accion `
    -Trigger (New-ScheduledTaskTrigger -AtLogOn) -RunLevel Limited
  Start-ScheduledTask -TaskName "rumbo-chroma"
  ```

Comprobación: `curl http://127.0.0.1:8001/api/v2/heartbeat` responde con `nanosecond heartbeat`.

## Paso 8. cloudflared

- Windows: `winget install --id Cloudflare.cloudflared -e`
- Debian/Ubuntu: instala el `.deb` de
  `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb`
  con `sudo dpkg -i`.

Comprobación: `cloudflared --version`.

Lo que sigue lo hace **la persona** en el panel de Cloudflare (secciones 2, 5 y 6 de
`deploy/asistente-laboratorio.md`): dominio activo, túnel `rumbo-laboratorio`, los dos *Public
Hostnames* (con **HTTP Host Header** `localhost:11434` en `ia`) y la aplicación de Access con el
token de servicio. El panel le da un comando `cloudflared service install <TOKEN>`: que lo pegue ella
con `! ` en esta sesión (Windows: terminal como administrador). Tú no escribas el token.

## Paso 9. Comprobación final

Pide a la persona el dominio (no es secreto) y corre:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://ia.<dominio>/api/tags
```

Debe dar **403** o **302** (Access bloquea sin token). Si da **200**, la dirección está **abierta a
internet**: díselo de inmediato y pide que revise la política de Access antes de cualquier otra cosa.

La prueba con token la corre la persona (para no exponer el secreto):

```bash
curl -s https://ia.<dominio>/api/tags -H "CF-Access-Client-Id: <id>" -H "CF-Access-Client-Secret: <secreto>"
curl -s https://chroma.<dominio>/api/v2/heartbeat -H "CF-Access-Client-Id: <id>" -H "CF-Access-Client-Secret: <secreto>"
```

La primera devuelve los modelos; la segunda, el heartbeat.

## Al terminar

Entrega un resumen corto: versión de driver, Ollama y cloudflared; `ollama ps` (GPU); conteos que
imprimió el índice; estado de la tarea o servicio de Chroma; y el resultado de las comprobaciones del
paso 9. Recuerda a la persona que lo de Render (sección 7 de la guía) se configura cuando el código de
`specs/005-asistente-remoto` esté en `main`.
