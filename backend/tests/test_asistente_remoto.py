"""Asistente en la computadora del laboratorio (specs/005): encabezados de Cloudflare Access y 503 sin la URL."""

from __future__ import annotations

import io
import json

from app.routers import sistema
from turismo_core import llm, rag, vector

from tests.test_api import cliente  # noqa: F401  (fixture con BD sintética)

TOKEN = {"CF-Access-Client-Id": "id-prueba", "CF-Access-Client-Secret": "secreto-prueba"}


def _capturar(monkeypatch, modulo) -> list:
    """Parcha ``urlopen`` del módulo y guarda (Request, timeout) de cada llamada."""
    llamadas = []

    def falso(req, timeout):
        llamadas.append((req, timeout))
        return io.BytesIO(json.dumps({"models": [], "embeddings": [[0.0]]}).encode())

    monkeypatch.setattr(modulo.urllib.request, "urlopen", falso)
    return llamadas


def _encabezados(req) -> dict:
    return {k.lower(): v for k, v in req.header_items()}


def test_post_manda_el_token_solo_si_esta_configurado(monkeypatch):
    llamadas = _capturar(monkeypatch, llm)
    monkeypatch.setattr(llm, "ACCESO", TOKEN)
    llm.embeber(["hola"])
    monkeypatch.setattr(llm, "ACCESO", {})
    llm.embeber(["hola"])
    con, sin = (_encabezados(r) for r, _ in llamadas)
    assert con["cf-access-client-id"] == "id-prueba" and con["cf-access-client-secret"] == "secreto-prueba"
    assert not any(k.startswith("cf-access") for k in sin)


def test_chroma_remoto_va_por_https_con_el_token(monkeypatch):
    usados = []
    monkeypatch.setattr(vector.chromadb, "HttpClient", lambda **kw: usados.append(kw) or object())
    monkeypatch.setattr(vector, "ACCESO", TOKEN)
    monkeypatch.setenv("CHROMA_HOST", "chroma.ejemplo.com")
    for puerto in ("443", "8001"):
        monkeypatch.setenv("CHROMA_PORT", puerto)
        monkeypatch.setattr(vector, "_cliente", None)
        vector.cliente()
    https, local = usados
    assert https["ssl"] is True and https["port"] == 443 and https["headers"] == TOKEN
    assert local["ssl"] is False and local["port"] == 8001


def test_salud_revisa_ollama_con_el_token(monkeypatch):
    llamadas = _capturar(monkeypatch, sistema)
    monkeypatch.setattr(llm, "ACCESO", TOKEN)
    assert sistema._ollama()["disponible"] is True
    req, timeout = llamadas[0]
    assert _encabezados(req)["cf-access-client-id"] == "id-prueba" and timeout == 3


def test_503_no_muestra_la_direccion_del_laboratorio(cliente, monkeypatch):  # noqa: F811
    c, _ = cliente

    def caido(*_a, **_k):
        raise llm.SinOllama("Ollama no responde en https://ia.ejemplo.com: timed out")

    monkeypatch.setattr(llm, "_post", caido)
    monkeypatch.setattr(rag.vector, "coleccion", lambda *_: (_ for _ in ()).throw(AssertionError("no debe llegar")))
    r = c.post("/api/chat", json={"pregunta": "¿Qué hago hoy?"})
    assert r.status_code == 503
    assert r.json() == {"detail": "El asistente no está disponible."}
