import type { Result } from "./result";
import type { Team } from "./team";

export type MatchStatus = "scheduled" | "live" | "completed";

export type Match = {
	homeTeam: Team;
	awayTeam: Team;
	date: Date;
	status?: MatchStatus;
	homeScore?: number;
	awayScore?: number;
};

export function makeMatch(
	homeTeam: Team,
	awayTeam: Team,
	date: Date,
	status: MatchStatus,
	homeScore?: number,
	awayScore?: number,
): Result<Match, string> {
	if (homeTeam.id === awayTeam.id) {
		return { ok: false, error: "Home team and away team cannot be the same" };
	}

	return {
		ok: true,
		value: { homeTeam, awayTeam, date, status, homeScore, awayScore },
	};
}
