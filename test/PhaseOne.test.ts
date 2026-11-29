import { beforeEach, describe, expect, test } from "vitest";
import { League } from "../src/league";
import { Match } from "../src/match";
import { Season } from "../src/season";
import { Team } from "../src/team";

let arsenal: Team;
let liverpool: Team;
let chelsea: Team;

beforeEach(() => {
	const arsenalResult = new Team("ARS", "Arsenal", "London");
	const liverpoolResult = new Team("LIV", "Liverpool", "Liverpool");
	const chelseaResult = new Team("CHE", "Chelsea", "London");

	arsenal = arsenalResult;
	liverpool = liverpoolResult;
	chelsea = chelseaResult;
});

describe("Team construction", () => {
	test("should initialize with a valid  Premier League team", () => {
		const result = new Team("ARS", "Arsenal", "London");
		expect(result).toBeInstanceOf(Team);
	});
	test("rejects invalid team data", () => {
		expect(() => new Team("", "", "")).to.throw("Invalid team data");
	});
	test("rejects invalid team with empty ID", () => {
		expect(() => new Team("", "Arsenal", "London")).to.throw("Invalid team data");
	});
	test(" to include", () => {
		const result = new Team("CHE", "Chelsea", "London");
		expect(result.getName()).to.deep.equal("Chelsea");
	});
});
describe("Match construction", () => {
	test("creates a valid scheduled match", () => {
		const result = new Match(arsenal, liverpool, new Date(), "scheduled");

		expect(result.getStatus()).toBe("scheduled");
		expect(result.getHomeScore()).toBeUndefined();
		expect(result.getAwayScore()).toBeUndefined();
	});
});

describe("Season construction", () => {
	test("creates a season with different teams", () => {
		//const teams = new Season("2026-2027", [arsenal, liverpool, chelsea], []);
		const teams = new Map<string, Team>();
		teams.set(arsenal.getId(), arsenal);
		teams.set(liverpool.getId(), liverpool);
		teams.set(chelsea.getId(), chelsea);
		const season = new Season("2026-2027", teams, new Set<Match>());
		expect(season).toBeInstanceOf(Season);
		expect(season.getSeasonName()).toBe("2026-2027");
	});
	test("rejects invalid season data", () => {
		//const result = new Season("2026-2027", [arsenal, arsenal, liverpool], []);
		const nteams = new Map<string, Team>();
		nteams.set("first", arsenal);
		nteams.set("second", chelsea);
		nteams.set("third", arsenal);
		expect(() => new Season("2026-2027", nteams, new Set<Match>())).toThrow("Each team in a season must be unique");
	});
});
describe("League construction", () => {
	test("creates a league with a specific season", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);

		const season = new Season("2026-2027", teams, new Set<Match>());

		const seasons = new Map<string, Season>([[season.getSeasonName(), season]]);

		const league = new League(seasons);

		expect(league).toBeInstanceOf(League);
	});

	test("rejects duplicate seasons", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);

		const seasonOne = new Season("2026-2027", teams, new Set<Match>());
		const seasonTwo = new Season("2026-2027", teams, new Set<Match>());

		// Different keys preserve both seasons for validation.
		// Their actual season names are identical.
		const seasons = new Map<string, Season>([
			["first", seasonOne],
			["second", seasonTwo],
		]);

		expect(() => new League(seasons)).toThrow("Duplicate season found: 2026-2027");
	});
	test("adds a new season to the league", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);

		const season = new Season("2026-2027", teams, new Set<Match>());
		//const seasons = new Map<string, Season>([[season.getSeasonName(), season]]);
		const league = new League(new Map<string, Season>());
		const result = league.addSeason(season);
		expect(result.ok).toBe(true);
		expect(league.getSeasons()).toEqual([season]);
	});
	// test ("adds a new season to the empty  league", () => {
	//     const league = new League(new Map <string, Season> ());
	//     const result = league.addSeason(season);
	//     expect(result.ok).toBe(true);

	//     expect(league.getSeasons()).toEqual([season]);
	// });
});

describe("Team standing", () => {
	test("should display the correct standing from completed matches", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const firstMatch = new Match(arsenal, chelsea, new Date(), "completed", 2, 0);
		const secondMatch = new Match(liverpool, arsenal, new Date(), "completed", 1, 1);
		const matches = new Set<Match>([firstMatch, secondMatch]);
		expect(firstMatch).toBeInstanceOf(Match);
		expect(secondMatch).toBeInstanceOf(Match);

		const season = new Season("2026-2027", teams, matches);
		const standingResult = season.getStanding(arsenal);
		expect(standingResult.played).toBe(2);
		expect(standingResult.wins).toBe(1);
		expect(standingResult.draws).toBe(1);
		expect(standingResult.points).toBe(4);
		expect(standingResult.goalsFor).toBe(3);
		expect(standingResult.goalsAgainst).toBe(1);
		expect(standingResult.goalDifference).toBe(2);

		// arrange:
		// Arsenal 2-0 Chelsea
		// Liverpool 1-1 Arsenal

		// act:
		// get Arsenal standing
		// assert:
		// played =2
		// wins = 1
		// draws = 1
		// points = 4
		// goalsFor = 3
		// goalsAgainst = 1
		// goalDifference = 2
	});
});

describe("upcoming fixtures", () => {
	test("returns the earliest scheduled fixture for a team", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const earlierMatch = new Match(arsenal, chelsea, new Date("2026-10-10"), "scheduled");
		const laterMatch = new Match(arsenal, liverpool, new Date("2026-10-20"), "scheduled");
		const matches = new Set<Match>([laterMatch, earlierMatch]);
		const season = new Season("2026-2027", teams, matches);

		const result = season.getUpcomingFixtures(arsenal);
		expect(result).toEqual({ ok: true, value: [earlierMatch, laterMatch] });
	});

	test("reports an error when a team does not exist", () => {
		const united = new Team("MUN", "Manchester United", "Manchester");

		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const earlierMatch = new Match(arsenal, chelsea, new Date("2026-10-10"), "scheduled");
		const laterMatch = new Match(arsenal, liverpool, new Date("2026-10-20"), "scheduled");
		const matches = new Set<Match>([earlierMatch, laterMatch]);
		const season = new Season("2026-2027", teams, matches);
		const result = season.getUpcomingFixtures(united);
		expect(result).to.deep.equal({ ok: false, error: "Team is not found" });
	});
});
describe("Recent form", () => {
	test("returns only the five most recent completed matches", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const match1 = new Match(arsenal, chelsea, new Date("2026-08-01"), "completed", 2, 0);

		const match2 = new Match(arsenal, liverpool, new Date("2026-08-10"), "completed", 1, 1);

		const match3 = new Match(chelsea, arsenal, new Date("2026-08-20"), "completed", 0, 1);

		const match4 = new Match(arsenal, liverpool, new Date("2026-09-01"), "completed", 3, 1);

		const match5 = new Match(liverpool, arsenal, new Date("2026-09-10"), "completed", 2, 0);

		const match6 = new Match(liverpool, chelsea, new Date("2026-09-20"), "completed", 2, 2);

		const matches = new Set<Match>([match1, match2, match3, match4, match5, match6]);

		const season = new Season("2026-2027", teams, matches);

		const result = season.getRecentForm(arsenal, 4);

		expect(result).toHaveLength(4);
		expect(result).toEqual([match5, match4, match3, match2]);

		// newest match should come first
		//expect(result[0].date).toEqual(new Date("2026-09-10"));

		// oldest match should have been removed
		//expect(result).not.toContain(match1.value);
	});

	test("returns all available matches when fewer than five exist", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const match1 = new Match(arsenal, chelsea, new Date("2026-08-01"), "completed", 2, 0);

		const match2 = new Match(arsenal, liverpool, new Date("2026-08-10"), "completed", 1, 1);

		const match3 = new Match(chelsea, arsenal, new Date("2026-08-20"), "completed", 0, 1);
		const matches = new Set<Match>([match1, match2, match3]);
		const season = new Season("2026-2027", teams, matches);
		const result = season.getRecentForm(arsenal, 5);
		expect(result).toHaveLength(3);
		expect(result).toEqual([match3, match2, match1]);
	});

	test("does not include scheduled matches in recent form", () => {
		const teams = new Map<string, Team>([
			[arsenal.getId(), arsenal],
			[liverpool.getId(), liverpool],
			[chelsea.getId(), chelsea],
		]);
		const completedMatch = new Match(arsenal, chelsea, new Date("2026-09-01"), "completed", 2, 0);

		const scheduledMatch = new Match(arsenal, liverpool, new Date("2026-10-01"), "scheduled");
		const matches = new Set<Match>([completedMatch, scheduledMatch]);

		const seasonResult = new Season("2026-2027", teams, matches);

		const result = seasonResult.getRecentForm(arsenal, 5);

		expect(result).toHaveLength(1);
		expect(result).toEqual([completedMatch]);
	});
});

describe("Removing teams", () => {
	test("removes an enrolled team without matches", () => {
		const teams = new Map<string, Team>([
			["ARS", arsenal],
			["LIV", liverpool],
			["CHE", chelsea],
		]);

		const season = new Season("2026-27", teams, new Set<Match>());

		const result = season.removeTeam("ARS");

		expect(result.ok).toBe(true);
		expect(season.getTeams().map((team) => team.getId())).toEqual(["LIV", "CHE"]);
	});
});
