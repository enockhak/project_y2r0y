import type { GameView, TeamData } from "../client/types";

import { teamName } from "../view/matches";
import { outcomeText, ratingText } from "../view/ratings";

export class MatchResultPage {
	private readonly root: Document;

	public constructor(root: Document) {
		this.root = root;
	}

	public render(game: GameView, teams: readonly TeamData[]): void {
		const result = game.result;

		if (game.status !== "completed" || result === undefined) {
			throw new Error("A completed game is required to display results.");
		}

		const homeName = teamName(teams, game.homeTeamId);
		const awayName = teamName(teams, game.awayTeamId);

		const pointsText =
			`${homeName}: ${result.homePoints} league points. ` + `${awayName}: ${result.awayPoints} league points.`;

		const fields = [
			{
				id: "result-outcome",
				text: outcomeText(game, teams),
			},
			{
				id: "result-home-name",
				text: homeName,
			},
			{
				id: "result-home-rating",
				text: ratingText(result.homeRating),
			},
			{
				id: "result-away-name",
				text: awayName,
			},
			{
				id: "result-away-rating",
				text: ratingText(result.awayRating),
			},
			{
				id: "result-league-points",
				text: pointsText,
			},
		];

		for (const field of fields) {
			const element = this.root.getElementById(field.id);

			if (element === null) {
				throw new Error(`Missing HTML element: #${field.id}`);
			}

			element.textContent = field.text;
		}

		const review = this.root.getElementById("decision-review");

		if (review === null) {
			throw new Error("Missing HTML element: #decision-review");
		}

		review.replaceChildren();

		for (const decision of result.decisions) {
			let coachName = homeName;

			if (decision.player === 1) {
				coachName = awayName;
			}

			const paragraph = this.root.createElement("p");

			paragraph.textContent =
				`Round ${decision.round} — ${coachName} — ` +
				`${decision.scenario}: ${decision.choice} ` +
				`(${decision.rating}/10). ${decision.explanation}`;

			review.append(paragraph);
		}
	}
}
