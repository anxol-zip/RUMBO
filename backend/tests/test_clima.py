from datetime import datetime

import pytest

from turismo_core import clima
from turismo_core.clima import Pronostico


def _lugar(prob, mm):
    return {"hourly": {
        "time": ["2026-10-18T12:00", "2026-10-18T13:00"],
        "temperature_2m": [21.5, 22.0],
        "precipitation_probability": prob,
        "precipitation": mm,
        "weather_code": [3, 61],
    }}


@pytest.mark.parametrize("prob,mm,nivel", [
    (0, 0, "sin"), (29, 0.1, "sin"), (30, 0, "moderada"), (10, 0.2, "moderada"),
    (60, 0, "fuerte"), (5, 1.0, "fuerte"), (None, None, "sin"),
])
def test_nivel_lluvia(prob, mm, nivel):
    assert clima.nivel_lluvia(prob, mm) == nivel


def test_f_clima_baja_al_aire_libre_y_sube_techado():
    lluvia = Pronostico(1, datetime(2026, 10, 18, 13), 18, 80, 2.0, 61)
    assert clima.f_clima(False, lluvia) == clima.F_AIRE_LIBRE["fuerte"] < 1
    assert clima.f_clima(True, lluvia) == clima.F_TECHADO["fuerte"] > 1
    assert clima.f_clima(False, None) == 1.0


def test_url_pide_todas_las_coordenadas_en_una_consulta():
    url = clima.url_consulta([(19.05796, -98.30223), (18.90972, -98.43421)])
    assert "latitude=19.05796%2C18.90972" in url and "longitude=-98.30223%2C-98.43421" in url
    assert "timezone=America%2FMexico_City" in url and "precipitation_probability" in url


def test_leer_respuesta_en_el_orden_de_los_puntos():
    datos = [_lugar([0, 10], [0, 0]), _lugar([70, 90], [0.5, 2.1])]
    p = clima.leer_respuesta(datos, [7, 9])
    assert len(p) == 4
    assert (p[0].punto_id, p[0].valido_para, p[0].temp_c) == (7, datetime(2026, 10, 18, 12), 21.5)
    assert (p[3].punto_id, p[3].prob_lluvia_pct, p[3].lluvia_mm, p[3].weather_code) == (9, 90, 2.1, 61)
    # Una sola coordenada: Open-Meteo regresa un objeto, no una lista.
    assert len(clima.leer_respuesta(_lugar([0, 0], [0, 0]), [1])) == 2
    with pytest.raises(ValueError):
        clima.leer_respuesta(datos, [7])


def test_ultimo_pronostico_usa_la_consulta_mas_reciente(esquema_prueba):
    con = esquema_prueba()
    con.execute("INSERT INTO destino (id, nombre) VALUES (1, 'X')")
    con.execute("INSERT INTO punto (id, clave, nombre, destino_id, lat, lon) VALUES (1, 'x', 'X', 1, 19, -98)")
    hora = datetime(2026, 10, 18, 13)
    clima.guardar(con, [Pronostico(1, hora, 20, 10, 0, 1)], datetime(2026, 10, 18, 8))
    clima.guardar(con, [Pronostico(1, hora, 19, 85, 3.0, 63)], datetime(2026, 10, 18, 11))
    ult = clima.ultimo_pronostico(con, datetime(2026, 10, 18), datetime(2026, 10, 19))
    p = ult[(1, hora)]
    assert p.prob_lluvia_pct == 85 and p.consultado_en == datetime(2026, 10, 18, 11)


def _punto(con, pid=1):
    con.execute("INSERT INTO destino (id, nombre) VALUES (1, 'X') ON CONFLICT DO NOTHING")
    con.execute("INSERT INTO punto (id, clave, nombre, destino_id, lat, lon) VALUES (%s, %s, 'X', 1, 19, -98)",
                (pid, f"x{pid}"))


def test_purgar_superados_deja_solo_la_consulta_mas_reciente_por_hora(esquema_prueba):
    con = esquema_prueba()
    _punto(con, 1)
    _punto(con, 2)
    horas = [datetime(2026, 10, 18, h) for h in (12, 13, 14)]
    # Tres corridas: cada una vuelve a pronosticar las mismas horas para los dos puntos.
    for consulta, prob in ((8, 10), (9, 40), (10, 85)):
        clima.guardar(con, [Pronostico(pid, h, 20, prob, 0, 1) for pid in (1, 2) for h in horas],
                      datetime(2026, 10, 18, consulta))
    assert con.execute("SELECT COUNT(*) AS n FROM obs_clima").fetchone()["n"] == 18

    assert clima.purgar_superados(con) == 12
    filas = con.execute("SELECT punto_id, valido_para, consultado_en, prob_lluvia_pct FROM obs_clima").fetchall()
    assert len(filas) == 6                                              # una por punto y hora
    assert {f["consultado_en"] for f in filas} == {"2026-10-18T10:00"}  # la más reciente
    assert {f["prob_lluvia_pct"] for f in filas} == {85}


def test_purgar_superados_conserva_horas_que_la_consulta_nueva_ya_no_cubre(esquema_prueba):
    """La historia de horas pasadas se queda: es la que sirve para calibrar la lluvia."""
    con = esquema_prueba()
    _punto(con)
    ayer, hoy = datetime(2026, 10, 17, 13), datetime(2026, 10, 18, 13)
    clima.guardar(con, [Pronostico(1, ayer, 18, 70, 2.0, 61), Pronostico(1, hoy, 20, 10, 0, 1)],
                  datetime(2026, 10, 17, 8))
    clima.guardar(con, [Pronostico(1, hoy, 21, 5, 0, 1)], datetime(2026, 10, 18, 8))  # ya no trae ayer

    assert clima.purgar_superados(con) == 1
    ult = clima.ultimo_pronostico(con, datetime(2026, 10, 17), datetime(2026, 10, 19))
    assert ult[(1, ayer)].prob_lluvia_pct == 70        # la historia de ayer sigue
    assert ult[(1, hoy)].prob_lluvia_pct == 5          # y hoy queda la consulta nueva


def test_purgar_superados_es_idempotente(esquema_prueba):
    con = esquema_prueba()
    _punto(con)
    hora = datetime(2026, 10, 18, 13)
    clima.guardar(con, [Pronostico(1, hora, 20, 10, 0, 1)], datetime(2026, 10, 18, 8))
    clima.guardar(con, [Pronostico(1, hora, 19, 85, 3.0, 63)], datetime(2026, 10, 18, 11))
    assert clima.purgar_superados(con) == 1
    assert clima.purgar_superados(con) == 0
