import type { Match } from "./match";
import type { Result } from "./result";
import type { Team } from "./team";

export type Season = {
    seasonName: string;
    teams: Team[];
    matches: Match[];
};

export type Standing = {
    team: Team;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;


}
export function makeSeason(seasonName: string, teams: Team[], matches: Match[]): Result<Season, string> {
    if (teams.length < 2) {
        return { ok: false, error: "A season must have at least two teams" };
    }

    const uniqueTeams = new Set(teams.map((t) => t.id));
    if (uniqueTeams.size !== teams.length) {
        return { ok: false, error: "Each team in a season must be unique" };
    }

    return { ok: true, value: { seasonName, teams, matches } };
}

export function getStanding (season: Season, team: Team): Standing {
    let played = 0;
    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;
    let goalDifference = 0;
    let points = 0;
    for (const match of season.matches) {
        if (
            match.status !== "completed" ||
            match.homeScore === undefined ||
            match.awayScore === undefined
        ) {
            continue
        }
        if (match.homeTeam.id === team.id) {
            played++;
            goalsFor += match.homeScore;
            goalsAgainst += match.awayScore;
            if (match.homeScore > match.awayScore) {
                wins++;
                points += 3;
            } else if (match.homeScore === match.awayScore) {
                draws++;
                points += 1;
            } else {
                losses++;
            }
        } else if (match.awayTeam.id === team.id) {
            played++;
            goalsFor += match.awayScore;
            goalsAgainst += match.homeScore;
            if (match.awayScore > match.homeScore) {
                wins++;
                points += 3;
            } else if (match.awayScore === match.homeScore) {
                draws++;
                points += 1;
            } else {
                losses++;
            }
        }
    }
    goalDifference = goalsFor - goalsAgainst;
    return { team, played, wins, draws, losses, goalsFor, goalsAgainst, goalDifference, points };
}
