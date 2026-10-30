//import type { Result } from "./result";

import { err, ok, type Result } from "./result";
import { Season } from "./season";

export class League {
	private seasons: Map<string, Season>;

	public constructor(seasons: Map<string, Season>) {
		const seasonMap = new Map<string, Season>();
		for (const season of seasons.values()) {
			const name = season.getSeasonName();
			if (seasonMap.has(name)) {
				throw new Error(`Duplicate season found: ${name}`);
			}
			seasonMap.set(name, season);
		}
		this.seasons = seasonMap;
	}
	public getSeasons(): Season[] {
		return Array.from(this.seasons.values());
	}
	public getSeason(name: string): Season | undefined {
		return this.seasons.get(name);
	}

	public addSeason(season: Season): Result<void, string> {
		const name = season.getSeasonName();
		if (this.seasons.has(name)) {
			return err("A season with that name already exists");
		}
		this.seasons.set(name, season);
		return ok(undefined);
	}
}

// export function new League(seasons: Season[]): Result<League, string> {
// 	if (seasons.length === 0) {
// 		return { ok: false, error: "A league must have at least one season" };
// 	}

// 	const uniqueSeasons = new Set(seasons.map((s) => s.seasonName));
// 	if (uniqueSeasons.size !== seasons.length) {
// 		return { ok: false, error: "Each season in a league must be unique" };
// 	}

// 	return { ok: true, value: { seasons } };
// }
