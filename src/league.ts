import type { Result } from "./result";
import type { Season } from "./season";

type League = {
	seasons: Season[];
};
/**
 * Create a league with the specified seasons.
 * Invariant
 * - The seasons array must contain at least one unique season.
 * Precondtion
 * -none
 * Postcondition
 * - The returned league has the specified seasons.
 * @param seasons 
 * @returns 
 */
export function makeLeague(seasons: Season[]): Result<League, string> {
	if (seasons.length === 0) {
		return { ok: false, error: "A league must have at least one season" };
	}

	const uniqueSeasons = new Set(seasons.map((s) => s.seasonName));
	if (uniqueSeasons.size !== seasons.length) {
		return { ok: false, error: "Each season in a league must be unique" };
	}

	return { ok: true, value: { seasons } };
}
