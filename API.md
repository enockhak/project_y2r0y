# EPL App REST API

Base URL: `http://localhost:3000`

POST requests use `Content-Type: application/json`.
All response bodies are JSON. Errors have this shape:

```json
{ "error": "Explanation of the failure" }
```

## GET /health

No parameters or request body.

Success: `200`

```json
{ "ok": true, "service": "210-project" }
```

## POST /seasons

Creates a season.

Request body:

```json
{
  "seasonName": "2026-2027",
  "teams": [
    { "id": "ARS", "name": "Arsenal", "city": "London" },
    { "id": "LIV", "name": "Liverpool", "city": "Liverpool" }
  ],
  "matches": []
}
```

The season name must be non-empty. At least two teams with
distinct IDs are required. Team IDs, names and cities must
be non-empty strings. Matches must satisfy the rules below
and reference teams in this season.

Success: `201`, returning the created season with its teams
and matches.

Errors:
- `400`: invalid season, team or match data.
- `409`: a season with that name already exists.
- `500`: saving to disk failed.

## POST /seasons/:seasonName/teams

Adds a team to an existing season.

Path parameter: `seasonName`, for example `2026-2027`.

Request body:

```json
{ "id": "CHE", "name": "Chelsea", "city": "London" }
```

All three fields must be non-empty strings.

Success: `201`, returning the created team's ID, name and city.

Errors:
- `400`: invalid team data.
- `404`: season not found.
- `409`: the team ID already exists in that season.
- `500`: saving to disk failed.

## POST /seasons/:seasonName/matches

Adds a match to an existing season.

Path parameter: `seasonName`, for example `2026-2027`.

Request body for a completed match:

```json
{
  "homeTeamId": "ARS",
  "awayTeamId": "LIV",
  "date": "2026-10-30T18:00:00.000Z",
  "status": "completed",
  "homeScore": 2,
  "awayScore": 1
}
```

Rules:
- Both teams must exist in the season and have different IDs.
- The date must be a valid date string.
- Status must be `scheduled`, `live` or `completed`.
- Supplied scores must be non-negative integers.
- Completed matches require both scores.
- Scheduled matches must omit both scores.
- Live matches may omit scores.

Success: `201`, returning the created match. Its date is
returned as an ISO string.

Errors:
- `400`: invalid match data or the model refuses the match.
- `404`: season not found.
- `500`: saving to disk failed.

## GET /seasons/:seasonName/teams/:teamId/standing

Returns a team's statistics from completed, scored matches.

Path parameters:
- `seasonName`: season name.
- `teamId`: team ID, for example `ARS`.

No request body or query parameters.

Success: `200`

Example after Arsenal wins 2–1:

```json
{
  "team": { "id": "ARS", "name": "Arsenal", "city": "London" },
  "played": 1,
  "wins": 1,
  "draws": 0,
  "losses": 0,
  "goalsFor": 2,
  "goalsAgainst": 1,
  "goalDifference": 1,
  "points": 3
}
```

Errors:
- `404`: season or team not found.

## GET /seasons/:seasonName/teams/:teamId/fixtures

Returns the team's scheduled matches, earliest date first.

Path parameters:
- `seasonName`: season name.
- `teamId`: team ID, for example `ARS`.

No request body or query parameters.

Success: `200`

```json
[
  {
    "homeTeamId": "ARS",
    "awayTeamId": "LIV",
    "date": "2026-11-10T18:00:00.000Z",
    "status": "scheduled"
  }
]
```

Returns `[]` when the team has no scheduled matches.

Errors:
- `404`: season or team not found.

## Persistence

Successful POST operations save the league to
`data/league.json` by default. Startup reads that file and
rebuilds the model. A missing file starts an empty league.
Invalid saved data causes startup to fail.

GET operations do not change or save data.