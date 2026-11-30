"""Google Places API (New): ``place_id`` de los lugares nuevos y horario y precio al abrir su ficha (feature 004).

Términos de Google Maps Platform: **no se guarda nada de esto salvo el place_id**. Ni en la base, ni en archivos,
ni en ChromaDB, ni en caché. Y no se muestra en el mapa (el nuestro no es de Google): solo en la ficha, con la
atribución "Google Maps". https://developers.google.com/maps/documentation/places/web-service/policies

La llave ``GOOGLE_MAPS_API_KEY`` vive solo en el backend. El tope de consultas lo pone la consola de Google; al
pasarlo responde 429 y aquí eso es ``motivo = "cuota"``.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request

from turismo_core.ampliar import distancia_m, normalizar
from turismo_core.config import clave

URL_DETALLES = "https://places.googleapis.com/v1/places/{place_id}?languageCode={idioma}"
URL_BUSCAR = "https://places.googleapis.com/v1/places:searchText"
# Field mask mínimo: estos campos son del SKU "Place Details Enterprise" (1,000 gratis al mes).
CAMPOS_DETALLES = ("regularOpeningHours.weekdayDescriptions,currentOpeningHours.openNow,"
                   "priceLevel,priceRange,attributions")
# Con foto se agrega `photos` (campo del SKU Pro: la llamada sigue cobrándose como Enterprise) y después una
# llamada a Place Photos (su propio SKU) por la primera foto. Solo se pide si el lugar no tiene foto propia.
CAMPO_FOTOS = ",photos"
URL_FOTO = "https://places.googleapis.com/v1/{nombre}/media?maxWidthPx={ancho}&skipHttpRedirect=true"
ANCHO_FOTO = 900          # igual que nuestras fotos grandes
ANCHO_MINI = 200          # miniatura de la lista, igual que nuestras fotos mini
# Solo la foto (miniatura de la lista): Place Details con solo `photos` es el SKU Pro (5,000 gratis al mes),
# más barato que el Enterprise del horario y el precio; después, una llamada a Place Photos.
CAMPOS_SOLO_FOTO = "photos"
# Google devuelve la foto como un enlace temporal en su dominio; cualquier otra cosa se descarta.
HOSTS_FOTO = (".googleusercontent.com", ".ggpht.com")
# Text Search con solo id, nombre y ubicación: SKU "Pro" (5,000 gratis al mes).
CAMPOS_BUSCAR = "places.id,places.displayName,places.location"
TIMEOUT_S = 3            # la ficha no espera a Google más que esto (SC-004)
COINCIDE_M = 250         # el resultado debe estar a esto o menos (el DENUE puede errar ~200 m en plazas)
PALABRAS_COMUNES = 0.6   # o compartir al menos esta parte de las palabras del nombre (typos del DENUE)

NIVELES = {"PRICE_LEVEL_FREE": "gratis", "PRICE_LEVEL_INEXPENSIVE": "economico",
           "PRICE_LEVEL_MODERATE": "moderado", "PRICE_LEVEL_EXPENSIVE": "caro",
           "PRICE_LEVEL_VERY_EXPENSIVE": "muy_caro"}
FUENTE = "Google Maps"


class Cuota(Exception):
    """Google respondió 429: se acabó el tope del día."""


def _llave() -> str | None:
    return clave("GOOGLE_MAPS_API_KEY")


def _pedir(url: str, campos: str, llave: str, cuerpo: dict | None = None, timeout: float = TIMEOUT_S) -> dict:
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    encabezados = {"X-Goog-Api-Key": llave, "Content-Type": "application/json"}
    if campos:                                     # Place Photos no lleva field mask
        encabezados["X-Goog-FieldMask"] = campos
    req = urllib.request.Request(url, data=datos, headers=encabezados)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 429:
            raise Cuota() from e
        raise


def vacio(motivo: str) -> dict:
    return {"disponible": False, "motivo": motivo, "abierto_ahora": None, "horario_semana": [],
            "nivel_precio": None, "rango_precio": None, "atribuciones": [], "foto": None, "fuente": FUENTE}


def _url_foto_valida(url: object) -> bool:
    if not isinstance(url, str):
        return False
    partes = urllib.parse.urlsplit(url)
    return partes.scheme == "https" and bool(partes.hostname) and partes.hostname.endswith(HOSTS_FOTO)


def _foto(d: dict, llave: str, pedir, ancho: int = ANCHO_FOTO) -> dict | None:
    """La primera foto del lugar: enlace temporal de Google (no se guarda) y sus autores, que hay que mostrar."""
    fotos = d.get("photos") or []
    if not fotos or not fotos[0].get("name", "").startswith("places/"):
        return None
    primera = fotos[0]
    try:
        media = pedir(URL_FOTO.format(nombre=primera["name"], ancho=ancho), "", llave)
    except Cuota:
        return None
    except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, KeyError, TypeError):
        return None
    url = media.get("photoUri")
    if not _url_foto_valida(url):
        return None
    autores = [{"nombre": a["displayName"], "uri": a.get("uri") if _es_https(a.get("uri")) else None}
               for a in primera.get("authorAttributions", []) if a.get("displayName")]
    return {"url": url, "autores": autores}


def _es_https(uri: object) -> bool:
    return isinstance(uri, str) and urllib.parse.urlsplit(uri).scheme == "https"


def _rango(r: dict | None) -> dict | None:
    if not r or "startPrice" not in r:
        return None
    ini, fin = r["startPrice"], r.get("endPrice") or {}
    return {"desde": int(ini.get("units", 0)), "hasta": int(fin["units"]) if "units" in fin else None,
            "moneda": ini.get("currencyCode", "MXN")}


def leer_detalles(d: dict, foto: dict | None = None) -> dict:
    """Respuesta de Place Details (New) -> lo que devuelve ``/api/puntos/{id}/google``."""
    salida = {
        "disponible": True, "motivo": None,
        "abierto_ahora": (d.get("currentOpeningHours") or {}).get("openNow"),
        "horario_semana": (d.get("regularOpeningHours") or {}).get("weekdayDescriptions", []),
        "nivel_precio": NIVELES.get(d.get("priceLevel", "")),
        "rango_precio": _rango(d.get("priceRange")),
        "atribuciones": [a["provider"] for a in d.get("attributions", []) if a.get("provider")],
        "foto": foto,
        "fuente": FUENTE,
    }
    if not salida["horario_semana"] and salida["nivel_precio"] is None and salida["rango_precio"] is None \
            and salida["abierto_ahora"] is None and foto is None:
        return vacio("error")            # Google no tiene nada útil de ese lugar
    return salida


def datos(place_id: str | None, idioma: str = "es", pedir=None, con_foto: bool = False) -> dict:
    """Horario, precio y (con ``con_foto``) una foto en este momento. Nunca lanza: si algo falla,
    ``disponible = False`` con su motivo; si solo falla la foto, ``foto = None``."""
    if not place_id:
        return vacio("sin_place_id")
    llave = _llave()
    if not llave:
        return vacio("sin_llave")
    pedir = pedir or _pedir
    try:
        campos = CAMPOS_DETALLES + (CAMPO_FOTOS if con_foto else "")
        d = pedir(URL_DETALLES.format(place_id=urllib.parse.quote(place_id, safe=""), idioma=idioma), campos, llave)
        return leer_detalles(d, _foto(d, llave, pedir) if con_foto else None)
    except Cuota:
        return vacio("cuota")
    except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, KeyError, TypeError):
        return vacio("error")


def solo_foto(place_id: str | None, ancho: int = ANCHO_MINI, pedir=None) -> dict:
    """Solo la primera foto (para la miniatura de la lista), sin horario ni precio. Nunca lanza:
    ``{"disponible", "motivo", "foto"}``; sin foto, ``disponible = False``."""
    def sin(motivo: str) -> dict:
        return {"disponible": False, "motivo": motivo, "foto": None}
    if not place_id:
        return sin("sin_place_id")
    llave = _llave()
    if not llave:
        return sin("sin_llave")
    pedir = pedir or _pedir
    try:
        d = pedir(URL_DETALLES.format(place_id=urllib.parse.quote(place_id, safe=""), idioma="es"),
                  CAMPOS_SOLO_FOTO, llave)
    except Cuota:
        return sin("cuota")
    except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, KeyError, TypeError):
        return sin("error")
    foto = _foto(d, llave, pedir, ancho)
    return {"disponible": True, "motivo": None, "foto": foto} if foto else sin("error")


def coincide(nombre: str, lat: float, lon: float, lugar: dict) -> bool:
    """El resultado de Text Search es el mismo lugar: a ≤ 250 m y con nombre equivalente o casi igual."""
    loc, texto = lugar.get("location") or {}, (lugar.get("displayName") or {}).get("text", "")
    if "latitude" not in loc or distancia_m(lat, lon, loc["latitude"], loc["longitude"]) > COINCIDE_M:
        return False
    a, b = normalizar(nombre), normalizar(texto)
    if not (a and b):
        return False
    pa, pb = set(a.split()), set(b.split())
    return a in b or b in a or len(pa & pb) / len(pa | pb) >= PALABRAS_COMUNES


def buscar_place_id(nombre: str, municipio: str, lat: float, lon: float, pedir=None) -> str | None:
    """``place_id`` del lugar, o None si no hay coincidencia confiable. Lanza ``Cuota`` con 429."""
    llave = _llave()
    if not llave:
        raise SystemExit("Falta GOOGLE_MAPS_API_KEY en backend/.env")
    cuerpo = {"textQuery": f"{nombre}, {municipio}, Puebla", "languageCode": "es", "maxResultCount": 3,
              "locationBias": {"circle": {"center": {"latitude": lat, "longitude": lon}, "radius": float(COINCIDE_M)}}}
    respuesta = (pedir or _pedir)(URL_BUSCAR, CAMPOS_BUSCAR, llave, cuerpo, 10)
    return next((p["id"] for p in respuesta.get("places", []) if coincide(nombre, lat, lon, p)), None)
