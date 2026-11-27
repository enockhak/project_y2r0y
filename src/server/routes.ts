import { randomUUID } from "node:crypto";
import { z } from "zod";
import { SEASON_NAMES } from "../client/starterSeason";
import type { League } from "../league";
import type { Season } from "../season";
import { TacticalGame } from "../strategy";
import type { Team } from "../team";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import { dashboardFor, leagueData, seasonView, tableFor } from "./overview";
import { matchData, seasonData, teamData } from "./persistence";
import { SCENARIOS } from "./scenarios";
import { type AppService, type Draft, gamesOf, mutate, RequestError, requireValue, TEAM_CATALOG } from "./service";
import { parseLeague, parseMatch, parseSeason, parseTeam } from "./validate";

export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/teams", handler: getTeams },
	{ method: "GET", pattern: "/seasons", handler: getSeasons },
	{ method: "POST", pattern: "/seasons", handler: postSeason },
	{ method: "POST", pattern: "/seasons/:seasonName/teams", handler: Postteam },
	{ method: "POST", pattern: "/seasons/:seasonName/matches", handler: postMatch },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/standing", handler: getStanding },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/fixtures", handler: getFixtures },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/form", handler: getForm },
	{ method: "GET", pattern: "/seasons/:seasonName/table", handler: getTable },
	{ method: "GET", pattern: "/seasons/:seasonName/dashboard", handler: getDashboard },
	{ method: "POST", pattern: "/games", handler: postGame },
	{ method: "GET", pattern: "/games/:gameId", handler: getGame },
	{ method: "POST", pattern: "/games/:gameId/choices", handler: postChoice },
];

const addTeamSchema = z.object({ teamId: z.string().min(1) }).strict();

const startGameSchema = z.object({
	seasonName: z.string().min(1),
	homeTeamId: z.string().min(1),
	awayTeamId: z.string().min(1),
	date: z.string().optional(),
});

const choiceSchema = z.object({
	choiceId: z.string().min(1),
	turn: z.number().int().min(0).max(5),
});

function parseBody<T>(schema: z.ZodType<T>, input: unknown): T {
	const parsed = schema.safeParse(input);

	if (!parsed.success) {
		throw new RequestError(400, "Invalid request body");
	}
	return parsed.data;
}

function seasonFor(league: League, seasonName: string): Season {
	const season = league.getSeason(seasonName);

	if (season === undefined) {
		throw new RequestError(404, "Season not found");
	}
	return season;
}

function catalogTeam(teamId: string): Team {
	const record = TEAM_CATALOG.find((entry) => entry.id === teamId);
	if (record === undefined) {
		throw new RequestError(400, "Choose a team ID from the server catalogue.");
	}
	return requireValue(parseTeam(record));
}

function teamFor(season: Season, teamId: string): Team {
	const team = season.getTeams().find((entry) => entry.getId() === teamId);
	if (team === undefined) {
		throw new RequestError(404, "Team not found");
	}
	return team;
}

function errorResponse(error: unknown): HttpResponse {
	if (error instanceof RequestError) {
		return fail(error.status, error.message);
	}
	return fail(500, "An unexpected server error occurred");
}

// Reading data does not require saving anything.
function read(action: () => unknown): HttpResponse {
	try {
		return respond(200, action());
	} catch (error) {
		return errorResponse(error);
	}
}

async function change(service: AppService, status: number, action: (draft: Draft) => unknown): Promise<HttpResponse> {
	try {
		const result = await mutate(service, action);
		return respond(status, result);
	} catch (error) {
		return errorResponse(error);
	}
}

// After the sixth choice, copy the calculated ratings
// into the existing league model's score fields.
function completeFixture(draft: Draft, game: TacticalGame): void {
	const saved = game.save();
	const result = game.view().result;

	if (result === undefined) {
		throw new RequestError(409, "The game is not completed");
	}

	const data = leagueData(draft.league);

	const season = data.seasons.find((entry) => entry.seasonName === saved.seasonName);

	const match = season?.matches.find(
		(entry) =>
			entry.homeTeamId === saved.homeTeamId && entry.awayTeamId === saved.awayTeamId && entry.date === saved.date,
	);

	if (match === undefined || match.status !== "scheduled") {
		throw new RequestError(409, "The game does not have an available scheduled fixture");
	}

	match.status = "completed";
	match.homeScore = result.homeRating;
	match.awayScore = result.awayRating;

	// Reconstruct the league with the updated fixture.
	draft.league = requireValue(parseLeague(data), 500);
}

export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}

export function getTeams(_request: HttpRequest, _service: AppService): HttpResponse {
	return respond(
		200,
		TEAM_CATALOG.map((team) => ({ ...team })),
	);
}

export function getSeasons(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		if (Object.keys(request.query).length > 0) {
			throw new RequestError(400, "No query parameters are supported");
		}

		const games = gamesOf(service);

		return service.league
			.getSeasons()
			.filter((season) => SEASON_NAMES.includes(season.getSeasonName()))
			.map((season) => seasonView(season, games));
	});
}

export function postSeason(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	return change(service, 201, (draft) => {
		const season = requireValue(parseSeason(request.body));

		if (!SEASON_NAMES.includes(season.getSeasonName())) {
			throw new RequestError(400, "Choose 2025-26 or 2026-27.");
		}

		for (const team of season.getTeams()) {
			const canonical = catalogTeam(team.getId());
			if (team.getName() !== canonical.getName() || team.getCity() !== canonical.getCity()) {
				throw new RequestError(400, "Use the team details from the server catalogue.");
			}
		}
		requireValue(draft.league.addSeason(season), 409);

		return seasonData(season);
	});
}

// Retain the existing exported name for compatibility.
export function Postteam(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	return change(service, 201, (draft) => {
		const input = parseBody(addTeamSchema, request.body);
		const team = catalogTeam(input.teamId);
		const season = seasonFor(draft.league, request.params.seasonName);

		requireValue(season.addTeam(team), 409);

		return teamData(team);
	});
}

export function postMatch(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	return change(service, 201, (draft) => {
		const season = seasonFor(draft.league, request.params.seasonName);

		const teams = new Map(season.getTeams().map((team) => [team.getId(), team]));

		const match = requireValue(parseMatch(request.body, teams));

		const duplicate = season
			.getMatches()
			.some(
				(entry) =>
					entry.getHomeTeam().getId() === match.getHomeTeam().getId() &&
					entry.getAwayTeam().getId() === match.getAwayTeam().getId() &&
					entry.getDate().toISOString() === match.getDate().toISOString(),
			);

		if (duplicate) {
			throw new RequestError(409, "This fixture already exists");
		}

		requireValue(season.addMatch(match));

		return matchData(match);
	});
}

export function getStanding(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		const season = seasonFor(service.league, request.params.seasonName);

		const team = teamFor(season, request.params.teamId);
		const standing = season.getStanding(team);

		return {
			...standing,
			team: teamData(team),
		};
	});
}

export function getFixtures(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		const season = seasonFor(service.league, request.params.seasonName);

		const team = teamFor(season, request.params.teamId);
		const fixtures = season.getUpcomingFixtures(team);

		if (!fixtures.ok) {
			throw new RequestError(404, "No upcoming fixtures found");
		}

		return fixtures.value.map(matchData);
	});
}

export function getForm(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		const season = seasonFor(service.league, request.params.seasonName);

		const team = teamFor(season, request.params.teamId);
		const countText = request.query.count;

		if (countText === undefined) {
			return season.getForm(team);
		}

		const count = Number(countText);

		if (!Number.isInteger(count) || count < 1) {
			throw new RequestError(400, "count must be a positive integer");
		}

		return season.getRecentForm(team, count).map(matchData);
	});
}

export function getTable(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		const season = seasonFor(service.league, request.params.seasonName);

		return tableFor(season);
	});
}

export function getDashboard(request: HttpRequest, service: AppService): HttpResponse {
	return read(() => {
		const season = seasonFor(service.league, request.params.seasonName);
		return dashboardFor(season, gamesOf(service));
	});
}
}
