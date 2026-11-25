import { beforeEach, describe, expect, test } from "vitest";
import {TacticalGame} from "../src/strategy";
import {SCENARIOS} from "../src/server/scenarios"

function newGame():TacticalGame {
    return new TacticalGame( {
        id:"game-1",
        seasonName:"Demo",
        homeTeamId:"arsenal",
        awayTeamId:"chelsea",
        date: "2026-11-23T12:00:00.000Z",
        choices: [],
    },
SCENARIOS,);
}


function play(choices:string[], game:TacticalGame = newGame()):TacticalGame{
    let current = game;
    for (const choice of choices) {
        current = current.choose(choice);
    }
    return current;

}


const HOME_WIN = [ "compact", "press", "wide", "middle", "overload","wait",];


describe("possible strategy that coach can use", () => {
    test("starts with Coach 1 in round 1 and hides ratings", () => {
        const view = newGame().view();

        expect(view.status).toBe("playing");
        expect(view.turn).toBe(0);
        expect(view.player).toBe(0);
        expect(view.round).toBe(1);
        expect(view.result).toBeUndefined();

        expect(view.scenario?.choices).toEqual([
            {
                id: "compact",
                text: SCENARIOS[0].choices[0].text,
            },
            {
                id: "press",
                text: SCENARIOS[0].choices[1].text,
            },
            {
                id: "all-out",
                text: SCENARIOS[0].choices[2].text,
            },
        ]);
    });


    test("alternates coaches through three rounds", () => {
        let game = newGame();

        const expected = [
            { player: 0, round: 1 },
            { player: 1, round: 1 },
            { player: 0, round: 2 },
            { player: 1, round: 2 },
            { player: 0, round: 3 },
            { player: 1, round: 3 },
        ];

        for (const [index, turn] of expected.entries()) {
            expect(game.view()).toMatchObject(turn);
            game = game.choose(HOME_WIN[index]);
        }

        expect(game.view().status).toBe("completed");
    });



    test("rejects an unknown choice", () => {
        expect(
            () => newGame().choose("not-a-choice"),
        ).toThrow("Choose one of the available options");
    });

    test("rejects a choice from a different round", () => {
        expect(
            () => newGame().choose("wide"),
        ).toThrow("Choose one of the available options");
    });

    test("accepting a choice leaves the original game unchanged", () => {
        const original = newGame();
        const updated = original.choose("compact");

        expect(original.save().choices).toEqual([]);
        expect(original.view().turn).toBe(0);

        expect(updated.save().choices).toEqual(["compact"]);
        expect(updated.view().turn).toBe(1);
    });

    test("a home win awards three points to home", () => {
        const view = play(HOME_WIN).view();

        expect(view.status).toBe("completed");
        expect(view.scenario).toBeUndefined();

        expect(view.result).toMatchObject({
            homeRating: 24,
            awayRating: 8,
            outcome: "home",
            homePoints: 3,
            awayPoints: 0,
        });

        expect(view.result?.decisions).toHaveLength(6);

        expect(view.result?.decisions[0]).toMatchObject({
            player: 0,
            round: 1,
            rating: 8,
            explanation: SCENARIOS[0].choices[0].explanation,
        });
    });

    test("an away win awards three points to away", () => {
        const view = play([
            "press",
            "compact",
            "middle",
            "wide",
            "wait",
            "overload",
        ]).view();

        expect(view.result).toMatchObject({
            homeRating: 8,
            awayRating: 24,
            outcome: "away",
            homePoints: 0,
            awayPoints: 3,
        });
    });

    test("equal ratings award one point to each team", () => {
        const view = play([
            "compact",
            "compact",
            "wide",
            "wide",
            "overload",
            "overload",
        ]).view();

        expect(view.result).toMatchObject({
            homeRating: 24,
            awayRating: 24,
            outcome: "draw",
            homePoints: 1,
            awayPoints: 1,
        });
    });

    test("rejects further choices after completion", () => {
        const completed = play(HOME_WIN);

        expect(
            () => completed.choose("compact"),
        ).toThrow("This match is already completed");
    });

    test("restores an unfinished game and continues correctly", () => {
        const original = play(["compact", "press"]);

        const restored = new TacticalGame(
            original.save(),
            SCENARIOS,
        );

        expect(restored.view()).toEqual(original.view());
        expect(restored.view()).toMatchObject({
            turn: 2,
            player: 0,
            round: 2,
        });

        const completed = play(
            ["wide", "middle", "overload", "wait"],
            restored,
        );

        expect(completed.view().result).toMatchObject({
            homeRating: 24,
            awayRating: 8,
            outcome: "home",
        });
    });

    test ("changing saved data cannot change a game's state", () => {
        const game = play(["compact"]);
        const saved = game.save();

        saved.choices[0] = "press";
        saved.choices.push("all-out");
        expect(game.save().choices).toEqual(["compact"]);
        expect(game.view().turn).toBe(1)

    })

    test("reject saved games containing more than six choices", () => {
        const saved = newGame().save();
        saved.choices = [...HOME_WIN, "compact"];

        expect(() => new TacticalGame(saved, SCENARIOS)).toThrow("Invalid saved game")
    })
})