# EPL Table Prediction App_Enock's CPSC210 Term Project
## EPL Table Prediction App

## Project Proposal

>### What does it do?
> The objective of this project to make table prediction for England Premier League **statistical analysis**, which will require
>  - viewing fixtures  and match result
>  - team's recent form and basic statistics
> - compare two teams
>  - search and filter players
>  - view player performance
> - League table simulator
>  - match strength analysis
>  - Win|Draw|Loss probability and Scoreline probability model
> - Season simulation 

> 
> The dashboard will allow user to view standings, recent team form, comparing teams, and simulate table. 
> ### Who is it for?
> The target user audience is soccer fans and professional footbal clubs that need to scout and recruits player 
by comparing their performance trend and analyse England premier league players potential fitness to their teams. 

> ### Why this?
> I've generally held an interest in England soccer which has become part of my daily hobbies by enjoying to watch the match with friends.
 My previous project were kind of simple about website of the players. 
EPL Table Prediction app should not be too challenging to implement  as fixture, team standing, and play performance are all simple UI design. 
I suspect the hardest aspect of the project will be implementing the scoreline probability and season simulation under specific mathematical model constraints. 
### Story 1: View team standings and upcoming fixture

#### Statement

> As a football fan, I want to view a team's current Premier League standing and its upcoming fixture,
 so that I can understand the team's position in the league and who they play next.

#### Success Criteria

* Given a team that is currently in the Premier League table, when I ask for its standing, then I get its current position, points, wins, draws, losses, goals for, goals against, and goal difference.
* Given a team with an upcoming fixture, when I ask for its next fixture, then I get the opponent, whether the team is home or away, and the scheduled date.
* Given a team with multiple future fixtures, when I ask for its upcoming fixture, then I get the fixture with the earliest future date.
* Given a completed match, when the league table is recalculated, then the team's standing reflects the result of that match.

#### Error Criteria

* Given a team that does not exist in the Premier League data, when I ask for its standing, then the operation reports an error outcome.
* Given a team with no remaining fixture, when I ask for its upcoming fixture, then the operation reports that no upcoming fixture is available.


### Story 2: View recent team form

#### Statement

> As a football fan, I want to view a team's recent match form, so that I can understand how the team has been performing lately.

#### Success Criteria

* Given a team with at least five completed matches, when I ask for its recent form over five matches, then I get exactly the five most recent completed matches.
* Given recent results of win, win, draw, loss, and win, when I ask for the team's recent form, then I get the corresponding form sequence.
* Given a team with fewer than five completed matches, when I ask for its recent form, then I get all completed matches available.
* Given a new completed match, when I ask for recent form again, then the newest match is included and the oldest match outside the requested range is excluded.

#### Error Criteria

* Given a team that does not exist, when I ask for its recent form, then the operation reports an error outcome.
* Given a request for a negative number of recent matches, then the operation reports an error outcome.


### Story 3: Compare two teams

#### Statement

> As a football analyst, I want to compare two Premier League teams using their season performance statistics, so that I can understand their relative strengths and weaknesses.

#### Success Criteria

* Given two valid Premier League teams, when I compare them, then I get statistics for both teams including points, wins, goals scored, goals conceded, and recent form.
* Given two teams with different goal-scoring records, when I compare them, then each team's goals-per-match value is calculated correctly.
* Given two teams with different recent records, when I compare them, then their recent form statistics reflect only their own completed matches.
* Given new completed matches for either team, when I compare them again, then the comparison reflects the updated season data.

#### Error Criteria

* Given one team that does not exist, when I attempt to compare the two teams, then the operation reports an error outcome.
* Given the same team selected twice, when I attempt to compare them, then the operation reports an error outcome.


### Story 4: Simulate the league table

#### Statement

> As a football analyst, I want to simulate future match outcomes using win, draw, and loss probabilities, 
so that I can explore how possible results could affect the Premier League table.

#### Success Criteria

* Given a future match and valid win, draw, and loss probabilities whose total is 100%, when I run the simulation, then one valid match outcome is produced.
* Given a simulated win, when the table is recalculated, then the winning team receives three points and the losing team receives zero points.
* Given a simulated draw, when the table is recalculated, then both teams receive one point.
* Given multiple future fixtures, when I simulate all remaining matches, then the resulting table includes the effects of all simulated outcomes.
* Given the same original league state, when I run a simulation, then the original table remains unchanged and the simulated result is stored separately.

#### Error Criteria

* Given win, draw, and loss probabilities whose total is not 100%, when I attempt to run the simulation, then the operation reports an error outcome.
* Given any negative probability, then the operation reports an error outcome.
* Given a completed match, when I attempt to simulate a new outcome for that match, then the operation reports an error outcome.

