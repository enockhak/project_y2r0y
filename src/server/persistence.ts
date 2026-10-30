import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { League } from "../league";
import type { Match, MatchStatus } from "../match";
import { err, ok, type Result } from "../result";
import type { Season } from "../season";
import type { SeasonDataSource } from "../seasonDataSource";
import type { Team } from "../team";
import { parseLeague } from "./validate";
//import { StringValidation } from "zod/v3";

/**
 * Reads JSON from a file.
 * Returns ok(undefined) if the file does not exist.
 * Returns an error if reading or parsing fails.
 */
export async function readJsonFile(path: string): Promise<Result<unknown, string>> {
	let text: string;

	try {
		text = await readFile(path, "utf8");
	} catch (error) {
		if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
			return ok(undefined);
		}

		return err("could not read " + path + ": " + String(error));
	}

	try {
		return ok(JSON.parse(text));
	} catch {
		return err(path + " is not valid JSON");
	}
}

/**
 * Writes a value as JSON, creating its directory if necessary.
 * Returns an error if saving fails.
 */
export async function writeJsonFile(path: string, value: unknown): Promise<Result<void, string>> {
	try {
		await mkdir(dirname(path), { recursive: true });
		await writeFile(path, JSON.stringify(value, null, 2), "utf8");
		return ok(undefined);
	} catch (error) {
		return err("could not write " + path + ": " + String(error));
	}
}

export function teamData(team: Team): {
	id: string;
	name: string;
	city: string;
} {
	return {
		id: team.getId(),
		name: team.getName(),
		city: team.getCity(),
	};
}

export function matchData(match: Match): {
	homeTeamId: string;
	awayTeamId: string;
	date: string;
	status: MatchStatus;
	homeScore?: number;
	awayScore?: number;
} {
	return {
		homeTeamId: match.getHomeTeam().getId(),
		awayTeamId: match.getAwayTeam().getId(),
		date: match.getDate().toISOString(),
		status: match.getStatus(),
		homeScore: match.getHomeScore(),
		awayScore: match.getAwayScore(),
	};
}
type SavedSeason = {
	seasonName: string;
	teams: ReturnType<typeof teamData>[];
	matches: ReturnType<typeof matchData>[];
};
type SavedLeague = {
	seasons: SavedSeason[];
};

export function seasonData(season: SeasonDataSource): SavedSeason {
	return {
		seasonName: season.getSeasonName(),
		teams: season.getTeams().map(teamData),
		matches: season.getMatches().map(matchData),
	};
}

export async function saveLeague(path: string, league: League): Promise<Result<void, string>> {
	const data: SavedLeague = {
		seasons: league.getSeasons().map(seasonData),
	};
	const result = await writeJsonFile(path, data);
	return result;
}

export async function loadLeague(path: string): Promise<Result<League, string>> {
	const saved = await readJsonFile(path);

	if (!saved.ok) {
		return err(saved.error);
	}

	if (saved.value === undefined) {
		return ok(new League(new Map<string, Season>()));
	}

	const parsed = parseLeague(saved.value);

	if (!parsed.ok) {
		return err(path + ": " + parsed.error);
	}

	return parsed;
}
