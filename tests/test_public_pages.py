from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)


@pytest.mark.parametrize("path", ["/privacy", "/terms"])
def test_public_legal_pages_serve_the_spa(path):
    response = client.get(path)

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert '<main class="container" id="app">' in response.text


def test_spa_router_uses_direct_public_paths_without_a_hash():
    app_js = (Path(__file__).parent.parent / "frontend" / "js" / "app.js").read_text(
        encoding="utf-8"
    )

    assert "['/privacy', '/terms'].includes(window.location.pathname)" in app_js
    assert "window.location.hash.slice(1) || publicPath" in app_js
