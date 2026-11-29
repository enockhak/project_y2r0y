import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { z } from "zod";
import { dispatch } from "../src/server/framework/router";
import { matchData, seasonData } from "../src/server/persistence";
import { getStanding, routes } from "../src/server/routes";
import { type AppService, startService } from "../src/server/service";
import { parseSeason } from "../src/server/validate";

const SEASON_URL = "/seasons/2026-27";

let directory: string;
let savePath: string;
let service: AppService;

const seasonBody = {
	seasonName: "2026-27",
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
	const added = await dispatch(routes, service, "POST", "/seasons/2026-27/teams", { teamId: "CHE" });
	expect(added.status).toBe(201);
	expect(added.body).toEqual(chelseaBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-27");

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

	//  Adding Arsenal.
	const added = await dispatch(routes, service, "POST", "/seasons/2026-27/teams", { teamId: "ARS" });
	expect(added.status).toBe(409);
	expect(added.body).toEqual({
		error: "A team with that ID already exists in this season",
	});
	//expect(added.body).toEqual(arsenalBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-27");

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
	const added = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", matchBody);
	expect(added.status).toBe(201);
	expect(added.body).toEqual(matchBody);

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-27");

	expect(restoredSeason).toBeDefined();

	if (restoredSeason === undefined) {
		throw new Error("Expected the saved season to be restored");
	}

	const mbody = restoredSeason.getMatches().map(matchData);
	expect(mbody).toEqual([matchBody]);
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
	const added = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", matchBody);
	expect(added.status).toBe(400);
	expect(added.body).toEqual({ error: "Home team and away team cannot be the same" });

	const restarted = await startService(savePath);
	const restoredSeason = restarted.league.getSeason("2026-27");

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
	const recorded = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", matchBody);
	expect(recorded.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-27/teams/ARS/standing", undefined);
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
	const recorded = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", matchBody);
	expect(recorded.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-27/teams/ARS/fixtures", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual([matchBody]);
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

	const first = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", olderMatch);
	expect(first.status).toBe(201);

	const second = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", newerMatch);
	expect(second.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-27/teams/ARS/form", undefined);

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

	const first = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", olderMatch);
	expect(first.status).toBe(201);

	const second = await dispatch(routes, service, "POST", "/seasons/2026-27/matches", newerMatch);
	expect(second.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-27/teams/ARS/form?count=1", undefined);

	expect(response.status).toBe(200);
	expect(response.body).toEqual([newerMatch]);
});

test("rejects a count that is not a number", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const response = await dispatch(routes, service, "GET", "/seasons/2026-27/teams/ARS/form?count=abc", undefined);

	expect(response.status).toBe(400);
	expect(response.body).toEqual({
		error: "count must be a positive integer",
	});
});

async function createOverviewSeason(): Promise<void> {
	const response = await dispatch(routes, service, "POST", "/seasons", {
		...seasonBody,
		matches: [
			{
				homeTeamId: "ARS",
				awayTeamId: "LIV",
				date: "2026-11-01T12:00:00.000Z",
				status: "completed",
				homeScore: 24,
				awayScore: 8,
			},
			{
				homeTeamId: "LIV",
				awayTeamId: "ARS",
				date: "2026-11-02T12:00:00.000Z",
				status: "completed",
				homeScore: 16,
				awayScore: 16,
			},
			{
				homeTeamId: "LIV",
				awayTeamId: "ARS",
				date: "2026-12-10T12:00:00.000Z",
				status: "scheduled",
			},
			{
				homeTeamId: "ARS",
				awayTeamId: "LIV",
				date: "2026-12-05T12:00:00.000Z",
				status: "scheduled",
			},
		],
	});

	expect(response.status).toBe(201);
}

test("table returns teams ranked by points", async () => {
	await createOverviewSeason();

	const response = await dispatch(routes, service, "GET", `${SEASON_URL}/table`, undefined);

	expect(response.status).toBe(200);
	expect(response.body).toMatchObject([
		{
			team: { id: "ARS" },
			points: 4,
			ratingFor: 40,
			ratingAgainst: 24,
			ratingDifference: 16,
		},
		{
			team: { id: "LIV" },
			points: 1,
		},
	]);
});

test("table rejects a missing season", async () => {
	const response = await dispatch(routes, service, "GET", "/seasons/missing/table", undefined);

	expect(response.status).toBe(404);
});
test("game requests validate turns, survive restart, and update standings", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const started = await dispatch(routes, service, "POST", "/games", {
		seasonName: seasonBody.seasonName,
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-12-05T12:00:00.000Z",
	});
	expect(started.status).toBe(201);

	const { id } = z
		.object({
			id: z.string(),
		})
		.parse(started.body);

	const gameUrl = `/games/${id}`;
	const choiceUrl = `${gameUrl}/choices`;

	const invalid = await dispatch(routes, service, "POST", choiceUrl, { choiceId: "not-a-choice", turn: 0 });
	expect(invalid.status).toBe(400);

	const accepted = await dispatch(routes, service, "POST", choiceUrl, { choiceId: "compact", turn: 0 });
	expect(accepted.status).toBe(200);

	const repeated = await dispatch(routes, service, "POST", choiceUrl, { choiceId: "compact", turn: 0 });
	expect(repeated.status).toBe(409);

	const restored = await startService(savePath);

	const resumed = await dispatch(routes, restored, "GET", gameUrl, undefined);
	expect(resumed.status).toBe(200);
	expect(resumed.body).toMatchObject({
		status: "playing",
		turn: 1,
	});

	// Define how to submit and check one remaining choice.
	async function submitChoice(choiceId: string, turn: number): Promise<void> {
		const response = await dispatch(routes, restored, "POST", choiceUrl, { choiceId, turn });

		expect(response.status).toBe(200);
	}

	// Execute the remaining turns, one at a time.
	await submitChoice("press", 1);
	await submitChoice("wide", 2);
	await submitChoice("middle", 3);
	await submitChoice("overload", 4);
	await submitChoice("wait", 5);

	const restarted = await startService(savePath);

	const completed = await dispatch(routes, restarted, "GET", gameUrl, undefined);
	expect(completed.status).toBe(200);
	expect(completed.body).toMatchObject({
		status: "completed",
		result: {
			homeRating: 24,
			awayRating: 8,
			outcome: "home",
			homePoints: 3,
			awayPoints: 0,
		},
	});

	const table = await dispatch(routes, restarted, "GET", `${SEASON_URL}/table`, undefined);
	expect(table.status).toBe(200);
	expect(table.body).toMatchObject([
		{ team: { id: "ARS" }, played: 1, points: 3 },
		{ team: { id: "LIV" }, played: 1, points: 0 },
	]);
});

test("rejects a season name outside the two available choices", async () => {
	const response = await dispatch(routes, service, "POST", "/seasons", {
		...seasonBody,
		seasonName: "mono",
	});

	expect(response.status).toBe(400);
	expect(response.body).toEqual({
		error: "Choose 2025-26 or 2026-27.",
	});
	expect(service.league.getSeasons()).toEqual([]);
});

test("listing hides earlier season names without removing their stored records", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);
	const legacy = parseSeason({ ...seasonBody, seasonName: "Earlier season" });
	if (!legacy.ok) {
		throw new Error(legacy.error);
	}
	expect(service.league.addSeason(legacy.value).ok).toBe(true);
	const response = await dispatch(routes, service, "GET", "/seasons", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual([seasonBody]);
	expect(service.league.getSeason("Earlier season")).toBeDefined();
});

test("the server supplies a controlled team catalogue without changing any seasons", async () => {
	const response = await dispatch(routes, service, "GET", "/teams", undefined);
	expect(response.status).toBe(200);
	expect(response.body).toEqual(
		expect.arrayContaining([
			{ id: "ARS", name: "Arsenal", city: "London" },
			{ id: "MUN", name: "Manchester United", city: "Manchester" },
		]),
	);
	expect(service.league.getSeasons()).toHaveLength(0);
});

test("adding a team uses only its catalogue ID and saves canonical details", async () => {
	await dispatch(routes, service, "POST", "/seasons", seasonBody);
	const added = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "MUN" });
	expect(added.status).toBe(201);
	expect(added.body).toEqual({ id: "MUN", name: "Manchester United", city: "Manchester" });
	const restored = await startService(savePath);
	expect(
		restored.league
			.getSeason(seasonBody.seasonName)
			?.getTeams()
			.map((team) => team.getName()),
	).toContain("Manchester United");
	const duplicate = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "MUN" });
	expect(duplicate.status).toBe(409);
	expect(service.league.getSeason(seasonBody.seasonName)?.getTeams()).toHaveLength(3);
});

test("unknown IDs and supplied custom details cannot add a team", async () => {
	await dispatch(routes, service, "POST", "/seasons", seasonBody);
	const unknown = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "UNWANTED" });
	expect(unknown.status).toBe(400);
	expect(unknown.body).toEqual({ error: "Choose a team ID from the server catalogue." });
	const forged = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, {
		teamId: "MUN",
		name: "Random name",
		city: "Random city",
	});
	expect(forged.status).toBe(400);
	expect(service.league.getSeason(seasonBody.seasonName)?.getTeams()).toHaveLength(2);
});

test("season creation cannot bypass the catalogue using custom or altered team details", async () => {
	const unknown = await dispatch(routes, service, "POST", "/seasons", {
		...seasonBody,
		teams: [seasonBody.teams[0], { id: "UNWANTED", name: "Random name", city: "Random city" }],
	});
	expect(unknown.status).toBe(400);
	const altered = await dispatch(routes, service, "POST", "/seasons", {
		...seasonBody,
		teams: [seasonBody.teams[0], { id: "MUN", name: "Random name", city: "Random city" }],
	});
	expect(altered.status).toBe(400);
	expect(service.league.getSeasons()).toHaveLength(0);
});

test("removes a team and saves the removal", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const added = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "CHE" });
	expect(added.status).toBe(201);

	const removed = await dispatch(routes, service, "DELETE", `${SEASON_URL}/teams/CHE`, undefined);

	expect(removed.status).toBe(200);
	expect(removed.body).toEqual(seasonBody);

	const restarted = await startService(savePath);

	expect(restarted.league.getSeasons().map(seasonData)).toEqual([seasonBody]);
});
test("rejects removal when only two teams remain", async () => {
	// Prepare: create a season with Arsenal and Liverpool.
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const removed2 = await dispatch(routes, service, "DELETE", `${SEASON_URL}/teams/ARS`, undefined);

	expect(removed2.status).toBe(409);
	expect(removed2.body).toEqual({
		error: "A season must have at least two teams",
	});

	expect(service.league.getSeasons().map(seasonData)).toEqual([seasonBody]);

	const restarted = await startService(savePath);

	expect(restarted.league.getSeasons().map(seasonData)).toEqual([seasonBody]);
});

test("rejects removal of a team with a fixture", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);

	const added = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "CHE" });
	expect(added.status).toBe(201);

	const fixture = await dispatch(routes, service, "POST", `${SEASON_URL}/matches`, {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-12-01T18:00:00.000Z",
		status: "scheduled",
	});
	expect(fixture.status).toBe(201);

	const beforeRemoval = service.league.getSeasons().map(seasonData);

	const removed = await dispatch(routes, service, "DELETE", `${SEASON_URL}/teams/ARS`, undefined);

	expect(removed.status).toBe(409);
	expect(removed.body).toEqual({
		error: "Cannot remove a team with existing fixtures or results.",
	});

	expect(service.league.getSeasons().map(seasonData)).toEqual(beforeRemoval);

	const restarted = await startService(savePath);

	expect(restarted.league.getSeasons().map(seasonData)).toEqual(beforeRemoval);
});

test("rejects removal of an away team with a completed result without changing its save", async () => {
	const created = await dispatch(routes, service, "POST", "/seasons", seasonBody);
	expect(created.status).toBe(201);
	const added = await dispatch(routes, service, "POST", `${SEASON_URL}/teams`, { teamId: "CHE" });
	expect(added.status).toBe(201);
	const recorded = await dispatch(routes, service, "POST", `${SEASON_URL}/matches`, {
		homeTeamId: "ARS",
		awayTeamId: "LIV",
		date: "2026-12-01T18:00:00.000Z",
		status: "completed",
		homeScore: 2,
		awayScore: 1,
	});
	expect(recorded.status).toBe(201);
	const beforeRemoval = service.league.getSeasons().map(seasonData);
	const removed = await dispatch(routes, service, "DELETE", `${SEASON_URL}/teams/LIV`, undefined);
	expect(removed.status).toBe(409);
	expect(removed.body).toEqual({ error: "Cannot remove a team with existing fixtures or results." });
	expect(service.league.getSeasons().map(seasonData)).toEqual(beforeRemoval);
	const restarted = await startService(savePath);
	expect(restarted.league.getSeasons().map(seasonData)).toEqual(beforeRemoval);
});
