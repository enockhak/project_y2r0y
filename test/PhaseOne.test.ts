import { beforeEach, describe, expect, test } from "vitest";
import type { Team } from "../src/team";
import { makeTeam } from "../src/team";
import { makeMatch } from "../src/match";
import { makeLeague, getStanding, getUpcomingFixtures, getRecentForm, } from "../src/league";
let arsenal : Team;
let liverpool: Team;
let chelsea: Team;

beforeEach(() => {
    const arsenalResult = makeTeam("ARS", "Arsenal", "London");
    const liverpoolResult = makeTeam("LIV", "Liverpool", "Liverpool");
    const chelseaResult = makeTeam("CHE", "Chelsea", "London");
    if ( arsenalResult.ok && liverpoolResult.ok && chelseaResult.ok) {
        arsenal = arsenalResult.value;
        liverpool = liverpoolResult.value;
        chelsea = chelseaResult.value;
    }
});

describe("Team construction", () => {
   
    test ("should initialize with a valid  Premier League team",
        () => {
            const result = makeTeam("ARS", "Arsenal", "London");
            expect(result.ok).toBe(true);
        });
    test ("rejects invalid team data", () => {
        const result = makeTeam("", "", "");
        expect(result.ok).toBe(false);
    });

});
describe("Match construction", () => {
   
    test ("creates a valid scheduled match",
        () => {
            const result = makeTeam("ARS", "LIV", new Date());
            expect(result.ok).toBe(true);
        });
    test ("rejects invalid match data", () => {
        const result = makeTeamh("Arsenal", "Arsenal", new Date());
        expect(result.ok).toBe(false);
    });

});


describe("league collection", () => {
    //story 1
    test("allows different teams to be added", () => {
        const league: Team[] = makeLeague("Arsenal", "Liverpool", "Chelsea");
        expect(league.teams).toHaveLength(3);
        // add Arsenal, Liverpool, or both
    });

    test ("rejects duplicate team entries", () => {
        const league:Team[] = makeLeague("Arsenal");
        expect(league.teams.ok).toBe(false);
        // try to add the same team twice

        // expect an error result
    });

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
