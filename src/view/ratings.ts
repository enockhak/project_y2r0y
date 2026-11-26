import type { GameView, TeamData } from "../client/types";
import { teamName } from "./matches";

export function ratingText(total: number): string {
	return `${total} /30`;
}

export function outcomeText(game: GameView, teams: readonly TeamData[]): string {
	const result = game.result;

	if (result === undefined) {
		return "Match in progress.";
	}

	if (result.outcome === "draw") {
		return "The match ends in a draw.";
	}

	if (result.outcome === "home") {
		return `${teamName(teams, game.homeTeamId)} wins.`;
	}
	return `${teamName(teams, game.awayTeamId)} wins`;
}
