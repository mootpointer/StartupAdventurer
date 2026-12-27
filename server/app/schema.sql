CREATE TABLE IF NOT EXISTS characters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    role text NOT NULL DEFAULT '',
    appearance jsonb NOT NULL,
    strengths jsonb NOT NULL,
    featured_set text,
    edit_token_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quests (
    character_id uuid NOT NULL REFERENCES characters (id) ON DELETE CASCADE,
    project text NOT NULL,
    contribution text NOT NULL DEFAULT '',
    position int NOT NULL,
    PRIMARY KEY (character_id, project)
);

CREATE TABLE IF NOT EXISTS kudos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    character_id uuid NOT NULL REFERENCES characters (id) ON DELETE CASCADE,
    from_name text NOT NULL,
    strength_set text,
    strength text,
    message text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS kudos_character_id ON kudos (character_id);
