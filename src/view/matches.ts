import type { MatchData, TeamData } from "../client/types";

export function teamName(teams: readonly TeamData[], teamId: string): string {
    const team = teams.find((entry) => entry.id === teamId);
    if (team === undefined) {
        return teamId;
    }
    return team.name;
}

export function matchText(match:MatchData, teams:readonly TeamData[]):string {
    const homeName = teamName (teams, match.homeTeamId);
    const awayName = teamName(teams, match.awayTeamId)

    const date = match.date.slice(0, 10);
    const label = `${date} - ${homeName} vs ${awayName}`;
    if (match.status === "completed") {
        if (match.homeScore === undefined ||
            match.awayScore === undefined ) {
                return `${label} - Result unavailable`;
            }
            return `${label} - ${match.homeScore} - ${match.awayScore} tactical rating`;

    }

    if (match.status === "live" || match.gameId !== undefined) {
        return `${label} - In progress`;
    }
    return `${label} - Scheduled`;
}