import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import type { AppService } from "./service";
import { parseSeason } from "./validate";

//import { saveLeague, seasonData } from "./persistence";

import { saveLeague, seasonData } from "./persistence";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "POST", pattern: "/seasons", handler: postSeason },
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
