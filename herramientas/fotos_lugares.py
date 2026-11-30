# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11"]
# ///
"""Fotos de los lugares: de la imagen original a los archivos que usa la app.

Por cada lugar escribe en `frontend/public/fotos/`:

- `<id>.jpg`: 900 × 600 (3:2), recortada al centro; la ficha y la recomendación.
- `<id>-mini.jpg`: 200 × 200 (1:1), recortada al centro; las listas.
- `<id>-completa.jpg`: sin recortar, de 900 a 1400 px el lado largo; solo el visor ampliado.

La entrada es un JSON con una lista de `{"id": ..., "archivo": ...}`: `id` es la `clave` del lugar en
el catálogo y `archivo`, la imagen original ya descargada (Wikimedia Commons u Openverse, con licencia
libre). Con `"solo_completa": true` solo se escribe la versión completa (para las fotos que ya tienen
su grande y su mini hechas a mano). El autor, la licencia y la página de cada foto van en
`frontend/src/data/fotos.js`, que se edita aparte.

Los archivos salen sin metadatos (sin EXIF: ni cámara ni coordenadas). No necesita el entorno del
backend; `uv` instala Pillow solo para este script:

    uv run herramientas/fotos_lugares.py lista.json --dry-run   # qué escribiría y cuánto pesa
    uv run herramientas/fotos_lugares.py lista.json
"""

from __future__ import annotations

import argparse
import io
import json
import re
import sys
import warnings
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "frontend" / "public" / "fotos"
CLAVE_VALIDA = re.compile(r"^[a-z0-9_]{1,64}$")   # también evita rutas como "../algo"

GRANDE = (900, 600)
MINI = (200, 200)
LADO_COMPLETA = 1400
LADO_MINIMO_COMPLETA = 900   # como la grande: una original chica no se ve más chica que hoy

# Una imagen enorme (o hecha para agotar la memoria) se rechaza en lugar de abrirse.
Image.MAX_IMAGE_PIXELS = 60_000_000
warnings.simplefilter("error", Image.DecompressionBombWarning)


def recortar(imagen: Image.Image, tamano: tuple[int, int]) -> Image.Image:
    """Recorte al centro con la proporción de `tamano` y después lo reduce a ese tamaño."""
    return ImageOps.fit(imagen, tamano, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))


def completa(imagen: Image.Image) -> Image.Image:
    """La imagen entera, con el lado largo entre LADO_MINIMO_COMPLETA y LADO_COMPLETA."""
    largo = max(imagen.size)
    objetivo = min(max(largo, LADO_MINIMO_COMPLETA), LADO_COMPLETA)
    if objetivo == largo:
        return imagen.copy()
    escala = objetivo / largo
    nuevo = (round(imagen.width * escala), round(imagen.height * escala))
    return imagen.resize(nuevo, Image.Resampling.LANCZOS)


def jpeg(imagen: Image.Image, calidad: int, progresivo: bool) -> bytes:
    salida = io.BytesIO()
    imagen.save(salida, "JPEG", quality=calidad, optimize=True, progressive=progresivo)
    return salida.getvalue()


def abrir(archivo: Path) -> Image.Image:
    with Image.open(archivo) as original:
        original.load()
        imagen = ImageOps.exif_transpose(original)   # respeta la orientación de la cámara
    return imagen.convert("RGB")


def versiones(entrada: dict) -> dict[str, bytes]:
    imagen = abrir(Path(entrada["archivo"]))
    clave = entrada["id"]
    salida = {f"{clave}-completa.jpg": jpeg(completa(imagen), 78, True)}
    if not entrada.get("solo_completa"):
        if imagen.width < GRANDE[0] or imagen.height < GRANDE[1]:
            raise ValueError(f"mide {imagen.width} × {imagen.height}; la grande necesita al menos 900 × 600")
        salida[f"{clave}.jpg"] = jpeg(recortar(imagen, GRANDE), 82, True)
        salida[f"{clave}-mini.jpg"] = jpeg(recortar(imagen, MINI), 80, False)
    return salida


def main() -> int:
    parser = argparse.ArgumentParser(description=(__doc__ or "").split("\n\n")[0])
    parser.add_argument("lista", type=Path, help="JSON con [{id, archivo, solo_completa?}]")
    parser.add_argument("--dry-run", action="store_true", help="no escribe nada; solo dice qué y cuánto")
    args = parser.parse_args()

    entradas = json.loads(args.lista.read_text(encoding="utf-8"))
    total, fallas = 0, 0
    for entrada in entradas:
        clave = str(entrada.get("id", ""))
        if not CLAVE_VALIDA.match(clave):
            print(f"✗ {clave!r}: clave inválida", file=sys.stderr)
            fallas += 1
            continue
        try:
            archivos = versiones(entrada)
        except Exception as error:   # una foto mala no detiene las demás
            print(f"✗ {clave}: {error}", file=sys.stderr)
            fallas += 1
            continue
        for nombre, datos in archivos.items():
            total += len(datos)
            if not args.dry_run:
                (DESTINO / nombre).write_bytes(datos)
        print(f"{'·' if args.dry_run else '✓'} {clave}: {', '.join(archivos)} ({sum(map(len, archivos.values())) / 1024:.0f} KB)")

    accion = "escribiría" if args.dry_run else "escribió"
    print(f"\nSe {accion} {total / 1024 / 1024:.1f} MB en {DESTINO.relative_to(RAIZ)}; {fallas} con error.")
    return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
