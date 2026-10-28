import type { Result } from "./result";
import { Season } from "./season";

export class League {
	private seasons: Map<string, Season>;

	public constructor(seasons: Map<string, Season>) {
      
        if (seasons.size === 0) {
            throw new Error("A league must have at least one season");
	}
      const seasonMap = new Map<string, Season>();
      for (const season of seasons.values()) {
        const name = season.getSeasonName()
        if (seasonMap.has(name)) {
            throw new Error(`Duplicate season found: ${name}`);
        }
        seasonMap.set(name, season);
      }
    this.seasons = seasonMap;

    }
};
/**
 * Create a league with the specified seasons.
 * Invariant
 * - The seasons array must contain at least one unique season.
 * Precondtion
 * -none
 * Postcondition
 * - The returned league has the specified seasons.

 */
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
