# EPL Table Prediction App

The EPL Table Prediction App will help football fans follow an English Premier League season by organising team information, match results, and upcoming fixtures. Users will be able to store teams and season matches, view a team's season statistics and upcoming fixtures, and review its most recent completed matches. This will help fans understand how their teams are performing throughout the season.

I enjoy following England football and watching matches with friends. My previous projects included simple websites about football players, and this project will allow me to explore football data in greater depth. Although the project's name reflects my interest in England champion prediction, the current scope focuses on the four user stories below. Prediction models and season simulations are possible future extensions. Phase 1 focused design the model, and now phase 2 focuses on creating API endpoints for the user to be able to route Premier league season information. 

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
