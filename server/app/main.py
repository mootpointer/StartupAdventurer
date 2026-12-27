import hashlib
import logging
import secrets
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated
from urllib.parse import unquote
from uuid import UUID

from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse
from psycopg import Connection
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

from .models import CharacterCreated, CharacterIn, CharacterOut, KudosIn, KudosOut
from .settings import TeamConfig, get_settings

log = logging.getLogger("uvicorn.error")
SCHEMA = (Path(__file__).parent / "schema.sql").read_text()

SELECT_CHARACTERS = """
    SELECT c.id, c.name, c.role, c.appearance, c.strengths, c.featured_set, c.created_at,
        COALESCE((SELECT jsonb_agg(jsonb_build_object('project', q.project, 'contribution', q.contribution)
                    ORDER BY q.position)
                  FROM quests q WHERE q.character_id = c.id), '[]') AS quests,
        COALESCE((SELECT jsonb_agg(jsonb_build_object('id', k.id, 'from_name', k.from_name, 'strength_set', k.strength_set,
                    'strength', k.strength, 'message', k.message, 'created_at', k.created_at) ORDER BY k.created_at DESC)
                  FROM kudos k WHERE k.character_id = c.id), '[]') AS kudos
    FROM characters c
"""


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    if not settings.passcode:
        log.warning("TEAM_PASSCODE is not set: anyone who can reach this server can read and add characters.")
    with ConnectionPool(settings.database_url, kwargs={"row_factory": dict_row}, open=False) as pool:
        pool.wait(timeout=30)
        with pool.connection() as conn:
            # Serialise start-up so that several workers can boot at once.
            conn.execute("SELECT pg_advisory_xact_lock(727274)")
            conn.execute(SCHEMA)
        app.state.pool = pool
        yield


def connection(request: Request):
    with request.app.state.pool.connection() as conn:
        yield conn


# "function" scope commits before the response goes out, so "saved" always means saved.
Db = Annotated[Connection, Depends(connection, scope="function")]
Token = Annotated[str, Header(alias="X-Edit-Token")]


def matches(given: str, expected: str) -> bool:
    return secrets.compare_digest(given.encode(), expected.encode())


def require_passcode(x_team_passcode: Annotated[str, Header()] = "") -> None:
    passcode = get_settings().passcode
    if passcode and not matches(unquote(x_team_passcode), passcode):
        raise HTTPException(401, "That passcode isn't right.")


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def require_owner(character_id: UUID, db: Db, token: Token = "") -> None:
    row = db.execute("SELECT edit_token_hash FROM characters WHERE id = %s", (character_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Character not found.")
    admin = get_settings().admin_token
    if not matches(hash_token(token), row["edit_token_hash"]) and not (admin and matches(token, admin)):
        raise HTTPException(403, "Only the person who made this character can change it.")


def fetch(db: Connection, character_id: UUID) -> dict:
    row = db.execute(SELECT_CHARACTERS + " WHERE c.id = %s", (character_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Character not found.")
    return row


def follows_team_rules(character: CharacterIn) -> CharacterIn:
    try:
        character.check_against(get_settings().team)
    except ValueError as error:
        raise HTTPException(422, str(error))
    return character


ValidCharacter = Annotated[CharacterIn, Depends(follows_team_rules)]


def save_quests(db: Connection, character_id: UUID, character: CharacterIn) -> None:
    db.execute("DELETE FROM quests WHERE character_id = %s", (character_id,))
    with db.cursor() as cur:
        cur.executemany(
            "INSERT INTO quests (character_id, project, contribution, position) VALUES (%s, %s, %s, %s)",
            [(character_id, q.project, q.contribution, i) for i, q in enumerate(character.quests)],
        )


def columns(character: CharacterIn) -> tuple:
    return (
        character.name,
        character.role,
        Jsonb(character.appearance.model_dump(exclude_none=True)),
        Jsonb([s.model_dump(exclude_none=True) for s in character.strengths]),
        character.featured_set,
    )


app = FastAPI(title="Startup Adventurer", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
api = APIRouter(prefix="/api", dependencies=[Depends(require_passcode)])


@app.get("/api/session")
def session() -> dict:
    """What the sign-in screen may know before a passcode has been given."""
    settings = get_settings()
    return {"name": settings.team.name, "logo": settings.team.logo, "passcode_required": bool(settings.passcode)}


@api.get("/team")
def team() -> TeamConfig:
    return get_settings().team


@api.get("/characters")
def list_characters(db: Db) -> list[CharacterOut]:
    return db.execute(SELECT_CHARACTERS + " ORDER BY c.created_at").fetchall()


@api.post("/characters", status_code=201)
def create_character(character: ValidCharacter, db: Db) -> CharacterCreated:
    token = secrets.token_urlsafe(24)
    row = db.execute(
        "INSERT INTO characters (name, role, appearance, strengths, featured_set, edit_token_hash)"
        " VALUES (%s, %s, %s, %s, %s, %s) RETURNING id",
        (*columns(character), hash_token(token)),
    ).fetchone()
    save_quests(db, row["id"], character)
    return {**fetch(db, row["id"]), "edit_token": token}


@api.get("/characters/{character_id}")
def get_character(character_id: UUID, db: Db) -> CharacterOut:
    return fetch(db, character_id)


@api.put("/characters/{character_id}", dependencies=[Depends(require_owner)])
def update_character(character_id: UUID, character: ValidCharacter, db: Db) -> CharacterOut:
    db.execute(
        "UPDATE characters SET name = %s, role = %s, appearance = %s, strengths = %s, featured_set = %s, updated_at = now()"
        " WHERE id = %s",
        (*columns(character), character_id),
    )
    save_quests(db, character_id, character)
    return fetch(db, character_id)


@api.delete("/characters/{character_id}", status_code=204, dependencies=[Depends(require_owner)])
def delete_character(character_id: UUID, db: Db) -> None:
    db.execute("DELETE FROM characters WHERE id = %s", (character_id,))


@api.post("/characters/{character_id}/kudos", status_code=201)
def add_kudos(character_id: UUID, kudos: KudosIn, db: Db) -> KudosOut:
    fetch(db, character_id)
    return db.execute(
        "INSERT INTO kudos (character_id, from_name, strength_set, strength, message)"
        " VALUES (%s, %s, %s, %s, %s) RETURNING *",
        (character_id, kudos.from_name, kudos.strength_set, kudos.strength, kudos.message),
    ).fetchone()


@api.delete(
    "/characters/{character_id}/kudos/{kudos_id}", status_code=204, dependencies=[Depends(require_owner)]
)
def delete_kudos(character_id: UUID, kudos_id: UUID, db: Db) -> None:
    db.execute("DELETE FROM kudos WHERE id = %s AND character_id = %s", (kudos_id, character_id))


app.include_router(api)


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str) -> FileResponse:
    """Serve the built site, with index.html for the addresses the site routes itself."""
    root = get_settings().static_dir.resolve()
    target = (root / path).resolve()
    if path == "api" or path.startswith("api/"):
        raise HTTPException(404)
    if target.is_file() and target.is_relative_to(root):
        return FileResponse(target)
    if path.startswith("assets/") or not (root / "index.html").is_file():
        raise HTTPException(404)
    return FileResponse(root / "index.html", headers={"Cache-Control": "no-cache"})
