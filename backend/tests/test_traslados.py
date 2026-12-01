import pytest

from turismo_core import traslados
from turismo_core.config import leer_env


def test_cuerpo_manda_lon_lat():
    c = traslados.cuerpo([(19.04, -98.19), (19.05, -98.30)])
    assert c["locations"] == [[-98.19, 19.04], [-98.30, 19.05]]
    assert c["metrics"] == ["duration", "distance"] and c["units"] == "km"


def test_leer_matriz_convierte_a_minutos():
    datos = {"durations": [[0.0, 1274.0], [1175.55, None]], "distances": [[0.0, 12.50007], [12.28619, None]]}
    t = {(x.origen_id, x.destino_id): x for x in traslados.leer_matriz(datos, [5, 8])}
    assert (t[(5, 8)].minutos, t[(5, 8)].km) == (21.2, 12.5)
    assert t[(8, 5)].minutos == 19.6
    assert t[(8, 8)].minutos is None              # ORS sin ruta
    with pytest.raises(ValueError):
        traslados.leer_matriz(datos, [5])


def test_leer_env(tmp_path):
    env = tmp_path / ".env"
    env.write_text("# comentario\nORS_API_KEY=abc=\nTOMTOM_API_KEY = xyz  # nota\n\nVACIA\n", encoding="utf-8")
    assert leer_env(env) == {"ORS_API_KEY": "abc=", "TOMTOM_API_KEY": "xyz"}
    assert leer_env(tmp_path / "no_existe") == {}


def test_matriz_por_bloques_une_en_orden():
    """7 puntos en bloques de 3: 9 consultas, cada una de ≤ 3 × 3 pares, unidas como una sola matriz."""
    coords = [(19.0 + i / 100, -98.2) for i in range(7)]
    llamadas = []

    def falso(coordenadas, origenes, destinos, modo, api_key):
        llamadas.append((origenes, destinos))
        assert len(origenes) <= 3 and len(destinos) <= 3
        return {"durations": [[i * 10 + j for j in destinos] for i in origenes],
                "distances": [[float(i + j) for j in destinos] for i in origenes]}

    m = traslados.consultar_por_bloques(coords, "pie", "k", bloque=3, consultar_bloque=falso)
    assert len(llamadas) == 9
    assert m["durations"][6][2] == 62 and m["distances"][1][5] == 6.0
    assert all(len(fila) == 7 for fila in m["durations"])


# ── Desde la ubicación real del turista ──

PUNTOS = {1: (19.0430, -98.1980), 2: (19.0500, -98.2100)}


@pytest.fixture
def sin_recientes(monkeypatch):
    monkeypatch.setattr(traslados, "_recientes", {})


def falso_ors(llamadas, coche=(300.0, 1500.0), pie=(600.0, None)):
    def consultar(coordenadas, origenes, destinos, modo, api_key, timeout=None):
        llamadas.append((coordenadas, origenes, destinos, modo, timeout))
        return {"durations": [list(coche if modo == "coche" else pie)], "distances": [[1.0, 2.0]]}
    return consultar


def test_desde_coordenadas_pide_una_fila_1xN_y_la_recuerda(sin_recientes):
    llamadas, reloj = [], {"t": 0.0}
    consultar = falso_ors(llamadas)
    fila, fuente = traslados.desde_coordenadas(19.04, -98.20, PUNTOS, "k", consultar, lambda: reloj["t"])
    assert fuente == "ors" and fila == {1: (5.0, 10.0), 2: (25.0, None)}
    assert [(o, d, m) for _, o, d, m, _ in llamadas] == [([0], [1, 2], "coche"), ([0], [1, 2], "pie")]
    assert llamadas[0][0][1:] == [PUNTOS[1], PUNTOS[2]] and llamadas[0][4] == traslados.TIMEOUT_VIVO_S
    # Moverse dentro de la misma celda (~100 m) no vuelve a llamar a ORS; pasada la vigencia, sí.
    traslados.desde_coordenadas(19.04001, -98.20001, PUNTOS, "k", consultar, lambda: reloj["t"])
    assert len(llamadas) == 2
    reloj["t"] = traslados.VIGENCIA_S + 1
    traslados.desde_coordenadas(19.04, -98.20, PUNTOS, "k", consultar, lambda: reloj["t"])
    assert len(llamadas) == 4


def test_sin_llave_o_si_ors_falla_se_estima(sin_recientes):
    def falla(*a, **k):
        raise TimeoutError()

    fila, fuente = traslados.desde_coordenadas(19.0430, -98.1980, PUNTOS, None, falla)
    assert fuente == "estimado" and fila[1] == (0.0, 0.0)
    fila, fuente = traslados.desde_coordenadas(19.0430, -98.1980, PUNTOS, "k", falla)
    assert fuente == "estimado" and traslados._recientes == {}
    coche, pie = fila[2]
    km = traslados.distancia_m(*PUNTOS[1], *PUNTOS[2]) / 1000 * traslados.RODEO
    assert pie == round(km / 4.8 * 60, 1) and coche < pie
