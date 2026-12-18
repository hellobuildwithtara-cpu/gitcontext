import pytest

from app.config import get_settings
from app.ingest.cloner import clone_repo
from app.main import app
from app.routes import get_cloner
from tests.test_ingest_api import local_repo

URL = "https://github.com/acme/shop"
ROUTES = [("get", "/repositories/{id}"), ("get", "/repositories/{id}/files"), ("get", "/repositories/{id}/chunks"),
          ("post", "/repositories/{id}/reindex"), ("post", "/repositories/{id}/index"),
          ("post", "/repositories/{id}/search"), ("post", "/repositories/{id}/ask"), ("get", "/repositories/{id}/questions"),
          ("delete", "/repositories/{id}")]


@pytest.fixture()
def two_users(tmp_path, monkeypatch, new_client):
    monkeypatch.setattr(get_settings(), "workspace_dir", str(tmp_path / "ws"))
    src = local_repo(tmp_path, {"a.py": "def f():\n    return 1\n"})
    app.dependency_overrides[get_cloner] = lambda: (lambda url, dest: clone_repo(str(src), dest))
    alice, bob = new_client("alice@example.com"), new_client("bob@example.com")
    rid = alice.post("/repositories", json={"url": URL}).json()["id"]
    return alice, bob, rid


def call(c, method, path, **kw):
    body = {"query": "f"} if path.endswith("/search") else {"question": "what is f"} if path.endswith("/ask") else None
    return getattr(c, method)(path, **({"json": body} if body else {}), **kw)


def test_owner_can_access(two_users):
    alice, _, rid = two_users
    assert alice.get(f"/repositories/{rid}").json()["status"] == "ready"
    assert alice.get(f"/repositories/{rid}/files").status_code == 200


@pytest.mark.parametrize("method,path", ROUTES)
def test_non_owner_gets_404_on_every_repo_route(two_users, method, path):
    alice, bob, rid = two_users
    r = call(bob, method, path.format(id=rid))
    assert r.status_code == 404
    assert alice.get(f"/repositories/{rid}").json()["status"] == "ready"  # untouched (not deleted/re-queued)


@pytest.mark.parametrize("method,path", ROUTES)
def test_visitor_without_session_is_an_isolated_guest(two_users, new_client, method, path):
    """No sign-in is required, but a brand-new visitor is a fresh guest: Alice's repository is invisible (404)."""
    _, _, rid = two_users
    anon = new_client(signup=False)
    r = call(anon, method, path.format(id=rid))
    assert r.status_code == 404


def test_visitor_without_session_gets_empty_private_workspace(two_users, new_client):
    anon = new_client(signup=False)
    assert anon.get("/repositories").json() == []
    assert anon.get("/usage").json()["repositories"]["used"] == 0
    assert anon.get("/auth/me").json()["email"].endswith("@guest.gitcontext.local")
    assert "gc_session" in anon.cookies  # guest session is HttpOnly-cookie bound to this browser
