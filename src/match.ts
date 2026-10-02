import type { Result } from "./result";
import type{Team} from "./team"

export type MatchStatus = "scheduled" | "in progress" | "completed";

export interface Match {
    homeTeam: Team;
    awayTeam: Team;
    date: Date;
    status?:MatchStatus;
    homeScore?: number;
    awayScore?: number;
}

export function makeMatch(homeTeam: Team, awayTeam: Team, date: Date, status: MatchStatus, homeScore?: number, awayScore?: number): Result<Match, string> {
    if (homeTeam === awayTeam) {
        return { ok: false, error: "Home team and away team cannot be the same" };
    }

    return { ok: true, value: { homeTeam, awayTeam, date, status: "scheduled", homeScore: undefined, awayScore: undefined } }};
    