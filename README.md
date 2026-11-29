# EPL Tourneying

EPL Tourneying is a football application for managing season data and playing a two-coach tactical game on one screen. Users create seasons, add teams by an ID, schedule fixtures(upcoming matches), record or play matches, and get the result as team form, standings. The game part has has three rounds where two coach compete to use the best soccer tactical to win the match. They predefined choice and each choices carry different weight of ratings.

The project is to help football fan simulating the EPL organization and learn from coach decision to predict the EPL table. The current application uses deterministic tactical ratings rather than a prediction model or a live football data feed. They are eight user stories and beyond that they can enjoy playing the match. The final part of this README section expl

## Running the application

For a fresh checkout, install the packages with pnpm install. Then use these commands from the project root:

| Command | Purpose |
| --- | --- |
| pnpm start | Start the local server on port 3000 and bundle the browser entry into public/app.js. |
| pnpm build | Compile/check TypeScript; this is separate from the browser bundle. |
| pnpm lint | Check the existing Biome rules without rewriting files. |
| pnpm test | Run the complete Vitest suite. |

Open http://localhost:3000/ after starting the server. An empty application opens Manage seasons. Choosing a missing preset creates its record with seven initial catalogue clubs; choosing an existing preset keeps its saved teams and matches. Saved application state normally lives in data/tourneying.json.

## User Interview

I interviewed Freddy about how they follow Premier League teams and matches.

I learned that football fun wants to see the upcoming fixture schedules and then they predict accurately which team to win EPL trophy. Freddy told me that my project is great because the schedule of team matches would also help the football fun to know exactly when to buy a ticket or book hotel of where to watch match from.

## User Stories

### Story 1: Creating Premier League Teams

#### Statement

> As a football fan, I want to create Premier League teams and add them to a season, so that I can use their basic information when looking at matches and season data.

#### Success Criteria

- Given a valid team ID, team name, and city, when a team is created, then the team stores all three values correctly.
- Given an existing season and a valid team that is not already in it, when the team is added to the season, then the season stores that team alongside its existing teams.
- Given at least two valid teams with distinct IDs, when a season is created with those teams, then the season stores exactly those teams.

#### Error Criteria

- Given missing team information, such as an empty ID, name, or city, when I try to create the team, then the operation reports an error.
- Given two teams with the same ID, when I try to create a season containing both, then the operation reports an error.
- Given a season that already contains a team with a particular ID, when I try to add another team with that ID, then the operation reports an error and the season remains unchanged.
- Given fewer than two teams, when I try to create a season, then the operation reports an error.

### Story 2: Record Matches for a Premier League Season

#### Statement

> As a football fan, I want matches between Premier League teams to be stored in a season, so that I can use the match results and fixtures to understand what is happening during the season.

#### Success Criteria

- Given two different teams, a valid match date, and a match status, when a match is created between them, then the match stores the home team, away team, date, and status correctly.
- Given a completed match with a home score of 2 and an away score of 1, when the match is created, then both scores are stored correctly.
- Given a scheduled match, when the match is created, then it is stored without a completed score.
- Given valid matches, when a season is created containing those matches, then the season stores exactly those matches.

#### Error Criteria

- Given the same team as both the home and away team, when I try to create a match, then the operation reports an error.

### Story 3: View Team Performance and Upcoming Fixtures

#### Statement

> As a football fan, I want to view a team's season performance and upcoming fixtures, so that I can understand how the team is doing and who it will play next.

#### Success Criteria

- Given a team with a completed 2–0 home win, a completed 1–1 away draw, and a completed 0–3 away loss, when I ask for its standing statistics, then I get 3 matches played, 1 win, 1 draw, 1 loss, 4 points, 3 goals for, 4 goals against, and a goal difference of -1.
- Given a team with no completed matches, when I ask for its standing statistics, then all its statistics are zero.
- Given scheduled and completed matches involving several teams, when I ask for a team's upcoming fixtures, then I get only scheduled matches involving that team.
- Given multiple upcoming fixtures on different dates, when I ask for them, then the fixtures are ordered from the earliest date to the latest date.
- Given a team with no completed matches and a new completed 1–0 win added to its season, when I calculate its standing again, then I get 1 match played, 1 win, 0 draws, 0 losses, 3 points, 1 goal for, 0 goals against, and a goal difference of 1.
- Given a team in the season that has no scheduled fixtures, when I ask for its upcoming fixtures, then I get an empty result indicating that no upcoming fixtures are available.

#### Error Criteria

- Given a team that is not part of the season, when I ask for its upcoming fixtures, then the operation reports an error.

### Story 4: View Recent Team Form

#### Statement

> As a football fan, I want to view a team's most recent completed matches, so that I can understand how the team has been performing lately.

#### Success Criteria

- Given completed matches involving several teams, when I ask for a team's recent form, then I get only completed matches involving that team.
- Given a team with five completed matches on different dates, when I request its three most recent matches, then I get exactly its three newest completed matches.
- Given a team with two completed matches, when I request its five most recent matches, then I get both available completed matches.
- Given completed matches on different dates, when I ask for recent form, then the newest matches are returned first.
- Given scheduled and completed matches, when I ask for recent form, then scheduled matches are not included.
- Given a team with no completed matches, when I ask for its recent form, then I get an empty result.
- Given a team with at least three completed matches and a newly added completed match dated later than all of them, when I request its three most recent matches again, then I get the new match followed by the two previously newest matches.

#### Error Criteria

- Given a team that is not part of the season, when I ask for its recent form, then the operation reports an error.

### Story 5: Saving Football Data
#### Statement

As a football fan, I want my teams and season matches to be saved automatically after I change them so that I can continue using them after the application restarts.

#### Success Criteria

- After an accepted change, the application saves the updated football collection to a file.
- The saved collection includes the information needed to restore the teams and matches.

#### Error Criteria

- If the application cannot write the save file, it reports an error instead of reporting that the data was saved successfully.

### Story 6: Restoring Football Data
#### Statement

As a football fan, I want my previously saved teams and season matches to be restored when the application starts so that I do not have to enter them again.

#### Success Criteria

- When a valid save file exists, the application restores the saved football collection.
- When no save file exists, the application starts with an empty collection.

#### Error Criteria

- If the save file cannot be read, contains invalid JSON, or contains data that violates the model’s rules, the application reports an error and refuses to load that data.

### Story 7: Viewing the League Table

#### Statement
As a football fan, I want to view the league table so that I can see where each team stands during the season.

#### Success Criteria
- When I open the table for an existing season, I can see each team's position, name, matches played, wins, draws, losses, goals for, goals against, goal difference and points.
- Teams are ranked by points, then goal difference, then goals scored, with the highest values first. Teams still tied are listed alphabetically.

#### Error Criteria
- If the requested season does not exist, I receive a message explaining that the season was not found.

### Story 8: Viewing the League Dashboard

#### Statement
As a football fan, I want a dashboard with an overview of the league so that I can quickly catch up on what is happening in the season.

#### Success Criteria
- When I open the dashboard for an existing season, I can see the season name, leading teams, recent results and upcoming fixtures together.
- Recent results appear newest first, and upcoming fixtures appear earliest first.
- If no results or upcoming fixtures are available, the dashboard clearly says so.

#### Error Criteria
- If the requested season does not exist, I receive a message explaining that the season was not found.

## Final Design

### Purpose and final scope

The system has three main responsibilities: keep a valid league model, process and save changes on the server, and present the selected season in the browser. Football data belongs to a season. Tactical game progress is stored alongside the league so an unfinished game can be resumed.

The interface offers exactly two season names, 2025-26 and 2026-27. The server catalogue currently contains ARS, CHE, LIV, MCI, MUN, TOT, EVE and NEW. App requests this catalogue through GET /teams; users select an ID and preview the corresponding name and city. Team additions send only the ID, and the server supplies the canonical details. Existing saved custom records are retained, but they do not extend this catalogue or populate the new Teams cards and Dashboard team selectors. Historical statistics and other history views still use saved records.

Tactical ratings and league points are different values. Three choice ratings from 0 to 10 produce each coach's total out of 30. Comparing those totals awards a win, draw or loss and 3, 1 or 0 league points. The existing Match fields homeScore/awayScore hold the totals; overview.ts maps the older goalsFor/goalsAgainst/goalDifference names to ratingFor/ratingAgainst/ratingDifference for the interface.

### Main classes, methods and dependencies

| Class or contract | Main methods and responsibility | Depends on |
| --- | --- | --- |
| [Team](src/team.ts) | Constructor stores non-empty ID, name and city; getId, getName and getCity expose them. checkTeam compares IDs. | No browser or HTTP code. |
| [Match](src/match.ts) | Constructor rejects the same team on both sides. Getters expose the teams, date, status and optional scores. | Two Team objects; Date and MatchStatus. Additional request/save-file validation is performed by parseMatch. |
| [Season](src/season.ts) | addTeam rejects a duplicate ID; addMatch checks membership; getStanding computes statistics; getUpcomingFixtures and getRecentForm select and sort relevant matches; getForm returns completed form records. | A Map of Team objects and a Set of Match objects. Implements SeasonDataSource. |
| [SeasonDataSource](src/seasonDataSource.ts) | Describes getSeasonName, getTeams and getMatches, allowing seasonData to read the needed operations through a small interface. | Team and Match types. An interface does not create objects or supply method bodies. |
| [League](src/league.ts) | getSeason, getSeasons and addSeason manage seasons and reject duplicate names. | A Map of Season objects keyed by name. |
| [TacticalGame](src/strategy.ts) | choose validates a choice and returns a new game; view returns the current scenario or final result; save returns the replayable game record. Private reviews/result methods calculate explanations, totals and points. | GameSave, Scenario data and plain GameView/GameResult/DecisionReview types currently housed in client/types.ts. No DOM or HTTP operations. |
| [EplApi and HttpEplApi](src/client/api.ts) | EplApi defines operations such as listTeams, listSeasons, addTeam, startGame, game and choose. HttpEplApi implements them with fetch and validates responses. | Client data types, Zod schemas and an injectable fetch function. |
| [App](src/ui/app.ts) | start loads the catalogue and seasons; openSeason opens or creates a preset; selectSeason refreshes the screens; addTeam/recordMatch/startMatch/choose coordinate changes. runAction handles busy state and errors. | An injected EplApi, Document, Navigation and the concrete page controllers it constructs. These coordination methods are private except constructor/start. |
| [Navigation](src/ui/Navigation.ts) | bind and show connect navigation controls to screens and update the title and active navigation state. | Document and matching data-page/data-screen HTML attributes. |
| [SeasonsPanel](src/ui/SeasonsPanel.ts) | Constructor connects the two preset buttons to a callback; render supplies the selection guidance. | SEASON_NAMES, Document and an App-supplied callback. |
| [TeamsPage](src/ui/Teamspage.ts) | render lists enrolled catalogue teams and all eight catalogue IDs; renderPreview displays the selected club; add/remove callbacks pass its ID. | Catalogue/season data, DOM helpers and add/remove callbacks. |
| [MatchesPage](src/ui/MatchesPage.ts) | render displays/filters fixtures and results; record reads the schedule/result form; callbacks request recording or opening a match. | SeasonData, DOM helpers, formatting functions and App callbacks. |
| [PlayMatchPage](src/ui/PlayMatchePage.ts) | render shows the current coach/round/scenario; showRound reveals choices after the handoff; submitChoice sends the selected choice through a callback. | GameView, team data and DOM helpers. The filename retains the project's existing spelling. |
| [MatchResultPage](src/ui/MatchResultPage.ts) | render shows a played game's totals and six reviews; renderRecorded shows an imported result and explicitly states that it has no tactical decision review. | Server result data and text-formatting helpers. |
| [DashboardPage](src/ui/Dashboardpage.ts), [TablePage](src/ui/TablePage.ts), [TeamDetailsPage](src/ui/TeamDetailsPage.ts) | render displays the overview, ranked rows or a team's statistics. TeamDetailsPage also handles the Latest 3/Latest 5 selection. | Response data and view/DOM helpers, with no direct HTTP requests. |

The main ownership relationships are League → Seasons → Teams/Matches, with each Match referring to its home and away Team. Arrays returned by the collection getters are separate array containers; that does not make every returned object deeply immutable. Match.getDate, for example, returns a Date object.

### Server functions and the request boundary

[framework/router.ts](src/server/framework/router.ts) matches HTTP methods/paths to handlers. [server/routes.ts](src/server/routes.ts) contains the application's handlers and policies. The similarly named files have different roles: the framework dispatches a request, while handlers decide whether a season, team, match or tactical choice is valid.

| Server module | Main functions or data | Role |
| --- | --- | --- |
| [routes.ts](src/server/routes.ts) | getTeams, getSeasons, postSeason, Postteam, postMatch, getStanding/getFixtures/getForm, getTable/getDashboard, postGame/getGame/postChoice | Handle requests; enforce the allowed season/catalogue rules; check duplicate fixtures and stale game turns; translate outcomes to HTTP responses. |
| [service.ts](src/server/service.ts) | TEAM_CATALOG, AppService, startService, mutate, gamesOf, requireValue, RequestError | Own catalogue configuration and server state; restore saved data; serialize mutations; save a draft before accepting it as the in-memory state. AppService is a record type, not a class. |
| [validate.ts](src/server/validate.ts) | parseTeam, parseMatch, parseSeason, parseLeague | Check unknown input and reconstruct model objects. Match validation checks dates, team references, statuses and score requirements. |
| [persistence.ts](src/server/persistence.ts) | readJsonFile, writeJsonFile, teamData, matchData, seasonData | Convert model objects to JSON-friendly data and read/write files. Match serialization stores team IDs and ISO date strings. |
| [overview.ts](src/server/overview.ts) | leagueData, seasonView, tableFor, dashboardFor | Build response data. seasonView associates a game ID with its fixture; tableFor sorts by points, rating difference, rating for and name. |
| [scenarios.ts](src/server/scenarios.ts) | SCENARIOS | Supply the three tactical scenarios, choice IDs, fixed ratings and explanations. |

~~~mermaid
flowchart LR
    Pages["HTML and page controllers"] -->|callbacks| App
    App -->|calls| API["EplApi interface"]
    HTTP["HttpEplApi"] -. implements .-> API
    HTTP -->|HTTP requests| Framework["Framework router"]
    Framework --> Handlers["Application route handlers"]
    Handlers --> Domain["League, Season, Team, Match, TacticalGame"]
    Handlers --> Service["Service mutation and restoration"]
    Service --> JSON["JSON serializers and parsers"]
    JSON --> File["data/tourneying.json"]
~~~

### Two representative workflows

**Adding a team:** App.start reads GET /teams through HttpEplApi.listTeams. TeamsPage fills the ID menu and previews the selected record. On submission, App.addTeam sends a body such as {teamId: "MUN"}. Postteam uses catalogTeam to obtain the canonical club, calls Season.addTeam on the draft, and returns success only after mutate saves. App reloads the season; the new card appears and all eight IDs remain selectable. Attempting to add an enrolled ID displays the server duplicate error.

**Removing a team:** Each enrolled team card has a Remove from season button. TeamsPage calls App's removal callback; HttpEplApi sends DELETE /seasons/:seasonName/teams/:teamId. The server finds that season and team, then calls Season.removeTeam inside the existing saved-change mechanism. Removal is rejected if fewer than two teams would remain or any fixture/result references the team. Success refreshes the cards, match menus, dashboard and table. The catalogue and other seasons retain the club, and it can be added again by ID. Rejected requests and failed saves display an explanation and keep the membership unchanged.


**Playing a match:** App.startMatch sends the season and two team IDs. postGame finds or creates a scheduled fixture and TacticalGame. PlayMatchPage displays the server's scenario. Each choice request contains a choiceId and expected turn. postChoice rejects stale turns, obtains a new game from choose, and after six choices completeFixture writes the calculated totals into the league fixture. App displays the result and refreshes standings and recent form. Reopening a scheduled fixture sends its original date so the server can reuse the fixture instead of creating another one.

A playing GameView uses status "playing"; its league fixture remains "scheduled" until completion. The gameId lets the interface identify an unfinished match and offer Resume match.

### Design strengths

1. **Domain operations can be reused without a web page.** Team, Match, Season and League do not depend on the DOM, HTTP handlers or HTML IDs. For example, changing the table layout requires TablePage/view-helper changes rather than changing Season.getStanding. The model tests exercise these objects directly. TacticalGame likewise has no DOM/HTTP operations, although its response types currently live in the client types module.

2. **The API and callback boundaries make the UI testable.** App receives an EplApi, HttpEplApi receives its fetch function, and pages receive callbacks instead of constructing servers. The UI tests use the actual HTML, controllers, validation, routes, scoring and temporary save files, replacing only HTTP transport. This makes it possible to test a whole Start match journey and a failed save without a running browser server.

3. **Canonical team data and save-before-success reduce inconsistent changes.** A team addition sends an ID, so catalogTeam supplies the name/city and Season.addTeam protects against duplicates. mutate reconstructs a draft league, waits for the file write, and only then replaces the live league/games references. TacticalGame.choose returns a new game, allowing a failed operation to leave the old game state unchanged. The queue orders changes within one server process; this is narrower than a database transaction.

### Design weaknesses and how they could evolve

| Concrete weakness | Future change that becomes difficult and why | Improvement |
| --- | --- | --- |
| App directly constructs every page and refreshes several pages in selectSeason. | Adding another season-dependent page requires edits to App fields/construction/refresh logic as well as the new HTML and controller. App knows each concrete page rather than a common page contract. | Introduce a small page-controller interface and registry that accepts a shared season context. Keep page-specific event handling inside each controller. This would reduce how many App branches change when a page is added. |
| Persistence is one whole-file JSON write with an in-process queue. writeJsonFile writes directly to the destination file. | A large league causes full serialization and reconstruction on changes. Two independent server processes do not share the queue, and an interrupted write can leave a partial file. A failed write protects the current in-memory draft, but does not guarantee disk crash recovery. | Put load/save behind a repository interface. For a local version, write a temporary file and rename it after success. For multiple processes/users, use database transactions and uniqueness constraints rather than relying on one process's queue. |
| Restored TacticalGame records store choice IDs and are replayed against the current SCENARIOS. Snapshot version 1 identifies the save format, not a separate tactical-rules version. | Changing a previously saved choice ID or rating can invalidate a restored game or recalculate a completed total differently from its saved fixture. Adding a different round count also affects the fixed limits in strategy.ts, route schemas and client validation. | Store a tactical-rules version and retain the corresponding scenario set, or persist an immutable decision/result history. Add migrations and a shared rules configuration before changing scoring or round counts. |

### Tests and implementation status

The suite covers model invariants/statistics, tactical rules, REST validation and persistence, table ordering, and UI journeys. The relevant files are [PhaseOne.test.ts](test/PhaseOne.test.ts), [strategy.test.ts](test/strategy.test.ts), [rest.test.ts](test/rest.test.ts), [tableOrder.test.ts](test/tableOrder.test.ts), and [ui.test.ts](test/ui.test.ts)

## Demo Video

[Watch the EPL Tourneying demonstration](https://youtu.be/x7CJBSu35qE)

