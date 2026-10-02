import { beforeEach, describe, expect, test } from "vitest";
import type { Team } from "../src/team";
import { makeTeam } from "../src/team";
import { makeMatch } from "../src/match";
import { makeSeason } from "../src/season";
import { makeLeague, getStanding, getUpcomingFixtures, getRecentForm, } from "../src/league";
let arsenal: Team;
let liverpool: Team;
let chelsea: Team;

beforeEach(() => {
    const arsenalResult = makeTeam("ARS", "Arsenal", "London");
    const liverpoolResult = makeTeam("LIV", "Liverpool", "Liverpool");
    const chelseaResult = makeTeam("CHE", "Chelsea", "London");
    if (arsenalResult.ok && liverpoolResult.ok && chelseaResult.ok) {
        arsenal = arsenalResult.value;
        liverpool = liverpoolResult.value;
        chelsea = chelseaResult.value;
    }
});

describe("Team construction", () => {

    test("should initialize with a valid  Premier League team",
        () => {
            const result = makeTeam("ARS", "Arsenal", "London");
            expect(result.ok).toBe(true);
        });
    test("rejects invalid team data", () => {
        const result = makeTeam("", "", "");
        expect(result.ok).toBe(false);
    });

});
describe("Match construction", () => {

    test("creates a valid scheduled match",
        () => {
            const result = makeMatch(arsenal, liverpool, new Date());
            expect(result.ok).toBe(true);
        });
    test("rejects invalid match data", () => {
        const result = makeMatch(arsenal, arsenal, new Date());
        expect(result.ok).toBe(false);
    });

});

describe("Season construction", () => {

    test("creates a season with different teams",
        () => {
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
        const seasonResult = makeSeason(
            "2026-2027",
            [arsenal, liverpool, chelsea],
            []
        );

        if (seasonResult.ok) {
            const leagueResult = makeLeague([seasonResult.value]);

            expect(leagueResult.ok).toBe(true);
        }
    });
    test("rejects duplicate seasons", () => {
        const seasonResultOne = makeSeason(
            "2026-2027",
            [arsenal, liverpool, chelsea],
            []
        );

        const seasonResultTwo = makeSeason(
            "2026-2027",
            [arsenal, liverpool, chelsea],
            []
        );

        if (seasonResultOne.ok && seasonResultTwo.ok) {
            const leagueResult = makeLeague([
                seasonResultOne.value,
                seasonResultTwo.value
            ]);

            expect(leagueResult.ok).toBe(false);
        }
    });
});

describe("Team standing", () => {
    test("should display the correct standing from completed matches", () => {
        const firstMatch = makeMatch(arsenal, chelsea, new Date(), "completed", 2, 0);
        const secondMatch = makeMatch(liverpool, arsenal, new Date(), "completed", 1, 1);
        expect(firstMatch.ok).toBe(true);
        expect(secondMatch.ok).toBe(true);
        if (firstMatch.ok && secondMatch.ok) {
            const seasonResult = makeSeason(
                "2026-2027",
                [arsenal, liverpool, chelsea],
                [firstMatch.value, secondMatch.value]
            );
            if (seasonResult.ok) {
                const standingResult = getStanding(
                    seasonResult.value,
                    arsenal
                );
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
        const earlierMatch = makeMatch(
            arsenal,
            chelsea,
            new Date("2026-10-10"),
            "scheduled"
        );

        const laterMatch = makeMatch(
            arsenal,
            liverpool,
            new Date("2026-10-20"),
            "scheduled"
        );

        if (earlierMatch.ok && laterMatch.ok) {
            const seasonResult = makeSeason(
                "2026-2027",
                [arsenal, liverpool, chelsea],
                [laterMatch.value, earlierMatch.value]
            );

            if (seasonResult.ok) {
                const result = getUpcomingFixtures(
                    seasonResult.value,
                    arsenal
                );

                expect(result.value.awayTeam).toBe("CHE");
            }
        }
    });

    test("reports an error when a team does not exist", () => {
    const unitedResult = makeTeam(
        "MUN",
        "Manchester United",
        "Manchester"
    );

    if (unitedResult.ok) {
        const united = unitedResult.value;

        const seasonResult = makeSeason(
            "2026-2027",
            [arsenal, chelsea, liverpool],
            []
        );

        if (seasonResult.ok) {
            const result = getUpcomingFixtures(
                seasonResult.value,
                united
            );

            expect(result.ok).toBe(false);
        }
    }
});

});
describe("Recent form", () => {
    test("returns only the five most recent completed matches", () => {
        const match1 = makeMatch(
            arsenal,
            chelsea,
            new Date("2026-08-01"),
            "completed",
            2,
            0
        );

        const match2 = makeMatch(
            arsenal,
            liverpool,
            new Date("2026-08-10"),
            "completed",
            1,
            1
        );

        const match3 = makeMatch(
            chelsea,
            arsenal,
            new Date("2026-08-20"),
            "completed",
            0,
            1
        );

        const match4 = makeMatch(
            arsenal,
            liverpool,
            new Date("2026-09-01"),
            "completed",
            3,
            1
        );

        const match5 = makeMatch(
            liverpool,
            arsenal,
            new Date("2026-09-10"),
            "completed",
            2,
            0
        );

        const match6 = makeMatch(
            arsenal,
            chelsea,
            new Date("2026-09-20"),
            "completed",
            2,
            2
        );

        if (
            match1.ok &&
            match2.ok &&
            match3.ok &&
            match4.ok &&
            match5.ok &&
            match6.ok
        ) {
            const seasonResult = makeSeason(
                "2026-2027",
                [arsenal, liverpool, chelsea],
                [
                    match1.value,
                    match2.value,
                    match3.value,
                    match4.value,
                    match5.value,
                    match6.value
                ]
            );

            if (seasonResult.ok) {
                const result = getRecentForm(
                    seasonResult.value,
                    arsenal,
                    5
                );

                expect(result).toHaveLength(5);

                // newest match should come first
                expect(result[0].date).toEqual(
                    new Date("2026-09-20")
                );

                // oldest match should have been removed
                expect(result).not.toContain(match1.value);
            }
        }
    });

    test("returns all available matches when fewer than five exist", () => {
        const match1 = makeMatch(
            arsenal,
            chelsea,
            new Date("2026-08-01"),
            "completed",
            2,
            0
        );

        const match2 = makeMatch(
            arsenal,
            liverpool,
            new Date("2026-08-10"),
            "completed",
            1,
            1
        );

        const match3 = makeMatch(
            chelsea,
            arsenal,
            new Date("2026-08-20"),
            "completed",
            0,
            1
        );

        if (match1.ok && match2.ok && match3.ok) {
            const seasonResult = makeSeason(
                "2026-2027",
                [arsenal, liverpool, chelsea],
                [match1.value, match2.value, match3.value]
            );

            if (seasonResult.ok) {
                const result = getRecentForm(
                    seasonResult.value,
                    arsenal,
                    5
                );

                expect(result).toHaveLength(3);
            }
        }
    });

    test("does not include scheduled matches in recent form", () => {
        const completedMatch = makeMatch(
            arsenal,
            chelsea,
            new Date("2026-09-01"),
            "completed",
            2,
            0
        );

        const scheduledMatch = makeMatch(
            arsenal,
            liverpool,
            new Date("2026-10-01"),
            "scheduled"
        );

        if (completedMatch.ok && scheduledMatch.ok) {
            const seasonResult = makeSeason(
                "2026-2027",
                [arsenal, liverpool, chelsea],
                [completedMatch.value, scheduledMatch.value]
            );

            if (seasonResult.ok) {
                const result = getRecentForm(
                    seasonResult.value,
                    arsenal,
                    5
                );

                expect(result).toHaveLength(1);
                expect(result[0]).toBe(completedMatch.value);
            }
        }
    });
});
