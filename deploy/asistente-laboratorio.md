# Asistente en la computadora del laboratorio

La app publicada (Vercel + Render) no tiene GPU, así que el asistente corre en la computadora del
laboratorio y Render le habla por internet a través de un túnel de Cloudflare.

```
Turista ─> Vercel ─> Render (rumbo-api) ── https + token de servicio ──> Cloudflare
                                                                          │ (Access revisa el token)
                                                                          ▼ túnel (sale de la compu,
                                                                            no abre puertos)
                                              Computadora del laboratorio: cloudflared
                                                ├─ ia.<dominio>     → Ollama  127.0.0.1:11434
                                                └─ chroma.<dominio> → Chroma  127.0.0.1:8001
```

- **Ollama** corre el modelo (`qwen3:4b-instruct`) y los embeddings (`bge-m3`) en la GPU.
- **Chroma** sirve el índice del asistente, construido en esta misma computadora desde `rumbo-demo`.
- **cloudflared** abre el túnel hacia Cloudflare. No hace falta abrir puertos del router ni del
  firewall del laboratorio: solo salida por HTTPS (443).
- **Cloudflare Access** rechaza toda llamada que no traiga el token de servicio de Render. Sin esto,
  cualquiera que encuentre la dirección podría usar la GPU o borrar el índice.

Si la computadora se apaga, la app sigue funcionando y el chat dice "asistente no disponible".

Tiempo: ~1 h la primera vez (más las descargas: ~5 GB de modelos) y hasta 24 h de espera por el DNS
en el paso 2.

> En los comandos, `<dominio>` es el dominio comprado (por ejemplo `rumbo-ia.com`). Los secretos
> (token del túnel, Client ID y Client Secret) **nunca** van en el repo ni en el chat del equipo:
> se pegan directo en Render y en la computadora.

---

## 1. Revisar la GPU

**Windows (PowerShell)** y **Linux**:

```bash
nvidia-smi
```

La del laboratorio es una **NVIDIA RTX PRO 4000 Blackwell** (24 GB). `nvidia-smi` debe mostrarla
con ~24,000 MiB de memoria; el modelo y los embeddings ocupan ~5 GB juntos, así que sobra. Blackwell
necesita un driver reciente (rama R570 o más nueva): si `nvidia-smi` no existe o no ve la tarjeta,
instala el driver actual de nvidia.com antes de seguir.

## 2. Pasar el dominio de Squarespace a Cloudflare (una sola vez)

1. Crea una cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com) → **Add a domain** →
   escribe `<dominio>` → plan **Free**. Cloudflare te muestra **dos nameservers**
   (`algo.ns.cloudflare.com`). No cierres esa página.
2. En Squarespace: **Domains** → `<dominio>` → **DNS** → **DNSSEC**: si está activo, **apágalo**
   primero. Si cambias los nameservers con DNSSEC prendido, el dominio deja de resolver.
3. En la misma sección, **Domain Nameservers** → **Use custom nameservers** → borra los que haya y pon
   **solo** los dos de Cloudflare, escritos exactamente igual.
4. Vuelve a Cloudflare y espera a que el dominio diga **Active** (minutos, a veces hasta 24 h).
   Cloudflare manda un correo cuando queda.

El frontend de producción también usa el dominio (`rumbo-live.org` y `www`, registros DNS hacia Vercel;
ver [`README.md`](README.md)), y sigue en `rumbo-production.vercel.app`. La API no: sigue en Render.

## 3. Ollama y los modelos

**Windows:**

```powershell
winget install --id Ollama.Ollama -e
```

**Linux:**

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Luego, en los dos:

```bash
ollama pull qwen3:4b-instruct
ollama pull bge-m3
ollama run qwen3:4b-instruct "hola" --verbose   # responde en segundos
ollama ps                                       # PROCESSOR debe decir 100% GPU
```

No uses `qwen3:4b` sin `-instruct` (ver `INSTALACION.md` §4.2). Ollama se queda escuchando solo en
`127.0.0.1:11434`; no cambies `OLLAMA_HOST`: el túnel llega desde la misma computadora.

Arranque automático: en Linux el instalador ya deja el servicio `ollama` de systemd. En Windows,
Ollama arranca al **iniciar sesión**: deja la sesión del usuario abierta (con la pantalla bloqueada) o
configura el inicio de sesión automático.

## 4. El repo y el índice del asistente

Sigue `INSTALACION.md` §1–3 para tener el repo, `uv` y `backend/.env`. En esta computadora el `.env`
solo necesita:

```env
DATABASE_URL=<Session pooler de rumbo-demo>   # solo se lee; el índice es de producción
RUMBO_AMBIENTE=demo
TZ=America/Mexico_City
```

Construye el índice (lee la base y calcula ~4,150 embeddings en la GPU, unos minutos):

```bash
cd backend
uv sync
uv run python -m scripts.indexar_chroma
```

Debe imprimir una línea por colección (`puntos`, `eventos`, `conocimiento`, `bitacora`,
`establecimientos`). Queda en `backend/data/chroma`.

Sirve el índice (con la versión de Chroma del proyecto, la misma que usa Render):

```bash
uv run chroma run --path data/chroma --host 127.0.0.1 --port 8001
```

Déjalo corriendo. Para comprobar: `curl http://127.0.0.1:8001/api/v2/heartbeat`.

Cada vez que cambie el catálogo en `rumbo-demo`, vuelve a correr `scripts.indexar_chroma` con
`CHROMA_HOST=127.0.0.1` y `CHROMA_PORT=8001` en el `.env` (escribe en el servidor que está corriendo).
La bitácora la agrega Render solo, cada hora.

Arranque automático de Chroma:

- **Linux (systemd):** `/etc/systemd/system/rumbo-chroma.service`, cambiando `<usuario>` y la ruta:

  ```ini
  [Unit]
  Description=Chroma de RUMBO
  After=network-online.target

  [Service]
  User=<usuario>
  WorkingDirectory=/home/<usuario>/RUMBO/backend
  ExecStart=/home/<usuario>/RUMBO/backend/.venv/bin/chroma run --path data/chroma --host 127.0.0.1 --port 8001
  Restart=always

  [Install]
  WantedBy=multi-user.target
  ```

  ```bash
  sudo systemctl daemon-reload && sudo systemctl enable --now rumbo-chroma
  ```

- **Windows:** Programador de tareas → **Crear tarea** → *Desencadenador*: "Al iniciar sesión" →
  *Acción*: programa `C:\ruta\RUMBO\backend\.venv\Scripts\chroma.exe`, argumentos
  `run --path data/chroma --host 127.0.0.1 --port 8001`, "Iniciar en" `C:\ruta\RUMBO\backend`.

## 5. El túnel de Cloudflare

1. En Cloudflare: **Zero Trust** (menú izquierdo). La primera vez pide un nombre de equipo y el plan
   **Free** (puede pedir una tarjeta aunque cueste $0).
2. **Networks** → **Tunnels** → **Create a tunnel** → **Cloudflared** → nombre `rumbo-laboratorio`.
3. Elige el sistema (Windows o Debian/Ubuntu) y copia el comando que te da. Instala `cloudflared` y lo
   deja **como servicio que arranca solo**:

   - Windows (PowerShell como administrador): primero `winget install --id Cloudflare.cloudflared`, luego
     `cloudflared.exe service install <TOKEN>`.
   - Linux: el comando de la página (`sudo cloudflared service install <TOKEN>`), después de instalar
     el paquete que indica.

   El túnel debe aparecer como **Healthy**.
4. **Public Hostnames** (o **Routes**) → agrega dos:

   | Subdominio | Dominio | Tipo | URL |
   | --- | --- | --- | --- |
   | `ia` | `<dominio>` | HTTP | `localhost:11434` |
   | `chroma` | `<dominio>` | HTTP | `localhost:8001` |

   En el de `ia`, abre **Additional application settings** → **HTTP Settings** → **HTTP Host
   Header**: `localhost:11434`. Ollama rechaza peticiones que lleguen con otro `Host`.

## 6. Proteger con Cloudflare Access

1. **Zero Trust** → **Access** → **Service Auth** → **Service Tokens** → **Create Service Token** →
   nombre `rumbo-api`, duración **Non-expiring**. Copia el **Client ID** y el **Client Secret**: el
   secreto solo se muestra una vez. Pégalos directo en Render (paso 7).
2. **Access** → **Applications** → **Add an application** → **Self-hosted**:
   - Nombre `rumbo-asistente`; dominios `ia.<dominio>` y `chroma.<dominio>`.
   - Política: nombre `solo-render`, **Action: Service Auth**, **Include → Service Token →
     `rumbo-api`**. No agregues otras reglas.

Comprueba desde cualquier computadora (cambia los valores):

```bash
curl -i https://ia.<dominio>/api/tags                       # sin token: 403 o redirección a login
curl -s https://ia.<dominio>/api/tags \
  -H "CF-Access-Client-Id: <id>" -H "CF-Access-Client-Secret: <secreto>"   # JSON con los modelos
curl -s https://chroma.<dominio>/api/v2/heartbeat \
  -H "CF-Access-Client-Id: <id>" -H "CF-Access-Client-Secret: <secreto>"   # {"nanosecond heartbeat": …}
```

Si la primera línea devuelve los modelos, **Access no está protegiendo**: revisa el paso 6.2 antes de
seguir.

## 7. Conectar Render

> Requiere el código de `specs/005-asistente-remoto` (el backend manda el token). Hasta que esté en
> `main`, no configures estas variables en producción.

En Render → `rumbo-api` → **Environment**:

| Variable | Valor |
| --- | --- |
| `OLLAMA_URL` | `https://ia.<dominio>` |
| `CHROMA_HOST` | `chroma.<dominio>` |
| `CHROMA_PORT` | `443` |
| `CF_ACCESS_CLIENT_ID` | el Client ID del paso 6 |
| `CF_ACCESS_CLIENT_SECRET` | el Client Secret del paso 6 |

Guarda (Render redespliega) y revisa `https://rumbo-production.vercel.app/api/salud`: `ollama.disponible`
en `true` y `chroma` con los conteos del paso 4. Luego pregunta algo en el chat de la app publicada.

## Después de un reinicio de la computadora

Con el arranque automático configurado, no hay que hacer nada (en Windows, iniciar sesión). Para
comprobar:

```bash
nvidia-smi                                   # la GPU
ollama ps                                    # vacío está bien: el backend precarga el modelo cada hora
curl http://127.0.0.1:8001/api/v2/heartbeat  # Chroma
```

y en Cloudflare → **Tunnels**, `rumbo-laboratorio` en **Healthy**. La primera pregunta después de
encender puede tardar ~1 min mientras el modelo se carga en la GPU.

## Si algo falla

| Síntoma | Causa probable | Qué hacer |
| --- | --- | --- |
| `/api/salud` dice `ollama.disponible: false` | Compu apagada, túnel caído o token mal | `ollama ps` en la compu, túnel **Healthy**, y el `curl` con token del paso 6 |
| El `curl` con token da 403 | El token no está en la política o se copió mal | Revisa la política `solo-render` y vuelve a pegar el secreto en Render |
| El `curl` a `ia.` da 403 de Ollama (no de Cloudflare) | Falta el HTTP Host Header | Paso 5.4 |
| `chroma` en `/api/salud` muestra error | Chroma no corre o el índice está vacío | `curl http://127.0.0.1:8001/api/v2/heartbeat` y el paso 4 |
| El dominio no resuelve tras cambiar nameservers | DNSSEC seguía activo en Squarespace | Paso 2.2; espera a que expire y revisa en Cloudflare |
| Para revocar el acceso de Render | — | Borra el Service Token en Access y crea otro |
