import { beforeEach, describe, expect, test } from "vitest";
import { makeLeague } from "../src/league";
import { Match } from "../src/match";
import { getRecentForm, getStanding, getUpcomingFixtures, makeSeason } from "../src/season";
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
        const result = new Match(arsenal, liverpool, new Date(), "scheduled")
		expect(result).toBeInstanceOf(Match);
	});
	test("rejects invalid match data", () => {
		expect(() => new Match(arsenal, arsenal, new Date(), "completed", 0, 0)).toThrow("Home team and away team cannot be the same");
	});
});

describe("Season construction", () => {
	test("creates a season with different teams", () => {
		const result = makeSeason("2026-2027", [arsenal, liverpool, chelsea], []);
		expect(result.ok).toBe(true);
	});
	test("rejects invalid season data", () => {
		const result = makeSeason("2026-2027", [arsenal, arsenal, liverpool], []);
		expect(result.ok).toBe(false);
	});
});

describe("League construction", () => {
	//story 1
	test("creates a league with a specific season", () => {
		const seasonResult = makeSeason("2026-2027", [arsenal, liverpool, chelsea], []);

		if (seasonResult.ok) {
			const leagueResult = makeLeague([seasonResult.value]);

			expect(leagueResult.ok).toBe(true);
		}
	});
	test("rejects duplicate seasons", () => {
		const seasonResultOne = makeSeason("2026-2027", [arsenal, liverpool, chelsea], []);

		const seasonResultTwo = makeSeason("2026-2027", [arsenal, liverpool, chelsea], []);

		if (seasonResultOne.ok && seasonResultTwo.ok) {
			const leagueResult = makeLeague([seasonResultOne.value, seasonResultTwo.value]);

			expect(leagueResult.ok).toBe(false);
		}
	});
});

describe("Team standing", () => {
	test("should display the correct standing from completed matches", () => {
		const firstMatch = new Match(arsenal, chelsea, new Date(), "completed", 2, 0);
		const secondMatch = new Match(liverpool, arsenal, new Date(), "completed", 1, 1);
		expect(firstMatch.ok).toBe(true);
		expect(secondMatch.ok).toBe(true);
		if (firstMatch.ok && secondMatch.ok) {
			const seasonResult = makeSeason(
				"2026-2027",
				[arsenal, liverpool, chelsea],
				[firstMatch.value, secondMatch.value],
			);
			if (seasonResult.ok) {
				const standingResult = getStanding(seasonResult.value, arsenal);
				expect(standingResult.played).toBe(2);
				expect(standingResult.wins).toBe(1);
				expect(standingResult.draws).toBe(1);
				expect(standingResult.points).toBe(4);
				expect(standingResult.goalsFor).toBe(3);
				expect(standingResult.goalsAgainst).toBe(1);
				expect(standingResult.goalDifference).toBe(2);
			}
		}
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
		const earlierMatch = new Match(arsenal, chelsea, new Date("2026-10-10"), "scheduled");

		const laterMatch = new Match(arsenal, liverpool, new Date("2026-10-20"), "scheduled");

		if (earlierMatch.ok && laterMatch.ok) {
			const seasonResult = makeSeason(
				"2026-2027",
				[arsenal, liverpool, chelsea],
				[laterMatch.value, earlierMatch.value],
			);

			if (seasonResult.ok) {
				const result = getUpcomingFixtures(seasonResult.value, arsenal);
				if (result.ok) {
					expect(result.value[0].awayTeam.id).toBe("CHE");
				}
			}
		}
	});

	test("reports an error when a team does not exist", () => {
		const unitedResult = new Team("MUN", "Manchester United", "Manchester");

		if (unitedResult.ok) {
			const united = unitedResult.value;

			const seasonResult = makeSeason("2026-2027", [arsenal, chelsea, liverpool], []);

			if (seasonResult.ok) {
				const result = getUpcomingFixtures(seasonResult.value, united);

				expect(result.ok).toBe(false);
			}
		}
	});
});
describe("Recent form", () => {
	test("returns only the five most recent completed matches", () => {
		const match1 = new Match(arsenal, chelsea, new Date("2026-08-01"), "completed", 2, 0);

		const match2 = new Match(arsenal, liverpool, new Date("2026-08-10"), "completed", 1, 1);

		const match3 = new Match(chelsea, arsenal, new Date("2026-08-20"), "completed", 0, 1);

		const match4 = new Match(arsenal, liverpool, new Date("2026-09-01"), "completed", 3, 1);

		const match5 = new Match(liverpool, arsenal, new Date("2026-09-10"), "completed", 2, 0);

		const match6 = new Match(liverpool, chelsea, new Date("2026-09-20"), "completed", 2, 2);

		if (match1.ok && match2.ok && match3.ok && match4.ok && match5.ok && match6.ok) {
			const seasonResult = makeSeason(
				"2026-2027",
				[arsenal, liverpool, chelsea],
				[match1.value, match2.value, match3.value, match4.value, match5.value, match6.value],
			);

			if (seasonResult.ok) {
				const result = getRecentForm(seasonResult.value, arsenal, 4);

				expect(result).toHaveLength(4);

				// newest match should come first
				expect(result[0].date).toEqual(new Date("2026-09-10"));

				// oldest match should have been removed
				expect(result).not.toContain(match1.value);
			}
		}
	});

	test("returns all available matches when fewer than five exist", () => {
		const match1 = new Match(arsenal, chelsea, new Date("2026-08-01"), "completed", 2, 0);

		const match2 = new Match(arsenal, liverpool, new Date("2026-08-10"), "completed", 1, 1);

		const match3 = new Match(chelsea, arsenal, new Date("2026-08-20"), "completed", 0, 1);

		if (match1.ok && match2.ok && match3.ok) {
			const seasonResult = makeSeason(
				"2026-2027",
				[arsenal, liverpool, chelsea],
				[match1.value, match2.value, match3.value],
			);

			if (seasonResult.ok) {
				const result = getRecentForm(seasonResult.value, arsenal, 5);

				expect(result).toHaveLength(3);
			}
		}
	});

	test("does not include scheduled matches in recent form", () => {
		const completedMatch = new Match(arsenal, chelsea, new Date("2026-09-01"), "completed", 2, 0);

		const scheduledMatch = new Match(arsenal, liverpool, new Date("2026-10-01"), "scheduled");

		if (completedMatch.ok && scheduledMatch.ok) {
			const seasonResult = makeSeason(
				"2026-2027",
				[arsenal, liverpool, chelsea],
				[completedMatch.value, scheduledMatch.value],
			);

			if (seasonResult.ok) {
				const result = getRecentForm(seasonResult.value, arsenal, 5);

				expect(result).toHaveLength(1);
				expect(result[0]).toBe(completedMatch.value);
			}
		}
	});
});
