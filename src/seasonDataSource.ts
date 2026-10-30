import type { Match } from "./match";
import type { Team } from "./team";

export interface SeasonDataSource {
	getSeasonName(): string;
	getTeams(): Team[];
	getMatches(): Match[];
}
