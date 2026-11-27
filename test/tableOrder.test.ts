import { expect, test } from "vitest";
import { Match } from "../src/match";
import { Season } from "../src/season";
import { tableFor } from "../src/server/overview";
import { Team } from "../src/team";

const arsenal = new Team("A", "Arsenal", "London");
const brighton = new Team("B", "Brighton", "Brighton");
const chelsea = new Team("C", "Chelsea", "London");
const derby = new Team("D", "Derby", "Derby");

function order(matches: Match[]): string[] {
	const teams = new Map([derby, brighton, chelsea, arsenal].map((team) => [team.getId(), team]));
	return tableFor(new Season("Ordering", teams, new Set(matches))).map((row) => row.team.id);
}

test("standings rank points and then rating difference, independently of insertion order", () => {
	const date = new Date("2026-11-01");
	expect(
		order([new Match(arsenal, brighton, date, "completed", 2, 0), new Match(chelsea, derby, date, "completed", 1, 0)]),
	).toEqual(["A", "C", "D", "B"]);
});

test("standings use rating for when points and rating difference are tied", () => {
	const date = new Date("2026-11-01");
	expect(
		order([new Match(arsenal, chelsea, date, "completed", 2, 1), new Match(brighton, derby, date, "completed", 1, 0)]),
	).toEqual(["A", "B", "C", "D"]);
});

test("standings break a complete statistical tie alphabetically", () => {
	expect(order([])).toEqual(["A", "B", "C", "D"]);
});
