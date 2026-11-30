"""Matriz de traslados entre los puntos con OpenRouteService (docs/04 §2, docs/05).

Se consulta **una sola vez** (una matriz en coche y otra a pie, por bloques) y se guarda en ``matriz_traslado``.
En vivo, el tiempo en coche solo se multiplica por el factor de tráfico (paso 10); a pie no cambia.

Desde la ubicación real del turista (``desde_coordenadas``) se pide en el momento una fila 1 × N y no se guarda en
la base (RN_07); solo se recuerda unos minutos en memoria, con la posición redondeada a una celda de ~100 m.

Datos de ruteo © colaboradores de OpenStreetMap (ODbL), calculados por openrouteservice.org.
"""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from collections.abc import Mapping, Sequence
from dataclasses import dataclass

from turismo_core.ampliar import distancia_m

URL = "https://api.heigit.org/openrouteservice/v2/matrix/{perfil}"   # api.openrouteservice.org responde 410 (2026-11)
PERFILES = {"coche": "driving-car", "pie": "foot-walking"}


@dataclass(frozen=True)
class Traslado:
    origen_id: int
    destino_id: int
    minutos: float | None     # None: ORS no encontró ruta
    km: float | None


def cuerpo(coordenadas: Sequence[tuple[float, float]]) -> dict:
    """ORS pide [lon, lat]; nosotros guardamos (lat, lon)."""
    return {"locations": [[lon, lat] for lat, lon in coordenadas], "metrics": ["duration", "distance"], "units": "km"}


# ORS público: máximo 3,500 pares por consulta (openrouteservice.org/restrictions, revisado 2026-11-25).
BLOQUE = 50   # 50 × 50 = 2,500 pares


def consultar_por_bloques(coordenadas: Sequence[tuple[float, float]], modo: str, api_key: str,
                          bloque: int = BLOQUE, consultar_bloque=None) -> dict:
    """La matriz completa en consultas de ``bloque`` × ``bloque`` (``sources``/``destinations``), unida en el
    mismo formato que una sola consulta. ``consultar_bloque`` se puede cambiar en las pruebas."""
    consultar_bloque = consultar_bloque or _consultar_bloque
    n = len(coordenadas)
    dur = [[None] * n for _ in range(n)]
    dist = [[None] * n for _ in range(n)]
    tramos = [range(i, min(i + bloque, n)) for i in range(0, n, bloque)]
    for origenes in tramos:
        for destinos in tramos:
            datos = consultar_bloque(coordenadas, list(origenes), list(destinos), modo, api_key)
            for a, i in enumerate(origenes):
                for b, j in enumerate(destinos):
                    dur[i][j] = datos["durations"][a][b]
                    dist[i][j] = datos["distances"][a][b]
    return {"durations": dur, "distances": dist}


def _consultar_bloque(coordenadas, origenes: list[int], destinos: list[int], modo: str, api_key: str,
                      timeout: float = 60) -> dict:
    usados = sorted({*origenes, *destinos})
    pos = {k: i for i, k in enumerate(usados)}
    c = cuerpo([coordenadas[k] for k in usados]) | {
        "sources": [pos[k] for k in origenes], "destinations": [pos[k] for k in destinos]}
    req = urllib.request.Request(
        URL.format(perfil=PERFILES[modo]), data=json.dumps(c).encode(),
        headers={"Authorization": api_key, "Content-Type": "application/json",
                 "Accept": "application/json", "User-Agent": "PueblaAhora-hackathon-puebla-turistica-360/0.1"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def leer_matriz(datos: dict, punto_ids: Sequence[int]) -> list[Traslado]:
    """``durations`` en segundos y ``distances`` en km, en el orden de ``punto_ids``."""
    dur, dist = datos["durations"], datos["distances"]
    if len(dur) != len(punto_ids) or any(len(fila) != len(punto_ids) for fila in dur):
        raise ValueError(f"Matriz de {len(dur)} filas para {len(punto_ids)} puntos")
    salida = []
    for i, o in enumerate(punto_ids):
        for j, d in enumerate(punto_ids):
            s, km = dur[i][j], dist[i][j]
            salida.append(Traslado(o, d, None if s is None else round(s / 60, 1), None if km is None else round(km, 2)))
    return salida


# ───────────── Desde la ubicación del turista ─────────────

# Origen "virtual" en la matriz: la ubicación del turista, que no es un punto del catálogo (los ids empiezan en 1).
UBICACION = -1
CELDA_GRADOS = 0.001          # ~110 m: la posición se redondea antes de usarla de llave
VIGENCIA_S = 10 * 60          # la misma celda no vuelve a pedir a ORS en 10 min (ORS público: 500 matrices al día)
MAX_CELDAS = 500
TIMEOUT_VIVO_S = 4            # la lista no espera a ORS más que esto; después va el estimado
# Estimado sin ORS: línea recta × rodeo de las calles, a paso de turista y en coche por ciudad.
RODEO = 1.3
KMH = {"pie": 4.8, "coche": 25.0}

_recientes: dict[tuple[float, float], tuple[float, dict[int, tuple[float | None, float | None]]]] = {}


def estimado(lat: float, lon: float, puntos: Mapping[int, tuple[float, float]]
             ) -> dict[int, tuple[float, float]]:
    """punto -> (minutos en coche, minutos a pie) en línea recta × ``RODEO``: el respaldo si ORS no responde."""
    salida = {}
    for pid, (plat, plon) in puntos.items():
        km = distancia_m(lat, lon, plat, plon) / 1000 * RODEO
        salida[pid] = (round(km / KMH["coche"] * 60, 1), round(km / KMH["pie"] * 60, 1))
    return salida


def _fila_ors(lat: float, lon: float, puntos: Mapping[int, tuple[float, float]], api_key: str,
              consultar_bloque) -> dict[int, tuple[float | None, float | None]]:
    ids = list(puntos)
    coords = [(lat, lon), *(puntos[i] for i in ids)]
    destinos = list(range(1, len(coords)))
    minutos = {}
    for modo in ("coche", "pie"):
        datos = consultar_bloque(coords, [0], destinos, modo, api_key, timeout=TIMEOUT_VIVO_S)
        minutos[modo] = [None if s is None else round(s / 60, 1) for s in datos["durations"][0]]
    return {pid: (minutos["coche"][k], minutos["pie"][k]) for k, pid in enumerate(ids)}


def desde_coordenadas(lat: float, lon: float, puntos: Mapping[int, tuple[float, float]], api_key: str | None,
                      consultar_bloque=None, reloj=time.monotonic) -> tuple[dict[int, tuple[float | None, float | None]], str]:
    """(punto -> (minutos en coche, minutos a pie), fuente) desde una posición cualquiera. ``fuente`` es ``"ors"``
    (rutas reales) o ``"estimado"`` (sin llave o si ORS falla). Nunca lanza."""
    celda = (round(lat / CELDA_GRADOS) * CELDA_GRADOS, round(lon / CELDA_GRADOS) * CELDA_GRADOS)
    ahora = reloj()
    guardada = _recientes.get(celda)
    if guardada and ahora - guardada[0] < VIGENCIA_S and set(guardada[1]) == set(puntos):
        return guardada[1], "ors"
    if api_key:
        try:
            fila = _fila_ors(*celda, puntos, api_key, consultar_bloque or _consultar_bloque)
        except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, KeyError, IndexError, TypeError):
            fila = None
        if fila is not None:
            for vieja in [c for c, (t, _) in _recientes.items() if ahora - t >= VIGENCIA_S]:
                del _recientes[vieja]
            if len(_recientes) >= MAX_CELDAS:
                _recientes.pop(next(iter(_recientes)))
            _recientes[celda] = (ahora, fila)
            return fila, "ors"
    return estimado(lat, lon, puntos), "estimado"
