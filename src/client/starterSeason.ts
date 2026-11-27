import type { EplApi } from "./api";
import type { SeasonData } from "./types";

export const SEASON_NAMES: readonly string[] = ["2026-27", "2025-26"];
export const STARTER_SEASON: string = SEASON_NAMES[0];

// Loading reads saved seasons. A menu click creates a missing season.
export async function availableSeasons(api: EplApi): Promise<SeasonData[]> {
	const loaded = await api.listSeasons();
	if (!loaded.ok) {
		throw new Error(loaded.error);
	}
	return loaded.value;
}
