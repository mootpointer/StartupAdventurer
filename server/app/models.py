from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

from .settings import TeamConfig

def _text(max_length: int, min_length: int = 0):
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=min_length, max_length=max_length)]


Colour = Annotated[str, StringConstraints(pattern=r"^#[0-9a-fA-F]{3,8}$")]
StyleName = Annotated[str, StringConstraints(pattern=r"^[a-zA-Z0-9-]{1,40}$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ColourSet(Strict):
    name: StyleName
    palette: list[Colour] | None = Field(default=None, max_length=12)


class StyledSelection(Strict):
    style: StyleName | None = None
    color: ColourSet | None = None


class Tops(Strict):
    tshirt: ColourSet | None = None
    shirt: ColourSet | None = None
    jacket: ColourSet | None = None
    hoodie: ColourSet | None = None


class Appearance(Strict):
    skinColor: ColourSet
    hair: StyledSelection | None = None
    facialHair: StyledSelection | None = None
    eyewear: StyleName | None = None
    tops: Tops | None = None
    bottom: StyledSelection | None = None
    shoes: StyleName | None = None
    accessories: list[StyleName] = Field(default_factory=list, max_length=60)


class Strength(Strict):
    name: _text(60, 1)
    level: int | None = Field(default=None, ge=0)
    note: _text(200) | None = None


class Strengths(Strict):
    set: StyleName
    entries: list[Strength] = Field(min_length=1, max_length=10)


class Quest(Strict):
    project: _text(80, 1)
    contribution: _text(200) = ""


class CharacterIn(Strict):
    name: _text(60, 1)
    role: _text(60) = ""
    appearance: Appearance
    strengths: list[Strengths] = Field(default_factory=list, max_length=20)
    featured_set: StyleName | None = None
    quests: list[Quest] = Field(default_factory=list, max_length=30)

    @model_validator(mode="after")
    def check_consistency(self):
        lists = [("project", [q.project for q in self.quests]), ("strength set", [s.set for s in self.strengths])]
        lists += [("strength", [e.name for e in s.entries]) for s in self.strengths]
        for label, names in lists:
            if len(set(names)) != len(names):
                raise ValueError(f"each {label} can only be listed once")
        if self.featured_set and self.featured_set not in [s.set for s in self.strengths]:
            raise ValueError("the featured set has not been filled in")
        return self

    def check_against(self, team: TeamConfig) -> None:
        """Raise ValueError if the strengths don't follow the rules of the team's strength sets."""
        sets = {s.id: s for s in team.strength_sets}
        for filled in self.strengths:
            rules = sets.get(filled.set)
            if not rules:
                raise ValueError(f"This team doesn't use '{filled.set}'.")
            if len(filled.entries) > rules.choose:
                raise ValueError(f"Choose at most {rules.choose} for {rules.name}.")
            unknown = {e.name for e in filled.entries} - set(rules.option_names)
            if unknown:
                raise ValueError(f"{rules.name} doesn't include {', '.join(sorted(unknown))}.")
            if rules.format == "points":
                if sum(e.level or 0 for e in filled.entries) > rules.points:
                    raise ValueError(f"{rules.name} has {rules.points} points to spend.")
            elif any(e.level is not None for e in filled.entries):
                raise ValueError(f"{rules.name} doesn't use points.")


class KudosIn(Strict):
    from_name: _text(60, 1)
    strength_set: StyleName | None = None
    strength: _text(60, 1) | None = None
    message: _text(500, 1)

    @model_validator(mode="after")
    def check_strength(self):
        if bool(self.strength_set) != bool(self.strength):
            raise ValueError("a strength needs the set it belongs to")
        return self


class KudosOut(BaseModel):
    id: UUID
    from_name: str
    strength_set: str | None
    strength: str | None
    message: str
    created_at: datetime


class CharacterOut(BaseModel):
    id: UUID
    name: str
    role: str
    appearance: dict
    strengths: list[Strengths]
    featured_set: str | None
    quests: list[Quest]
    kudos: list[KudosOut]
    created_at: datetime


class CharacterCreated(CharacterOut):
    edit_token: str
