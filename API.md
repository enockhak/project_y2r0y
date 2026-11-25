#EPL APP REST API

Base URL: `https://localhost:3000`.

Post  request use `Content-Type:application/json`.

All response bodies are JSON. Errors have this shape:
```json
{ "error": "Explanation of the failure"}
```
*`TeamData`: `{id: string, name: string, city: string}`.
*`MatchData`: `{homeTeamId: string, awayTeamId: string, data: string, status:"scheduled"|"live"| "completed", homeScore?: number, awayScore?: number}`.
*`SeasonData`: `{SeasonName: string, Teams: TeamData[], matches: MatchData[]}`.

A `?` marks an optional field. Date Response are ISO date strings.

### GET /health

Returns the service name and confirms that the server is responding.

* Parameters: none.
* Body: none.
* Success:  `200` with `{ ok: true, service: "210-project"}`.
* Errors: no error to this endpoint


### Post /seasons

Create a season containing teams and matches

* Parameters: none
* Body: `SeasonData`. The season name must be non-empty. The teams array must contain at least two teams with distinct IDs and all rules described in endpoints. An Array of mathes maybe empty and satisfy the rules described in the endpoints. 
* Success: `201` with `SeasonData`.
* Errors:
    * `400` `{ error: "Invalid season data" }` when the body is not object.
    * `400` `{ error: "Invalid season name" }` when seasonName is not a string.
    * `400` `{ error: "Invalid season name can not be empty" }` when `seasonName` is empty.
    * `400` `{ error: "Invalid teams array" }` when `teams` is not an array.
    * `400` `{ error: "A season must have at least two teams" }` when fewer than two teams are supplied.
    * `400` `{ error: "Duplicate saved team ID" }` when multiple teams have the same ID.
    * `409` `{ error: "A season with that name already exists" }` when the league already contains that season name.
    * `500` `{ error: "could not write <path>: <reason>" }` when saving the league to the disk fails.


### Post /seasons/:seasonName/teams

Creates a new team and add it to the existing season

* Parameters: `seasonName` (path), the name of season
* Body: `{id: string, name: string, city: string}`. All these three field must be non-empty. 
* Success: `201` with  the created `TeamData`.
* Errors:
    * `400` `{ error: "Invalid team ID" }` when `id` is not a string.
    * `400` `{ error: "Invalid team name" }` when `name` is not a string.
    * `400` `{ error: "Invalid team city" }` when `city` is not a string.
    * `404` `{ error: "Season not found" }` when there is no season with that team name.
    * `409` `{ error: "A team with that ID already exists in this season" }` when team ID existed in the season before
    * `500` `{ error: "could not write <path>: <reason>" }` when saving the league to the disk fails.



### Post /seasons/:seasonName/matches

Create a new match and add it to existing season

* Parameters: `seasonName` (path), name of the season
* Body: `MatchData`. Home and away Team ID must be different. A valid date must be string. Initiated home and away score must be non-negative. Completed matches require both scores. Scheduled matches must not have scores. Score are optional for live matches.
* Success: `201` with `MatchData`.
* Errors:
    * `400` `{ error: "Invalid match data" }` when the body is not object.
    * `400` `{ error: "Invalid home team ID" }` when `homeTeamId` is not a string.
    * `400` `{ error: "Invalid away team ID" }` when `awayTeamId` is string.
    * `400` `{ error: "Invalid match date" }` when `date` is not a string or cannot be converted to a valid date.
    * `400` `{ error: "Home team not found" }` when the home team ID does not identify a team in this season.
    * `400` `{ error: "Away team not found" }` when the away team ID does not identify a team in this season.
    * `400` `{ error: "Invalid match status" }` when `status` is not `schedule`, `live` or `completed`.


    * `400` `{ error: "Invalid home score" }` when supplied home score is not a non-negative integer. 
    * `400` `{ error: "Invalid away score" }`when supplied away score is not a non-negative integer. 
    * `400` `{ error: "completed matches require both scores" }` when completed miss either home or away score.
    * `400` `{ error: "scheduled matches must not have scores" }` when scheduled matche include either score.
    * `400` `{ error: "Home team and away team cannot be the same" }` when the home team ID and away team ID identify the same team in this season.
    * `400` `{ error: "Both teams must belong to this season" }` when the model  refuses a match whose teams do not belong to the season
    * `404` `{ error: "Season not found " }` when no season with that name.
    * `500` `{ error: "could not write <path>: <reason>" }` when saving the league to the disk fails.



### Get /seasons/:seasonName/teams/:teamId/standing

return a team's statistics from completed matches that have both scores

* Parameters: 
* `seasonName` (path), the name of season.
* `teamId` (path), unique identifier of team.
* Body: none
* Success: `201` with  `{team: TeamData, played: number, wins: number, draws: number,    losses: number, goalsFor: number, goalsAgainst: number, goalDifference: number, points: number}`. A win earns three points and a draw earns one point. Goal difference is goals scored minus goals conceded.
* Errors:
   
    * `404` `{ error: "Season not found" }` when there is no season with that team name.
    * `404` `{ error: "Team  not found" }` when the team does not belong to that season.


### Get /seasons/:seasonName/teams/:teamId/fixtures

return team's scheduled matches, ordered from earliest date to latest date. 

* Parameters: 
* `seasonName` (path), the name of season.
* `teamId` (path), unique identifier of team.
* Body: none
* Success: `201` with `MatchData[]`. Returns `[]` when the team has no scheduled matches. 
* Errors:
   
    * `404` `{ error: "Season not found" }` when there is no season with that team name.
    * `404` `{ error: "Team  not found" }` when the team does not belong to that season.
    * `404` `{ error: "No upcoming fixtures found" }` when the model refuses the fixtures lookup.




### Get /seasons/:seasonName/teams/:teamId/form

return team's completed matchhes ordered from newest to oldest date

* Parameters: 
* `seasonName` (path), the name of season.
* `teamId` (path), unique identifier of team.
* `count` (query, optional), `?count=5`. When omitted, all completed matches involving the team are returned.  
* Body: none
* Success: `201` with `MatchData[]`. Returns `[]` when the team has no scheduled matches. 
* Errors:
   
    * `404` `{ error: "Season not found" }` when there is no season with that team name.
    * `404` `{ error: "Team  not found" }` when the team does not belong to that season.
    * `404` `{ error: "No upcoming fixtures found" }` when the model refuses the fixtures lookup.
   
   

## Saving and Loading

successful POST operations save the league to disk before returning `201`.
Get operations do not save data.

The service loads saved data once at startup. A missing save file starts an empty league. AN unreadable file, malformed JSON or invalid saved data causes startup to fail. saving and loading have no seprate endpoints. 


