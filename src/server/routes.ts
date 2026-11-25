import { count } from "console";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import { matchData, saveLeague, seasonData, teamData } from "./persistence";
import type { AppService } from "./service";
import { parseMatch, parseSeason, parseTeam } from "./validate";

//import { saveLeague, seasonData } from "./persistence";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "POST", pattern: "/seasons", handler: postSeason },
	{ method: "POST", pattern: "/seasons/:seasonName/teams", handler: Postteam },
	{ method: "POST", pattern: "/seasons/:seasonName/matches", handler: postMatch },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/standing", handler: getStanding },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/fixtures", handler: getFixtures },
	{ method: "GET", pattern: "/seasons/:seasonName/teams/:teamId/form", handler: getForm },
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}
export async function postSeason(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const parsed = parseSeason(request.body);

	if (!parsed.ok) {
		return fail(400, parsed.error);
	}

	const season = parsed.value;
	const added = service.league.addSeason(season);

	if (!added.ok) {
		return fail(409, added.error);
	}

	const saved = await saveLeague(service.savePath, service.league);

	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, seasonData(season));
}

export async function Postteam(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const parsed = parseTeam(request.body);

	if (!parsed.ok) {
		return fail(400, parsed.error);
	}
	const season = service.league.getSeason(request.params.seasonName);
	if (season === undefined) {
		return fail(404, "Season not found");
	}

	const team = parsed.value;
	const added = season.addTeam(team);

	if (!added.ok) {
		return fail(409, added.error);
	}
	const saved = await saveLeague(service.savePath, service.league);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, teamData(team));
}
export async function postMatch(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const season = service.league.getSeason(request.params.seasonName);
	if (season === undefined) {
		return fail(404, "Season not found");
	}
	const teams = new Map(season.getTeams().map((t) => [t.getId(), t]));

	const parsed = parseMatch(request.body, teams);

	if (!parsed.ok) {
		return fail(400, parsed.error);
	}

	const match = parsed.value;
	const added = season.addMatch(match);

	if (!added.ok) {
		return fail(400, added.error);
	}
	const saved = await saveLeague(service.savePath, service.league);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, matchData(match));
}
export function getStanding(request: HttpRequest, service: AppService): HttpResponse {
	const season = service.league.getSeason(request.params.seasonName);
	if (season === undefined) {
		return fail(404, "Season not found");
	}
	const team = season.getTeams().find((t) => t.getId() === request.params.teamId);
	if (!team) {
		return fail(404, "Team not found");
	}
	const standings = season.getStanding(team);

	//const standings = team.getStandings();
	return respond(200, { ...standings, team: teamData(team) });
}
export function getFixtures(request: HttpRequest, service: AppService): HttpResponse {
	const season = service.league.getSeason(request.params.seasonName);
	if (season === undefined) {
		return fail(404, "Season not found");
	}
	const team = season.getTeams().find((t) => t.getId() === request.params.teamId);
	if (!team) {
		return fail(404, "Team not found");
	}
	const fixtures = season.getUpcomingFixtures(team);
	if (!fixtures.ok) {
		return fail(404, "No upcoming fixtures found");
	}
	return respond(200, fixtures.value.map(matchData));
}
export function getForm(request: HttpRequest, service: AppService): HttpResponse {
	const season = service.league.getSeason(request.params.seasonName);
	if (season === undefined) {
		return fail(404, "Season not found");
	}
	const team = season.getTeams().find((t) => t.getId() === request.params.teamId);
	if (!team) {
		return fail(404, "Team not found");
	}
	const countText = request.query.count;

	if (countText === undefined) {
		return respond(200, season.getForm(team));
	}
	const ncount = Number(countText);

	if (!Number.isInteger(ncount) || ncount < 1) {
		return fail(400, "count must be a positive integer");
	}
	const matches = season.getRecentForm(team, ncount);
	return respond(200, matches.map(matchData));
}
