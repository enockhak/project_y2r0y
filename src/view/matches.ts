import type { MatchData, TeamData } from "../client/types";

export function teamName(teams: readonly TeamData[], teamId: string): string {
	const team = teams.find((entry) => entry.id === teamId);
	if (team === undefined) {
		return teamId;
	}
	return team.name;
}

export function matchText(match: MatchData, teams: readonly TeamData[]): string {
	const homeName = teamName(teams, match.homeTeamId);
	const awayName = teamName(teams, match.awayTeamId);

	const date = match.date.slice(0, 10);
	const label = `${date} - ${homeName} vs ${awayName}`;
	if (match.status === "completed") {
		if (match.homeScore === undefined || match.awayScore === undefined) {
			return `${label} - Result unavailable`;
		}
		return `${label} - ${match.homeScore} - ${match.awayScore} tactical rating`;
	}

	if (match.status === "live" || match.gameId !== undefined) {
		return `${label} - In progress`;
	}
	return `${label} - Scheduled`;
}

export function recentForm(matches: readonly MatchData[], teamId: string): string {
	const completed = matches.filter(
		(entry) => entry.status === "completed" && (entry.homeTeamId === teamId || entry.awayTeamId === teamId),
	);

	completed.sort((left, right) => right.date.localeCompare(left.date));
	if (completed.length === 0) {
		return "no completed match yet";
	}
	const letters = completed.map((entry) => {
		let ourRating = entry.homeScore;
		let opponentRating = entry.awayScore;

		if (entry.awayTeamId === teamId) {
			ourRating = entry.awayScore;
			opponentRating = entry.homeScore;
		}

		if (ourRating === undefined || opponentRating === undefined) {
			return "?";
		}
		if (ourRating > opponentRating) {
			return "W";
		}
		if (ourRating < opponentRating) {
			return "L";
		}
		return "D";
	});
	return letters.join(" ");
}
