# EPL Table Prediction App_Enock's CPSC210 Term Project
## EPL Table Prediction App

## Project Proposal

>### What does it do?
> The objective of this project is to make table prediction for England Premier League **statistical analysis**, which will require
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
by comparing their performance trend and analyse the potential of England premier league players to fit in their teams. 

> ### Why this?
> I've generally held an interest in England soccer which has become part of my daily hobbies by enjoying to watch the match with friends.
 My previous project were kind of simple about website of the players. 
EPL Table Prediction app should not be too challenging to implement  as fixture, team standing, and play performance are all simple UI design. 
I suspect the hardest aspect of the project will be implementing the scoreline probability and season simulation under specific mathematical model constraints. 
### Story 1: Creating Premier League teams

#### Statement

> As a football fan, I want Premier League teams to be stored with their basic information, so that I can use those teams when looking at matches and season data.

#### Success Criteria

- Given a valid team ID, team name, and city, when a team is created, then the team stores all of that information correctly.
- Given different Premier League teams, when they are added to a season, then the season stores those teams.
- Given a season with different teams, when the season is created, then the operation succeeds.

#### Error Criteria

- Given missing team information, such as an empty ID, name, or city, when I try to create the team, then the operation reports an error.
- Given the same team more than once in a season, when I try to create the season, then the operation reports an error.
- Given fewer than two teams, when I try to create a season, then the operation reports an error.

### Story 2: Record matches for a Premier League season

#### Statement

> As a football fan, I want matches between Premier League teams to be stored in a season, so that I can use the match results and fixtures to understand what is happening during the season.

#### Success Criteria

- Given two different teams, when a match is created between them, then the match stores the home team, away team, date, and match status.
- Given a completed match, when the match is created, then its home and away scores are stored.
- Given a scheduled match, when the match is created, then it can be stored without a completed score.
- Given valid matches, when a season is created, then those matches are stored as part of that season.

#### Error Criteria

- Given the same team as both the home and away team, when I try to create a match, then the operation reports an error.

### Story 3: View team performance and upcoming fixtures

#### Statement

> As a football fan, I want to view a team's season performance and upcoming fixtures, so that I can understand how the team is doing and who they will play next.

#### Success Criteria

- Given completed matches involving a team, when I ask for its standing statistics, then I get the number of matches played, wins, draws, losses, points, goals for, goals against, and goal difference.
- Given that a team has played both home and away matches, when its standing is calculated, then the results are calculated correctly from that team's perspective.
- Given scheduled matches involving a team, when I ask for its upcoming fixtures, then I get only scheduled matches involving that team.
- Given multiple upcoming fixtures, when I ask for them, then the fixtures are ordered from the earliest date to the latest date.
- Given a new completed match, when I calculate the team's standing again, then the new result is reflected in its statistics.

#### Error Criteria


- Given a team that is not part of the season, when I ask for its upcoming fixtures, then the operation reports an error.
- Given a team that has no scheduled fixtures, when I ask for its upcoming fixtures, then the operation reports that no upcoming fixtures are available.

### Story 4: View recent team form

#### Statement

> As a football fan, I want to view a team's most recent completed matches, so that I can understand how the team has been performing lately.

#### Success Criteria

- Given completed matches involving a team, when I ask for its recent form, then I get only completed matches involving that team.
- Given more completed matches than the number I requested, when I ask for recent form, then I get only the requested number of most recent matches.
- Given fewer completed matches than the number I requested, when I ask for recent form, then I get all of the completed matches that are available.
- Given completed matches on different dates, when I ask for recent form, then the newest matches are returned first.
- Given scheduled and completed matches, when I ask for recent form, then scheduled matches are not included.
- Given a newly completed match, when I ask for recent form again, then the new match is included and an older match can fall outside the requested range.

#### Error Criteria

- Given a team that is not part of the season, when I ask for its recent form, then the operation reports an error.
