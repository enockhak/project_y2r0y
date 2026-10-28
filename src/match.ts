import type { Result } from "./result";
import { Team } from "./team";

export type MatchStatus = "scheduled" | "live" | "completed";

export class Match {
	private homeTeam: Team;
	private awayTeam: Team;
	private date: Date;
	private status: MatchStatus;
	private homeScore?: number;
	private awayScore?: number;

    public constructor (homeTeam: Team,
	awayTeam: Team,
	date: Date,
	status: MatchStatus,
	homeScore?: number,
	awayScore?: number) {
        if (homeTeam.getId() === awayTeam.getId()) {
            throw new Error("Home team and away team cannot be the same");
        }
     this.homeTeam = homeTeam;
	 this.awayTeam = awayTeam;
	 this.date = date;
	 this.status = status;
	 this.homeScore = homeScore;
	 this.awayScore = awayScore; 
    
}
public getHomeTeam(): Team {
    return this.homeTeam;
}
public getAwayTeam(): Team {
    return this.awayTeam;
}
public getDate(): Date {
    return this.date;
}
public getStatus(): MatchStatus {
    return this.status;
}
public getHomeScore(): number | undefined {
    return this.homeScore;
}
public getAwayScore(): number | undefined {
    return this.awayScore;
}


}

// /**
//  * Creates a new match with the specified teams, date, and status.
//  * Invariant
//  * - The home team and away team must be different.
//  * Precondition
//  * -none
//  * Postcondition
//  * - The returned match has the specified teams, date, and status.
//  * @param homeTeam 
//  * @param awayTeam 
//  * @param date 
//  * @param status 
//  * @param homeScore 
//  * @param awayScore 
//  * @returns Match
//  */
// export function new Match(
// 	homeTeam: Team,
// 	awayTeam: Team,
// 	date: Date,
// 	status: MatchStatus,
// 	homeScore?: number,
// 	awayScore?: number,): Result<Match, string> {
// 	if (homeTeam.id === awayTeam.id) {
// 		return { ok: false, error: "Home team and away team cannot be the same" };
// 	}

// 	return {
// 		ok: true,
// 		value: { homeTeam, awayTeam, date, status, homeScore, awayScore },
// 	};
// }
