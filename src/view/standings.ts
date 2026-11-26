import type { StandingData } from "../client/types";

export function standingCells(row: StandingData, position: number): string[] {
	return [
		String(position),
		row.team.name,
		String(row.played),
		String(row.wins),
		String(row.draws),
		String(row.losses),
		String(row.ratingFor),
		String(row.ratingAgainst),
		String(row.ratingDifference),
		String(row.points),
	];
}
