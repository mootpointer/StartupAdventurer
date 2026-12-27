# Startup Adventurer

A 16-bit way to celebrate the people on your team: who they are, what they're great at, and what they've built together.

![The team gallery](./docs/gallery.png)

- **Create** a pixel-art character, share your strengths, and list the projects you worked on as quests.
- **Celebrate** each other in the team gallery with shout-outs, tied to a strength you've seen in someone.
- **Print** characters as vinyl stickers: one at a time, a sheet of one person, or the whole party.

It began as a Microsoft event experience, was [open-sourced](https://github.com/staticwebdev/StartupAdventurer), and later became Covidence Quest.

## Run it

You need Docker. Choose a passcode for your team and put it in `.env`:

```
TEAM_PASSCODE=something-long-and-hard-to-guess
```

Then start it and open http://localhost:8000:

```bash
docker compose up --build
```

To host it, run the same image anywhere that offers Python containers and Postgres, behind HTTPS.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string. Tables are created on start-up. |
| `TEAM_PASSCODE` | Shared by the team. **Without it, anyone who can reach the site can read and add characters.** |
| `ADMIN_TOKEN` | Optional. Send it as `X-Edit-Token` to change or delete any character through the API. |
| `TEAM_CONFIG` | Path to the team's config file. Defaults to `team.config.json`. |

A character can be edited only from the browser that made it. If someone loses access to theirs, delete it with the admin token:

```bash
curl -X DELETE -H "X-Team-Passcode: $TEAM_PASSCODE" -H "X-Edit-Token: $ADMIN_TOKEN" https://your-site/api/characters/THE-ID
```

## Make it yours

`team.config.json` holds the team's name, logo, intro, roles, strength sets and projects. If your repository is public, keep the real one private: copy it to `team.config.local.json`, which git ignores, and add `TEAM_CONFIG_FILE=./team.config.local.json` to `.env`.

`logo` is `startup-adventurer` or `covidence-quest`. `{year}` in the intro becomes the current year.

### Strength sets

Use as many as you like. People fill in whichever suit them, and choose one to feature on their card.

| `format` | How it works | Good for |
| --- | --- | --- |
| `pick` | Choose the ones that fit, with a note on each | Superpowers, team roles |
| `ranked` | Put your top few in order | CliftonStrengths, VIA Character Strengths |
| `points` | Choose a few, then share out `points` | RPG skills |

`choose` is the most that one person can pick. Options sit in `groups`, and a group's `badge` is used for any option without its own. Badges are the files in `src/components/CharacterOptions/badges`, plus `executing`, `influencing`, `relating`, `thinking`, `lightning-bolt`, `briefcase`, `lightbulb` and `floppy`.

CliftonStrengths is a trademark of Gallup, Inc., which is not affiliated with this project. Only the theme names are listed, for people who already have their results.

## Stickers

Stickers download as transparent PNGs, about 80mm tall at roughly 680dpi, with a white border and a single outline, which is what most die-cut sticker printers ask for. For your own printer, use A4 vinyl sticker paper at 100% scale.

<img src="./docs/stickers.png" alt="A printed sheet of stickers" width="400" />

## Develop

You need Node 22, [uv](https://docs.astral.sh/uv/) and Postgres.

```bash
npm install
```

```bash
cd server && DATABASE_URL=postgresql://localhost/adventurer uv run uvicorn app.main:app --reload
```

```bash
npm start
```

The tests wipe the database they are given, so use a separate one:

```bash
export TEST_DATABASE_URL=postgresql://localhost/adventurer_test
```

```bash
(cd server && uv run pytest)
```

```bash
npm run build && npm run test:e2e
```
