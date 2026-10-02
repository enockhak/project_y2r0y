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

    describe("Team standing", () => {
        it("should display the correct standing from completed matches", () => {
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
        //story 1
        it("returns the earliest scheduled fixtures for a team",
            () => {
                //give Arsenal two future fixtures

                //ask for Arsenal next fixture

                // expect Arsenal vs Chelsea
            })

        it("reports an error when a team does not exist", () => {
            // search for team XYZ

            // expect error
        });

    });

    describe("Recent form", () => {
        it("returns only the five most recent completed matches", () => {
            // create 6 completed Arsenal matches

            // request recent form with count 5

            // verify exactly 5 are returned
            // verify oldest match was excluded
        });
    });

    it("returns all available matches when fewer than five exist", () => {
        // only give Arsenal 3 matches

        // ask for 5

        // expect 3
    });
