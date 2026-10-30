//import { League } from "../league";
//import type { Season } from "../season";
//import { readJsonFile, writeJsonFile } from "./persistence";
import type { League } from "../league";
import { loadLeague } from "./persistence";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	name: string;
	league: League;
	savePath: string;
};

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath: string = "data/league.json"): Promise<AppService> {
	const loaded = await loadLeague(savePath);
	if (!loaded.ok) {
		throw new Error(loaded.error);
	}
	return {
		name: "210-project",
		league: loaded.value,
		savePath,
	};
}
