import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { dispatch } from "../src/server/framework/router";
import { seasonData } from "../src/server/persistence";
import { getStanding, routes } from "../src/server/routes";
import { type AppService, startService } from "../src/server/service";

let directory: string;
let savePath: string;
let service: AppService;

const seasonBody = {
	seasonName: "2026-2027",
	teams: [
		{ id: "ARS", name: "Arsenal", city: "London" },
		{ id: "LIV", name: "Liverpool", city: "Liverpool" },
	],
	matches: [],
};

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), "football-rest-"));
	savePath = join(directory, "league.json");
	service = await startService(savePath);
});

afterEach(async () => {
	await rm(directory, { recursive: true, force: true });
});

test("creates a season and restores it after restart", async () => {
	const response = await dispatch(routes, service, "POST", "/seasons", seasonBody);

	expect(response.status).toBe(201);
	expect(response.body).toEqual(seasonBody);

	// A fresh service must recover data from the file.
	const restarted = await startService(savePath);

	expect(restarted.league.getSeasons().map(seasonData)).toEqual([seasonBody]);
});

test("rejects an invalid season without changing the league", async () => {
	const response = await dispatch(routes, service, "POST", "/seasons", { ...seasonBody, teams: [] });

	expect(response.status).toBe(400);
	expect(response.body).toEqual({
		error: "A season must have at least two teams",
	});
	expect(service.league.getSeasons()).toEqual([]);
});

test("rejects a duplicate season without replacing it", async () => {
	const first = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(first.status).toBe(201);

	const duplicate = await dispatch(routes, service, "POST", "/seasons", seasonBody);

	expect(duplicate.status).toBe(409);
	expect(duplicate.body).toEqual({
		error: "A season with that name already exists",
	});
	expect(service.league.getSeasons().map(seasonData)).toEqual([seasonBody]);
});

test("initialize the season by dispatching a POST request", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const chelseaBody = { id: "CHE", name: "Chelsea", city: "London" };

	//  Adding Chelsea.
	const added = await dispatch(routes, service, "POST", "/seasons/2026-2027/teams", chelseaBody);
	expect(added.status).toBe(201);
	expect(added.body).toEqual(chelseaBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-2027");

	expect(restoredSeason).toBeDefined();

	if (restoredSeason === undefined) {
		throw new Error("Expected the saved season to be restored");
	}

	const ids = restoredSeason.getTeams().map((team) => team.getId());
	expect(ids).toEqual(["ARS", "LIV", "CHE"]);
});

test("duplicating a dispatch another team", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const arsenalBody = { id: "ARS", name: "Arsenal", city: "London" };

	//  Adding Arsenal.
	const added = await dispatch(routes, service, "POST", "/seasons/2026-2027/teams", arsenalBody);
	expect(added.status).toBe(409);
	expect(added.body).toEqual({
		error: "A team with that ID already exists in this season",
	});
	//expect(added.body).toEqual(arsenalBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-2027");

	expect(restoredSeason).toBeDefined();

	if (restoredSeason === undefined) {
		throw new Error("Expected the saved season to be restored");
	}

	const ids = restoredSeason.getTeams().map((team) => team.getId());
	expect(ids).toEqual(["ARS", "LIV"]);

	const arsenal = restoredSeason.getTeams().find((team) => team.getId() === "ARS");

	expect(arsenal?.getName()).toBe("Arsenal");
});

test("verifies that matches are saved correctly", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const matchBody = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-10-30T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	};

	//  Adding a match.
	const added = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", matchBody);
	expect(added.status).toBe(201);
	expect(added.body).toEqual(matchBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-2027");

	expect(restoredSeason).toBeDefined();

	if (restoredSeason === undefined) {
		throw new Error("Expected the saved season to be restored");
	}

	const ids = restoredSeason.getTeams().map((team) => team.getId());
	expect(ids).toEqual(["ARS", "LIV"]);
});

test("testing matche with the same teams", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const matchBody = {
		homeTeamId: "ARS",
		awayTeamId: "ARS",
		date: "2026-10-30T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	};

	//  Adding a match.
	const added = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", matchBody);
	expect(added.status).toBe(400);
	expect(added.body).toEqual({ error: "Home team and away team cannot be the same" });

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-2027");

	expect(restoredSeason).toBeDefined();

	if (restoredSeason === undefined) {
		throw new Error("Expected the saved season to be restored");
	}

	const ids = restoredSeason.getTeams().map((team) => team.getId());
	expect(ids).toEqual(["ARS", "LIV"]);
});
test("verifies get handler for  ars-liv standing", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);
	const matchBody = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-10-30T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	};
	//  Adding a match.
	const recorded = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", matchBody);
	expect(recorded.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/standing", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual({
		team: { id: "ARS", name: "Arsenal", city: "London" },
		played: 1,
		wins: 1,
		draws: 0,
		losses: 0,
		goalsFor: 2,
		goalsAgainst: 1,
		goalDifference: 1,
		points: 3,
	});
});

test("verifies get handler for  fixture for Arsenal", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);
	const matchBody = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-10-30T18:00:00.000Z",
		status: "scheduled",
	};
	//  Adding a match.
	const recorded = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", matchBody);
	expect(recorded.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/fixtures", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual([matchBody]);
});
test("verifies get handler for form for Arsenal", async () => {
	// Creating the season.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const matchesBody = {
		awayScore: 1,
		awayTeamId: "LIV",
		date: "2026-10-30T18:00:00.000Z",
		homeScore: 2,
		homeTeamId: "ARS",
		status: "completed",
	};
	const formBody = {
		awayScore: 1,
		awayTeamId: "LIV",
		date: "2026-10-30T18:00:00.000Z",
		homeScore: 2,
		homeTeamId: "ARS",
		status: "completed",
	};
	//  Adding a match.
	const recorded = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", matchesBody);
	expect(recorded.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/form", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual([formBody]);
});

test("returns all completed matches newest first", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const olderMatch = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-09-01T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	};

	const newerMatch = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-10-01T18:00:00.000Z",
		status: "completed",
		homeScore: 1,
		awayScore: 1,
	};

	const first = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", olderMatch);
	expect(first.status).toBe(201);

	const second = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", newerMatch);
	expect(second.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/form", undefined);

	expect(response.status).toBe(200);
	expect(response.body).toEqual([newerMatch, olderMatch]);
});

test("returns only the newest match when count is one", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const olderMatch = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-09-01T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	};

	const newerMatch = {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-10-01T18:00:00.000Z",
		status: "completed",
		homeScore: 1,
		awayScore: 1,
	};

	const first = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", olderMatch);
	expect(first.status).toBe(201);

	const second = await dispatch(routes, service, "POST", "/seasons/2026-2027/matches", newerMatch);
	expect(second.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/form?count=1", undefined);

	expect(response.status).toBe(200);
	expect(response.body).toEqual([newerMatch]);
});

test("rejects a count that is not a number", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-2027/teams/ARS/form?count=abc", undefined);

	expect(response.status).toBe(400);
	expect(response.body).toEqual({
		error: "count must be a positive integer",
	});
});
