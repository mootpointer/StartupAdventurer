import json
import os

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.settings import get_settings

DATABASE_URL = os.environ.get("TEST_DATABASE_URL")
if not DATABASE_URL:
    pytest.exit("Set TEST_DATABASE_URL to an empty Postgres database; the tests wipe its tables.", returncode=2)

HEADERS = {"X-Team-Passcode": "sesame"}


TEAM = {
    "name": "Testers",
    "strength_sets": [
        {"id": id, "name": id, "format": id, "choose": 2, "points": 30, "groups": [{"options": options}]}
        for id, options in {
            "pick": [{"name": "Empathy"}, {"name": "Grit"}],
            "ranked": [{"name": "Empathy"}, {"name": "Focus"}, {"name": "Input"}],
            "points": [{"name": "Speed"}, {"name": "Wisdom"}],
        }.items()
    ],
}


def strengths(set_id, *entries):
    return {"set": set_id, "entries": list(entries)}


def character(**changes):
    return {
        "name": "Ada",
        "role": "Engineer",
        "appearance": {
            "skinColor": {"name": "skin-leo", "palette": ["#A46135", "#894D2F"]},
            "tops": {"tshirt": {"name": "t-shirt-leo", "palette": ["#fff"]}},
            "accessories": ["books"],
        },
        "strengths": [
            strengths("ranked", {"name": "Focus"}, {"name": "Empathy"}),
            strengths("points", {"name": "Speed", "level": 20}, {"name": "Wisdom", "level": 10}),
            strengths("pick", {"name": "Empathy", "note": "I listen first"}),
        ],
        "featured_set": "points",
        "quests": [{"project": "Zeta", "contribution": "Led it"}, {"project": "Alpha"}],
        **changes,
    }


@pytest.fixture
def client(monkeypatch, tmp_path):
    (tmp_path / "dist").mkdir()
    (tmp_path / "dist" / "index.html").write_text("the site")
    (tmp_path / "team.json").write_text(json.dumps(TEAM))
    monkeypatch.setenv("TEAM_CONFIG", str(tmp_path / "team.json"))
    (tmp_path / "secret.txt").write_text("secret")
    monkeypatch.setenv("DATABASE_URL", DATABASE_URL)
    monkeypatch.setenv("TEAM_PASSCODE", "sesame")
    monkeypatch.setenv("ADMIN_TOKEN", "admin")
    monkeypatch.setenv("STATIC_DIR", str(tmp_path / "dist"))
    get_settings.cache_clear()
    with TestClient(app, headers=HEADERS) as c:
        with psycopg.connect(DATABASE_URL) as conn:
            conn.execute("TRUNCATE characters CASCADE")
        yield c
    get_settings.cache_clear()


def create(client, **changes):
    response = client.post("/api/characters", json=character(**changes))
    assert response.status_code == 201, response.text
    return response.json()


def test_passcode_guards_everything_but_the_session(client):
    wrong = {"X-Team-Passcode": "nope"}
    assert client.get("/api/session", headers=wrong).json()["passcode_required"] is True
    for path in ("/api/team", "/api/characters"):
        assert client.get(path, headers=wrong).status_code == 401
        assert client.get(path).status_code == 200
    assert client.post("/api/characters", json=character(), headers=wrong).status_code == 401


def test_character_round_trip_keeps_look_strengths_and_quest_order(client):
    created = create(client)
    assert created["edit_token"]
    fetched = client.get(f"/api/characters/{created['id']}").json()
    assert "edit_token" not in fetched and "edit_token_hash" not in fetched
    assert fetched["appearance"] == character()["appearance"]
    kept = [
        {"set": s["set"], "entries": [{k: v for k, v in e.items() if v is not None} for e in s["entries"]]}
        for s in fetched["strengths"]
    ]
    assert kept == character()["strengths"]
    assert fetched["featured_set"] == "points"
    assert [q["project"] for q in fetched["quests"]] == ["Zeta", "Alpha"]
    assert client.get("/api/characters").json() == [fetched]


def test_only_the_owner_or_an_admin_can_change_a_character(client):
    created = create(client)
    url = f"/api/characters/{created['id']}"
    for headers in ({}, {"X-Edit-Token": "guess"}):
        assert client.put(url, json=character(name="Eve"), headers=headers).status_code == 403
        assert client.delete(url, headers=headers).status_code == 403
    owner = {"X-Edit-Token": created["edit_token"]}
    changed = client.put(url, json=character(name="Ada L", quests=[]), headers=owner).json()
    assert changed["name"] == "Ada L" and changed["quests"] == []
    assert client.delete(url, headers={"X-Edit-Token": "admin"}).status_code == 204
    assert client.get(url).status_code == 404


def test_kudos_survive_edits_and_can_be_removed_by_the_recipient(client):
    created = create(client)
    url = f"/api/characters/{created['id']}"
    owner = {"X-Edit-Token": created["edit_token"]}
    kudos = client.post(f"{url}/kudos", json={"from_name": "Bo", "strength_set": "pick", "strength": "Grit", "message": "Legend"}).json()
    client.put(url, json=character(), headers=owner)
    assert client.get(url).json()["kudos"][0]["message"] == "Legend"
    assert client.delete(f"{url}/kudos/{kudos['id']}").status_code == 403
    assert client.delete(f"{url}/kudos/{kudos['id']}", headers=owner).status_code == 204
    assert client.get(url).json()["kudos"] == []


@pytest.mark.parametrize(
    "changes",
    [
        {"name": "  "},
        {"featured_set": "missing"},
        {"strengths": [], "featured_set": "pick"},
        {"strengths": [strengths("points", {"name": "Speed", "level": 20}, {"name": "Wisdom", "level": 11})]},
        {"strengths": [strengths("ranked", {"name": "Empathy"}, {"name": "Focus"}, {"name": "Input"})]},
        {"strengths": [strengths("ranked", {"name": "Grit"})]},
        {"strengths": [strengths("ranked", {"name": "Focus", "level": 3})]},
        {"strengths": [strengths("horoscope", {"name": "Leo"})]},
        {"strengths": [strengths("pick", {"name": "Grit"}, {"name": "Grit"})]},
        {"quests": [{"project": "A"}, {"project": "A"}]},
        {"appearance": {"skinColor": {"name": "x", "palette": ["url(https://example.com)"]}}},
    ],
)
def test_invalid_characters_are_rejected(client, changes):
    if "strengths" in changes:
        changes = {"featured_set": None, **changes}
    assert client.post("/api/characters", json=character(**changes)).status_code == 422


def test_strengths_are_optional(client):
    created = create(client, strengths=[], featured_set=None)
    assert created["strengths"] == [] and created["featured_set"] is None


def test_the_shipped_team_config_is_valid(client, monkeypatch):
    monkeypatch.delenv("TEAM_CONFIG")
    get_settings.cache_clear()
    team = client.get("/api/team").json()
    assert [s["format"] for s in team["strength_sets"]] == ["pick", "ranked", "points"]


def test_missing_character(client):
    missing = "/api/characters/00000000-0000-0000-0000-000000000000"
    assert client.get(missing).status_code == 404
    assert client.post(f"{missing}/kudos", json={"from_name": "Bo", "message": "Hi"}).status_code == 404


def test_site_is_served_without_exposing_other_files(client):
    assert client.get("/c/some-id").text == "the site"
    assert client.get("/%2e%2e/secret.txt").text == "the site"
    assert client.get("/api/nothing").status_code == 404
    assert client.get("/assets/missing.js").status_code == 404
