import { z } from "zod";

import type { TeamData } from "../client/types";
import { League } from "../league";
import type { Result } from "../result";
import { TacticalGame } from "../strategy";

import { leagueData } from "./overview";
import { readJsonFile, writeJsonFile } from "./persistence";
import { SCENARIOS } from "./scenarios";
import { parseLeague } from "./validate";


export const TEAM_CATALOG: readonly TeamData[] = [
	{ id: "ARS", name: "Arsenal", city: "London" },
	{ id: "CHE", name: "Chelsea", city: "London" },
	{ id: "LIV", name: "Liverpool", city: "Liverpool" },
	{ id: "MCI", name: "Manchester City", city: "Manchester" },
	{ id: "MUN", name: "Manchester United", city: "Manchester" },
	{ id: "TOT", name: "Tottenham Hotspur", city: "London" },
	{ id: "EVE", name: "Everton", city: "Liverpool" },
	{ id: "NEW", name: "Newcastle United", city: "Newcastle upon Tyne" },
];

// An error that a route can turn into an HTTP response.
export class RequestError extends Error {

	public constructor( public readonly status: number, message: string) {
		super(message);
		this.name = "RequestError";
	}
}

export function requireValue<T>(result: Result<T, string>, status = 400): T {
	if (!result.ok) {
		throw new RequestError(status, result.error);
	}

	return result.value;
}

export type AppService = {
	name: string;
	league: League;
	savePath: string;
	games?: Map<string, TacticalGame>;
	queue?: Promise<void>;
};

// A temporary working copy used while making a change.
export type Draft = {
	league: League;
	games: Map<string, TacticalGame>;
};

export function gamesOf(service: AppService): Map<string, TacticalGame> {
	service.games ??= new Map<string, TacticalGame>();

	return service.games;
}


const savedGameSchema = z.object({
	id: z.string().min(1),
	seasonName: z.string().min(1),
	homeTeamId: z.string().min(1),
	awayTeamId: z.string().min(1),
	date: z.string(),
	choices: z.array(z.string()).max(6),
});


const snapshotSchema = z.object({
	version: z.literal(1),
	league: z.unknown(),
	games: z.array(savedGameSchema),
});

function validateRestoredGame(league: League, game: TacticalGame): void {
	const saved = game.save();
	const season = league.getSeason(saved.seasonName);

	const match = season
		?.getMatches()
		.find(
			(entry) =>
				entry.getHomeTeam().getId() === saved.homeTeamId &&
				entry.getAwayTeam().getId() === saved.awayTeamId &&
				entry.getDate().toISOString() === saved.date,
		);

	if (match === undefined) {
		throw new Error("A saved game has no matching fixture.");
	}

	const view = game.view();

	if (view.status === "completed") {
		if (
			match.getStatus() !== "completed" ||
			match.getHomeScore() !== view.result?.homeRating ||
			match.getAwayScore() !== view.result?.awayRating
		) {
			throw new Error("Saved game ratings do not match its result.");
		}
	} else if (match.getStatus() !== "scheduled") {
		throw new Error("An unfinished game has an invalid fixture.");
	}
}


function isLegacyLeague(data: unknown): boolean {
	return typeof data === "object" && data !== null && "seasons" in data && !("version" in data);
}

export async function startService(savePath = "data/tourneying.json"): Promise<AppService> {
	const raw = requireValue(await readJsonFile(savePath), 500);

	
	if (raw === undefined) {
		return {
			name: "EPL Tourneying",
			league: new League(new Map()),
			games: new Map(),
			savePath,
		};
	}

	
	if (isLegacyLeague(raw)) {
		return {
			name: "EPL Tourneying",
			league: requireValue(parseLeague(raw), 500),
			games: new Map(),
			savePath,
		};
	}

	
	const parsed = snapshotSchema.safeParse(raw);

	if (!parsed.success) {
		throw new Error("The saved Tourneying file has an invalid structure.");
	}


	const league = requireValue(parseLeague(parsed.data.league), 500);

	const games = new Map<string, TacticalGame>();


	for (const record of parsed.data.games) {
		if (games.has(record.id)) {
			throw new Error("Duplicate saved game ID.");
		}

		const game = new TacticalGame(record, SCENARIOS);

		validateRestoredGame(league, game);
		games.set(record.id, game);
	}

	return {
		name: "EPL Tourneying",
		league,
		games,
		savePath,
	};
}

export function mutate<T>(service: AppService, action: (draft: Draft) => T): Promise<T> {
	
	const previous = service.queue ?? Promise.resolve();

	const operation = previous.then(async (): Promise<T> => {
	
		const draft: Draft = {
			league: requireValue(parseLeague(leagueData(service.league)), 500),
			games: new Map(gamesOf(service)),
		};

        
		const result = action(draft);


		const saved = await writeJsonFile(service.savePath, {
			version: 1,
			league: leagueData(draft.league),
			games: [...draft.games.values()].map((game) => game.save()),
		});

		requireValue(saved, 500);

		
		service.league = draft.league;
		service.games = draft.games;

		return result;
	});


	service.queue = operation.then(
		() => undefined,
		() => undefined,
	);

	return operation;
}
