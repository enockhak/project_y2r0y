import type { Match } from "./match";
//import type { Result } from "./result";
import { err, ok, type Result } from "./result";

//import { err, ok, type Result } from "./result";

import type { SeasonDataSource } from "./seasonDataSource";
import type { Team } from "./team";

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
export type Form = {
	awayScore: number;
	awayTeamId: string;
	date: string;
	homeScore: number;
	homeTeamId: string;
	status: string;
};

export class Season implements SeasonDataSource {
	private seasonName: string;
	private teams: Map<string, Team>;
	private matches: Set<Match>;
	public constructor(seasonName: string, teams: Map<string, Team>, matches: Set<Match>) {
		if (teams.size < 2) {
			throw new Error("A season must have at least two teams");
		}
		// const uniqueTeams = new Set(teams.values().map((t) => t.getId()));
		// if (uniqueTeams.size !== teams.size) {
		//     throw new Error("Each team in a season must be unique");
		// }
		const teamMap = new Map<string, Team>();

		for (const team of teams.values()) {
			if (teamMap.has(team.getId())) {
				throw new Error("Each team in a season must be unique");
			}
			teamMap.set(team.getId(), team);
		}
		if (seasonName.length === 0) {
			throw new Error("Season name cannot be empty");
		}

		this.seasonName = seasonName;
		this.teams = teamMap;
		this.matches = new Set(matches);
	}
	public getSeasonName(): string {
		return this.seasonName;
	}
	public getTeams(): Team[] {
		return Array.from(this.teams.values());
	}
	public getMatches(): Match[] {
		return Array.from(this.matches);
	}
	public addTeam(team: Team): Result<void, string> {
		if (this.teams.has(team.getId())) {
			return err("A team with that ID already exists in this season");
		}
		this.teams.set(team.getId(), team);
		return ok(undefined);
	}
	public addMatch(match: Match): Result<void, string> {
		// Check that both teams belong to this season.
		// If either is missing, return an error.
		// Otherwise, add the match and return success.
		if (!this.teams.has(match.getHomeTeam().getId()) || !this.teams.has(match.getAwayTeam().getId())) {
			return err("Both teams must belong to this season");
		}
		this.matches.add(match);
		return ok(undefined);
	}

	public getUpcomingFixtures(team: Team): Result<Match[], string> {
		const teamExists = this.teams.has(team.getId());

		if (!teamExists) {
			return {
				ok: false,
				error: "Team is not found",
			};
		}
		const matchArray = Array.from(this.matches);
		const upcomingFixtures = matchArray.filter(
			(m) =>
				m.getStatus() === "scheduled" &&
				(m.getHomeTeam().getId() === team.getId() || m.getAwayTeam().getId() === team.getId()),
		);

		if (upcomingFixtures.length === 0) {
			return {
				ok: true,
				value: [],
			};
		}

		// sort upcomingFixtures by earliest date first
		const sortedUpcomingFixtures = upcomingFixtures.sort((a, b) => a.getDate().getTime() - b.getDate().getTime());

		return {
			ok: true,
			value: sortedUpcomingFixtures,
		};
	}
	public getForm(team: Team): Form[] {
		if (!this.teams.has(team.getId())) {
			throw new Error("Team is not in this season");
		}
		const matchArray = Array.from(this.matches);
		const completedMatches = matchArray.filter((match) => match.getStatus() === "completed");

		const teamMatches = completedMatches.filter(
			(match) => match.getHomeTeam().getId() === team.getId() || match.getAwayTeam().getId() === team.getId(),
		);
		const allForms = teamMatches.toSorted((a, b) => b.getDate().getTime() - a.getDate().getTime());
		return this.parseForm(allForms);
	}
	public parseForm(matches: Match[]): Form[] {
		const matchResult: Form[] = matches.map((match): Form => {
			const homeScore = match.getHomeScore();
			const awayScore = match.getAwayScore();

			if (match.getStatus() !== "completed") {
				throw new Error("All matches must be completed");
			}
			if (homeScore === undefined || awayScore === undefined) {
				throw new Error("All matches must have a valid home score");
			}
			return {
				homeScore,
				awayScore,
				homeTeamId: match.getHomeTeam().getId(),
				awayTeamId: match.getAwayTeam().getId(),
				date: match.getDate().toISOString(),
				status: "completed",
			};
		});
		return matchResult;
	}

	public getRecentForm(team: Team, count: number): Match[] {
		if (!this.teams.has(team.getId())) {
			throw new Error("Team is not in this season");
		}

		const matchArray = Array.from(this.matches);
		const completedMatches = matchArray.filter((match) => match.getStatus() === "completed");

		const teamMatches = completedMatches.filter(
			(match) => match.getHomeTeam().getId() === team.getId() || match.getAwayTeam().getId() === team.getId(),
		);
		// Sort matches by date latest to oldest (newest first)
		const sortedTeamMatches = teamMatches.sort(
			(a, b) => new Date(b.getDate()).getTime() - new Date(a.getDate()).getTime(),
		);

		// Return the specified number of most recent matches
		return sortedTeamMatches.slice(0, count);
	}

	public getStanding(team: Team): Standing {
		let played = 0;
		let wins = 0;
		let draws = 0;
		let losses = 0;
		let goalsFor = 0;
		let goalsAgainst = 0;
		let goalDifference = 0;
		let points = 0;
		for (const match of this.matches) {
			const homeScore = match.getHomeScore();
			const awayScore = match.getAwayScore();

			if (match.getStatus() !== "completed" || homeScore === undefined || awayScore === undefined) {
				continue;
			}
			if (match.getHomeTeam().getId() === team.getId()) {
				played++;
				goalsFor += homeScore;
				goalsAgainst += awayScore;
				if (homeScore > awayScore) {
					wins++;
					points += 3;
				} else if (homeScore === awayScore) {
					draws++;
					points += 1;
				} else {
					losses++;
				}
			} else if (match.getAwayTeam().getId() === team.getId()) {
				played++;
				goalsFor += awayScore;
				goalsAgainst += homeScore;
				if (awayScore > homeScore) {
					wins++;
					points += 3;
				} else if (awayScore === homeScore) {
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

	public removeTeam(teamId: string): Result<void, string> {
		if (!this.teams.has(teamId)) {
			return err("This team is not in this season.");
		}
		if (this.teams.size <= 2) {
			return err("A season must have at least two teams");
		}

		for (const match of this.matches) {
			if (match.getHomeTeam().getId() === teamId || match.getAwayTeam().getId() === teamId) {
				return err("Cannot remove a team with existing fixtures or results.");
			}
		}
		this.teams.delete(teamId);
		return ok(undefined);
	}
}

/**
 * Creates a new season with the specified name, teams, and matches.
 * Invariant:
 * - The season name must be a non-empty string.
 * - The teams array must contain at least two unique teams.
 * Precondition
 * -Matches array must have at least two teams
 * Postcondition
 * - The returned season has the specified name, teams, and matches.

// export function new Season(seasonName: string, teams: Team[], matches: Match[]): Result<Season, string> {
// 	if (teams.length < 2) {
// 		return { ok: false, error: "A season must have at least two teams" };
// 	}

// 	const uniqueTeams = new Set(teams.map((t) => t.id));
// 	if (uniqueTeams.size !== teams.length) {
// 		return { ok: false, error: "Each team in a season must be unique" };
// 	}

// 	return { ok: true, value: { easonName, teams, matches } };
// }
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
// //  */
// export function getUpcomingFixtures(season: Season, team: Team): Result<Match[], string> {
// 	const teamExists = season.teams.some((t) => t.id === team.id);

// 	if (!teamExists) {
// 		return {
// 			ok: false,
// 			error: "Team is not in this season",
// 		};
// 	}

// 	const upcomingFixtures = season.matches.filter(
// 		(match) => match.status === "scheduled" && (match.homeTeam.id === team.id || match.awayTeam.id === team.id),
// 	);

// 	if (upcomingFixtures.length === 0) {
// 		return {
// 			ok: false,
// 			error: "No upcoming fixtures found",
// 		};
// 	}

// 	// next challenge:
// 	// sort upcomingFixtures by earliest date first
// 	const sortedUpcomingFixtures = upcomingFixtures.sort((a, b) => a.date.getTime() - b.date.getTime());

// 	return {
// 		ok: true,
// 		value: sortedUpcomingFixtures,
// 	};
// }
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

//  */
// export function getRecentForm(season: Season, team: Team, count: number): Match[] {
// 	const completedMatches = season.matches.filter((match) => match.status === "completed");

// 	const teamMatches = completedMatches.filter(
// 		(match) => match.homeTeam.id === team.id || match.awayTeam.id === team.id,
// 	);

// 	// Sort matches by date latest to oldest (newest first)
// 	const sortedTeamMatches = teamMatches.sort((a, b) => b.date.getTime() - a.date.getTime());

// 	// Return the specified number of most recent matches
// 	return sortedTeamMatches.slice(0, count);
// }
