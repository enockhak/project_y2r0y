# Server team-ID catalogue — 26 November 2026

## User behaviour

Choose a season, open Teams → Manage teams, select a Team ID, review the displayed name/city/ID, then click Add to season. A successful addition appears in the selected season and is removed from the remaining choices. The free-text custom-team form has been removed.

## Where the records come from

The application's eight-club catalogue is defined once in src/server/service.ts: ARS, CHE, LIV, MCI, MUN, TOT, EVE and NEW. These map to Arsenal, Chelsea, Liverpool, Manchester City, Manchester United, Tottenham Hotspur, Everton and Newcastle United. This is the application's controlled club catalogue. Its contents can be extended in that one server location.

GET /teams returns those records. HttpEplApi.listTeams validates the response, and App loads it on startup. browser.ts no longer defines a separate team array. New seasons retain the existing four starter clubs; the other catalogue clubs remain available to add.

POST /seasons/:seasonName/teams now receives only { teamId: "MUN" }. The server looks up the full record, constructs the team using its own canonical details, rejects unknown IDs and extra custom fields, checks duplicates, and uses the existing save-before-success mechanism. Season creation also checks catalogue membership and canonical details so custom teams cannot bypass the restriction through that endpoint.

## File responsibilities

- src/server/service.ts: the shared server catalogue.
- src/server/routes.ts: GET catalogue, ID validation/lookup and canonical team additions; the existing two-season restriction is retained.
- src/client/api.ts and validate.ts: the listTeams request, array validation and ID-only addTeam request.
- src/browser.ts: starts App without a browser-owned team catalogue.
- src/ui/app.ts: loads the catalogue, supplies it to the Teams page, sends the chosen ID and refreshes accepted changes.
- src/ui/Teamspage.ts: fills ID/name options, updates the selected club preview, and submits the ID. Existing season IDs are excluded from available additions.
- public/index.html: replaces custom-name/city inputs with a read-only preview connected to the selector.
- test/rest.test.ts and test/ui.test.ts: retain existing journeys with the new request contract, and add catalogue/preview/unknown-ID/forgery/duplicate/all-enrolled regressions.

Earlier custom entries do not extend the controlled catalogue and are excluded from the Teams cards and match team menus. Their stored records and match history are retained. Existing history views continue to use the saved records.

## Beginner walkthrough

The selector stores an ID, such as MUN. The preview finds the matching record in the catalogue returned by the server. Submitting sends only that ID. The server repeats the lookup rather than trusting a typed name or city. After saving, App reloads the selected season, and the page redraws its cards and remaining options.

Trace: App.start → api.listTeams → TeamsPage.render → renderPreview → onAdd(teamId) → App.addTeam → API → Postteam → catalogTeam → save → refresh.

## Verification

The prepared version passes TypeScript, the unchanged Biome rules and all 63 tests. A real browser check on isolated port 3108 verified the four remaining ID options, changing to TOT and seeing Tottenham Hotspur/London, adding it to 2025-26, removing TOT from the remaining options, and retaining the added card after reload. Its save file was a separate copy; the browser test added nothing to the user's real seasons.

No new source files, packages, configuration changes or lint suppressions were introduced. Model classes, scoring, stylesheet and saved-data file are preserved. The prior records below describe earlier versions.

---

# Season-menu repair — 26 November 2026

This section describes the current season flow. The earlier implementation record below documents the previous version.

## What caused startup to fail

The HTML had the new season buttons, while SeasonsPanel still searched for the removed new-season-name input. Construction threw before App.start could bind navigation or load data. A focused existing UI test reproduced the exact missing-element error; TypeScript alone passed because it does not check HTML IDs.

## What the repair changes

- src/ui/SeasonsPanel.ts now binds the two select-season buttons. Its callback passes only the chosen name to App.
- src/ui/app.ts uses openSeason: find the record, create it with the existing four starter teams only if missing, reload and select it, then open Teams. Opening an existing record retains its teams and matches. An empty app opens Manage seasons so the first action is visible.
- src/client/starterSeason.ts only reads saved seasons during loading. Creation now happens on a menu click. The existing allowed names and their order are retained.
- public/index.html removes the leftover checkbox/form fragment and keeps one complete season section whose IDs match the controller. The existing hover/focus CSS is unchanged.
- test/rest.test.ts uses 2026-27 instead of the old 2026-2027 fixture name, matching the restriction Enock already added. Existing cases remain. A regression verifies listing hides old names without deleting their records.
- test/ui.test.ts starts through the new menu, retains match/rating/resume/statistics/save-failure checks, and tests separate team collections, duplicate rejection, empty startup and reopening a season without replacing saved data.

The backend restriction and filtered list already written by Enock are retained. Models, scoring, framework, Biome configuration, dependencies, stylesheet and the saved-data file are not changed by this repair. Earlier random names remain stored and are excluded from the list by the existing backend filter.

## How to understand the connection

1. The button ID identifies one allowed season.
2. SeasonsPanel listens for a click and calls its supplied function.
3. App.openSeason checks whether that season is loaded.
4. If absent, HttpEplApi asks the existing backend to create and save it.
5. App.loadSeasons refreshes the dropdown and the selected season's screens.
6. Navigation opens Teams; the existing Start match flow remains available from Dashboard.

Loading and creating are separate operations: opening the page reads saved records, while choosing a missing season requests a change. Opening an existing season reuses its record.

## Verification

The prepared repair passes TypeScript, the unchanged Biome rules, and all 56 tests across six test files. This includes the real HTML/controllers, API validation, routes, tactical scoring, save files and restart/resume tests; HTTP transport is injected in UI tests. All 56 tests, TypeScript and Biome also passed after applying the repair to the actual project. In the actual browser on port 3000, verified startup, the two menu choices, creation and opening of both seasons, reopening without a duplicate error, persistence after reload, populated team menus and enabled Start match. The browser check created the two requested records through the normal API; stripping only those records reconstructs the prior save file exactly, confirming all earlier seasons and games are preserved.

## Manual check

Open Manage seasons, hover or focus Create season, choose either name, and confirm Teams opens. Reopen the same name and verify there is no duplicate error and its data remains. From Dashboard choose different teams and start a match. Complete the choices or reload and resume.

---

# What changed — 26 November 2026

## Why the button did nothing

The actual App loaded seasons and team menus, but did not listen to the start-match form or enable its button. PlayMatchePage.ts, Teamspage.ts and MatchesPage.ts were empty. The work below fills those missing pieces rather than changing the model or scoring formula.

## The code's responsibilities

- Pages read forms and display data. They call functions supplied by App.
- App coordinates the selected season, sends requests through HttpEplApi, and refreshes the pages.
- The existing server validates inputs, calculates tactical ratings and standings, and saves accepted changes.
- Navigation switches the visible screen. Its active item now uses aria-current, which the existing CSS expects.

The main path is: form submit → App.startMatch → api.startGame → scenario → choice → App.choose → api.choose → next coach or final result.

## Improvements and where to find them

| File | Change and purpose |
| --- | --- |
| src/ui/app.ts | Connects every page; enables Start match for two valid different teams; handles starting, choosing, opening and resuming matches; refreshes results, standings and team details. One runAction method handles failures and prevents overlapping submissions. |
| src/ui/PlayMatchePage.ts | Displays the current coach's handoff and scenario, collects one radio choice, and enables submission after a choice. It uses the server's turn and never invents or calculates tactical ratings. |
| src/ui/Teamspage.ts | Lists real team names/cities/IDs, adds available existing teams, and submits new custom teams through the existing API. Invalid or duplicate IDs remain subject to server validation. |
| src/ui/MatchesPage.ts | Lists and filters fixtures/results, orders fixtures by date, schedules fixtures, records existing completed ratings, and provides Play/Resume/View result buttons. Scheduled matches start with their original date so the server reuses the fixture. |
| src/ui/MatchResultPage.ts | Displays final server ratings and six decision explanations. Also displays manually recorded results, clearly stating that those have no tactical decision review. Smaller methods replace the large render method. |
| src/ui/Navigation.ts | Updates aria-current as well as the existing active class so the highlighted sidebar item matches the screen. |
| src/ui/SeasonsPanel.ts | Adds a successful-submit reset; custom seasons are still optional and supported. |
| src/ui/dom.ts | Adds checked getters for input and form elements. These avoid unsafe assumptions about the HTML element type. |
| src/ui/teamMenus.ts | Shares team-menu population and the different-away-team default between the dashboard and fixture form. This is Extract Function applied to duplicated work. |
| src/client/starterSeason.ts | Supplies one saved Premier League Practice season with the four starter teams already in browser.ts. Existing seasons are preserved. This is practice data, not an official season roster or a live-data feed. It uses the normal create-season API, so validation and saving still apply. |
| src/client/api.ts | Adds recordMatch for completed results using the existing POST match endpoint. Existing methods, including the injectable fetcher, remain available. |
| src/server/overview.ts | Actually sorts standings by points, rating difference, rating for, then alphabetical name. The rating and league-point calculation is unchanged. |
| public/index.html | Adds an unfinished-match resume control and completed-result inputs to the fixture form, and closes the missing sidebar paragraph. Existing layout and stylesheet are retained. |
| test/ui.test.ts | Adds seven integration tests using the real HTML, controllers, API validation, routes, scoring and temporary save files. Only HTTP transport is injected. |
| test/tableOrder.test.ts | Adds three ordering regressions covering points/difference, rating-for ties, and alphabetical ties. |

## User stories now connected

1. **Teams:** create a custom team, add an available team, and create a season with at least two distinct teams.
2. **Matches:** schedule fixtures without scores, record completed ratings (including zero), play a scheduled fixture, and review previous results.
3. **Team performance:** show played/won/drawn/lost/points/ratings and upcoming fixtures for the selected team.
4. **Recent form:** select the latest three or five completed matches, newest first.
5. **Saving:** accepted changes continue to use the existing server's save-before-success mechanism.
6. **Restoring:** saved data loads at startup. Resume an unfinished match from the dashboard or Fixtures & results after a reload or server restart.
7. **Table:** display and refresh correctly ranked standings.
8. **Dashboard:** show leaders, recent results, upcoming fixtures and the selected season.
9. **Tactical game:** choose existing season/teams, play three rounds per coach, see both totals out of 30 and the six explanations.

## Validation

- The original 43 tests are retained.
- All 53 tests pass: 43 existing and 10 new.
- TypeScript checks pass.
- Biome checks pass with the existing rules, including the 60-line function and 400-line file limits. No suppressions or relaxed rules were added.
- Real-browser verification used an isolated local server on port 3107 and separate saved data. Verified Start match, scenario choices, reload/resume at Coach 2, all six turns, 24/30 versus 8/30, six explanations, updated standings, custom-team creation, fixture scheduling and filtering.
- Integration tests additionally verify custom seasons, adding existing teams, duplicate-team rejection, manually recorded results, latest-three/latest-five form, server restart restoration and failed saving.

## What was deliberately preserved

Package versions, package scripts, Biome configuration, test configuration, existing tests, server/framework, model classes, tactical scenarios and scoring rules were not changed by this implementation. Existing saved seasons are not deleted or replaced. Browser startup adds the practice season through the API if it is missing.

The server still starts with an empty collection when there is no save file; it is the browser startup that offers and saves the practice season.

## How to run and demonstrate

Use the existing commands: pnpm start, pnpm build, pnpm lint, pnpm test.

1. Open http://localhost:3000 and select a season and two different teams.
2. Click Start match, I'm ready, choose a tactic, and Lock in my choice.
3. Refresh after one choice: Resume unfinished match must return to Coach 2.
4. Complete six choices. Check totals/explanations and View league table.
5. In Teams → Manage teams, create a team or add an available existing team.
6. In Fixtures & results, schedule a fixture; use Upcoming fixtures and Play match. Use Completed results to review a result.
7. To record an existing result, change Match status to Completed result and enter the ratings.
8. In Team details, change team and the Latest 3/Latest 5 selector.
9. Restart the server and confirm that saved seasons, teams, fixtures, ratings and resumable games remain.

## Learning walkthrough

Start with App.bindControls, then follow startMatch, receiveGame, showGame and choose. Read PlayMatchPage.render next. Finally follow addTeam and recordMatch into loadSeasons to see how one accepted server change refreshes multiple screens.

Questions to practise: Why does choose send the server's turn number? Why does play use a scheduled fixture's existing date? Why does runAction use finally? Why does the UI display server ratings instead of recalculating them?
