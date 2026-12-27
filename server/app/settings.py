import json
import os
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[2]


class Skill(BaseModel):
    name: str
    badge: str


class Project(BaseModel):
    name: str
    description: str = ""


class TeamConfig(BaseModel):
    """Everything that makes the experience belong to one particular team."""

    name: str
    logo: str = "startup-adventurer"
    intro: list[str] = Field(default_factory=list)
    roles: list[str] = Field(default_factory=list)
    skills: list[Skill] = Field(min_length=4)
    projects: list[Project] = Field(default_factory=list)


class Settings(BaseModel):
    database_url: str
    passcode: str | None
    admin_token: str | None
    static_dir: Path
    team: TeamConfig


@lru_cache
def get_settings() -> Settings:
    team_path = Path(os.environ.get("TEAM_CONFIG") or ROOT / "team.config.json")
    return Settings(
        database_url=os.environ.get("DATABASE_URL", "postgresql://localhost/adventurer"),
        passcode=os.environ.get("TEAM_PASSCODE") or None,
        admin_token=os.environ.get("ADMIN_TOKEN") or None,
        static_dir=Path(os.environ.get("STATIC_DIR") or ROOT / "dist"),
        team=TeamConfig.model_validate(json.loads(team_path.read_text())),
    )
