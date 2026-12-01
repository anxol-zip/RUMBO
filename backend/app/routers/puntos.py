"""Catálogo, semáforo y estado de un punto (CU_02, CU_03)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query

from app.deps import Ahora, Con
from app.schemas import DatosGoogle, PuntoCatalogo, PuntoDetalle, SemaforoOut, SemanaOut, SoloFotoGoogle
from turismo_core import servicio

router = APIRouter(tags=["puntos"])

# La ubicación real del turista (RN_07): se usa para los traslados y no se guarda. Van juntas o ninguna.
Lat = Query(default=None, ge=-90, le=90, description="Latitud del turista; con `lon`, los traslados salen de aquí")
Lon = Query(default=None, ge=-180, le=180, description="Longitud del turista")


def _gps(lat: float | None, lon: float | None) -> tuple[float, float] | None:
    return (lat, lon) if lat is not None and lon is not None else None


@router.get("/puntos", response_model=list[PuntoCatalogo])
def puntos(con: Con, destino: str | None = None, tipo: str | None = None):
    """Catálogo de la zona piloto, con la fuente de cada dato."""
    return servicio.catalogo(con, destino, tipo)


@router.get("/semaforo", response_model=SemaforoOut)
def semaforo(con: Con, ahora: Ahora, origen_id: int | None = None, lat: float | None = Lat, lon: float | None = Lon):
    """Todos los puntos con su color **ahora**, ordenados por conveniencia. Con ``lat`` y ``lon`` (o, sin ellas,
    ``origen_id``) trae el traslado."""
    return servicio.semaforo(con, ahora, origen_id, _gps(lat, lon))


@router.get("/puntos/{punto_id}/estado", response_model=PuntoDetalle)
def estado(punto_id: int, con: Con, ahora: Ahora, origen_id: int | None = None,
           lat: float | None = Lat, lon: float | None = Lon):
    """Tarjeta del punto: semáforo con su razón, próximas horas, clima, traslado, horario, eventos y fuente."""
    return servicio.estado_punto(con, punto_id, ahora, origen_id, _gps(lat, lon))


@router.get("/puntos/{punto_id}/semana", response_model=SemanaOut)
def semana(punto_id: int, con: Con, ahora: Ahora):
    """"¿Cuándo me conviene ir?": tabla día × hora de hoy y los días siguientes (estimado, sin reportes), con
    la hora más tranquila y la más llena de cada día."""
    return servicio.semana_punto(con, punto_id, ahora)


@router.get("/puntos/{punto_id}/google", response_model=DatosGoogle)
def datos_google(punto_id: int, con: Con, idioma: Literal["es", "en"] = "es", foto: bool = False):
    """Horario y precio de Google Places, pedidos en este momento y sin guardarse (términos de Google). Solo los
    lugares del catálogo ampliado tienen ``place_id``; los 23 curados responden ``sin_place_id`` sin llamar a Google.
    Siempre 200 (salvo 404 del punto): si Google falla, ``disponible = false`` y la ficha sigue igual.
    Con ``foto=true`` (solo si el lugar no tiene foto propia) agrega la primera foto de Google y sus autores."""
    return servicio.datos_google(con, punto_id, idioma, con_foto=foto)


@router.get("/puntos/{punto_id}/google/foto", response_model=SoloFotoGoogle)
def foto_google(punto_id: int, con: Con, tamano: Literal["mini", "grande"] = "mini"):
    """Solo la foto de Google Places (miniatura de la lista), sin horario ni precio: SKU más barato. Se pide al
    momento y no se guarda; la miniatura la pide cuando entra en pantalla. Siempre 200 (salvo 404 del punto)."""
    return servicio.foto_google(con, punto_id, tamano)
