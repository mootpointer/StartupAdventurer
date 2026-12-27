from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

MAX_SKILLS = 4
SKILL_POINTS = 30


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


class GradedSkill(Strict):
    name: _text(60, 1)
    badge: StyleName | None = None
    level: int = Field(ge=0, le=SKILL_POINTS)


class Quest(Strict):
    project: _text(80, 1)
    contribution: _text(200) = ""


class CharacterIn(Strict):
    name: _text(60, 1)
    role: _text(60) = ""
    motto: _text(140) = ""
    appearance: Appearance
    skills: list[GradedSkill] = Field(min_length=1, max_length=MAX_SKILLS)
    quests: list[Quest] = Field(default_factory=list, max_length=30)

    @model_validator(mode="after")
    def check_totals(self):
        if sum(s.level for s in self.skills) > SKILL_POINTS:
            raise ValueError(f"at most {SKILL_POINTS} skill points can be spent")
        for label, names in (
            ("skill", [s.name for s in self.skills]),
            ("project", [q.project for q in self.quests]),
        ):
            if len(set(names)) != len(names):
                raise ValueError(f"each {label} can only be listed once")
        return self


class KudosIn(Strict):
    from_name: _text(60, 1)
    skill: _text(60, 1) | None = None
    message: _text(500, 1)


class KudosOut(BaseModel):
    id: UUID
    from_name: str
    skill: str | None
    message: str
    created_at: datetime


class CharacterOut(BaseModel):
    id: UUID
    name: str
    role: str
    motto: str
    appearance: dict
    skills: list[GradedSkill]
    quests: list[Quest]
    kudos: list[KudosOut]
    created_at: datetime


class CharacterCreated(CharacterOut):
    edit_token: str
