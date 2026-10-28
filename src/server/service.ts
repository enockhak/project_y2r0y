import { League } from "../league";
import type { Season } from "../season";
import { readJsonFile, writeJsonFile } from "./persistence";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	name: string;
    league: League;
    savePath:string;
};

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath:string = "data/league.json"): Promise<AppService> {
    const saved = await readJsonFile(savePath);
    if (!saved.ok) {
        throw new Error("Failed to read saved state");
    }
    //const load = await writeJsonFile(savePath, { seasons: [] });
	//await Promise.resolve(); // in Phase 2, load saved state here
	return { name: "210-project", league: new League(new Map<string, Season>()), savePath };
}
