import type {Result} from "./result";
import type {Team} from "./team";
import type {Match} from "./match";

export type Season = {
    seasonName: string;
    teams: Team[];
    matches: Match[];
};

export function makeSeason(seasonName: string, teams: Team[], matches: Match[]): Result<Season, string> {
    if (teams.length < 2) {
        return { ok: false, error: "A season must have at least two teams" };
    }

    const uniqueTeams = new Set(teams.map(t => t.id));
    if (uniqueTeams.size !== teams.length) {
        return { ok: false, error: "Each team in a season must be unique" };
    }

    return { ok: true, value: { seasonName, teams, matches } };
}