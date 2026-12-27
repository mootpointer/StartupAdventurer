import json
import os
from functools import lru_cache
from pathlib import Path

from typing import Literal

from pydantic import BaseModel, Field, model_validator

ROOT = Path(__file__).resolve().parents[2]


class Option(BaseModel):
    name: str
    badge: str = ""


class OptionGroup(BaseModel):
    name: str = ""
    badge: str = ""
    options: list[Option] = Field(min_length=1)


class StrengthSet(BaseModel):
    """One way of describing strengths, such as superpowers or a personality profile's themes.

    pick: choose the ones that fit, with an optional note on each
    ranked: choose the top few, in order
    points: choose a few, then share points between them
    """

    id: str = Field(pattern=r"^[a-z0-9-]{1,40}$")
    name: str
    format: Literal["pick", "ranked", "points"]
    choose: int = Field(ge=1, le=10)
    points: int = Field(default=30, ge=1, le=1000)
    prompt: str = ""
    groups: list[OptionGroup] = Field(min_length=1)

    @property
    def option_names(self) -> list[str]:
        return [option.name for group in self.groups for option in group.options]

    @model_validator(mode="after")
    def check_options(self):
        if len(set(self.option_names)) != len(self.option_names):
            raise ValueError(f"strength set '{self.id}' lists the same option twice")
        return self


class Project(BaseModel):
    name: str
    description: str = ""


class TeamConfig(BaseModel):
    """Everything that makes the experience belong to one particular team."""

    name: str
    logo: str = "startup-adventurer"
    intro: list[str] = Field(default_factory=list)
    roles: list[str] = Field(default_factory=list)
    strength_sets: list[StrengthSet] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)

    @model_validator(mode="after")
    def check_sets(self):
        ids = [s.id for s in self.strength_sets]
        if len(set(ids)) != len(ids):
            raise ValueError("each strength set needs its own id")
        return self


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
