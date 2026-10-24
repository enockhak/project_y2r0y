import type { Match } from "./match";
import type { Result } from "./result";
import type { Team } from "./team";


export class Season {
	private seasonName: string;
    private teams: Map <string,Team>;
	private matches: Set <Match>;
    public constructor (seasonName: string, teams: Map <string, Team>, matches: Set <Match>) {
        if (teams.size < 2) {
            throw new Error("A season must have at least two teams");
        }
        const uniqueTeams = new Set(teams.values().map((t) => t.getId()));
        if (uniqueTeams.size !== teams.size) {
            throw new Error("Each team in a season must be unique");
        }
        this.seasonName = seasonName;
        this.teams = teams;
        this.matches = matches;
    };
};

export type Standing = {
	team: Team;
	played: number;
	wins: number;
	draws: number;
	losses: number;
	goalsFor: number;
	goalsAgainst: number;
	goalDifference: number;
	points: number;
};
/**
 * Creates a new season with the specified name, teams, and matches.
 * Invariant:
 * - The season name must be a non-empty string.
 * - The teams array must contain at least two unique teams.
 * Precondition
 * -Matches array must have at least two teams
 * Postcondition
 * - The returned season has the specified name, teams, and matches.
 * @param seasonName 
 * @param teams 
 * @param matches 
 * @returns 
 */
export function makeSeason(seasonName: string, teams: Team[], matches: Match[]): Result<Season, string> {
	if (teams.length < 2) {
		return { ok: false, error: "A season must have at least two teams" };
	}

	const uniqueTeams = new Set(teams.map((t) => t.id));
	if (uniqueTeams.size !== teams.length) {
		return { ok: false, error: "Each team in a season must be unique" };
	}

	return { ok: true, value: { seasonName, teams, matches } };
}
/**
 * Gets the standing of a team in a season
 *
 * Precondition:
 * - Season satisfies season invariants
 * - team satisfies Team invariant
 * - The season must contain the team
 * 
 * Postcondition:
 * - The returned object will contain the standing information for the team
 * @param season 
 * @param team 
 * @returns Standing
 */

export function getStanding(season: Season, team: Team): Standing {
	let played = 0;
	let wins = 0;
	let draws = 0;
	let losses = 0;
	let goalsFor = 0;
	let goalsAgainst = 0;
	let goalDifference = 0;
	let points = 0;
	for (const match of season.matches) {
		if (match.status !== "completed" || match.homeScore === undefined || match.awayScore === undefined) {
			continue;
		}
		if (match.homeTeam.id === team.id) {
			played++;
			goalsFor += match.homeScore;
			goalsAgainst += match.awayScore;
			if (match.homeScore > match.awayScore) {
				wins++;
				points += 3;
			} else if (match.homeScore === match.awayScore) {
				draws++;
				points += 1;
			} else {
				losses++;
			}
		} else if (match.awayTeam.id === team.id) {
			played++;
			goalsFor += match.awayScore;
			goalsAgainst += match.homeScore;
			if (match.awayScore > match.homeScore) {
				wins++;
				points += 3;
			} else if (match.awayScore === match.homeScore) {
				draws++;
				points += 1;
			} else {
				losses++;
			}
		}
	}
	goalDifference = goalsFor - goalsAgainst;
	return { team, played, wins, draws, losses, goalsFor, goalsAgainst, goalDifference, points };
}
/**
 * Gets the upcoming fixtures for a team in a season
 * Invariants:
 * - team must have id, name, city
 * - The season must contain the team
 * Precondition:
 * - The season must contain the team
 * Postcondition:
 * - The returned array will contain all upcoming fixtures for the team
 * @param season 
 * @param team 
 * @returns Match[]
 */
export function getUpcomingFixtures(season: Season, team: Team): Result<Match[], string> {
	const teamExists = season.teams.some((t) => t.id === team.id);

	if (!teamExists) {
		return {
			ok: false,
			error: "Team is not in this season",
		};
	}

	const upcomingFixtures = season.matches.filter(
		(match) => match.status === "scheduled" && (match.homeTeam.id === team.id || match.awayTeam.id === team.id),
	);

	if (upcomingFixtures.length === 0) {
		return {
			ok: false,
			error: "No upcoming fixtures found",
		};
	}

	// next challenge:
	// sort upcomingFixtures by earliest date first
	const sortedUpcomingFixtures = upcomingFixtures.sort((a, b) => a.date.getTime() - b.date.getTime());

	return {
		ok: true,
		value: sortedUpcomingFixtures,
	};
}
/**
 * Gets the recent form of a team in a season
 * Invariants:
 * - team must have id, name, city
 * - The season must contain the team
 * - The count must be a positive integer
 * Precondition:
 * -count must >= 0
 * Postcondition
 * - The returned array will contain at most 'count' matches
 * @param season 
 * @param team 
 * @param count 
 * @returns Match[]
 */
export function getRecentForm(season: Season, team: Team, count: number): Match[] {
	const completedMatches = season.matches.filter((match) => match.status === "completed");

	const teamMatches = completedMatches.filter(
		(match) => match.homeTeam.id === team.id || match.awayTeam.id === team.id,
	);

	// Sort matches by date latest to oldest (newest first)
	const sortedTeamMatches = teamMatches.sort((a, b) => b.date.getTime() - a.date.getTime());

	// Return the specified number of most recent matches
	return sortedTeamMatches.slice(0, count);
}
