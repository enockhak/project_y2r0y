import type { DecisionReview, GameView, MatchData, TeamData } from "../client/types";
import { teamName } from "../view/matches";
import { outcomeText, ratingText } from "../view/ratings";
import { getElement, setText } from "./dom";

type ResultSummary = {
	home: string;
	away: string;
	homeRating: number;
	awayRating: number;
	outcome: string;
	points: string;
};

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
		const home = teamName(teams, game.homeTeamId);
		const away = teamName(teams, game.awayTeamId);
		this.renderSummary({
			home,
			away,
			homeRating: result.homeRating,
			awayRating: result.awayRating,
			outcome: outcomeText(game, teams),
			points:
				home + ": " + result.homePoints + " league points. " + away + ": " + result.awayPoints + " league points.",
		});
		this.renderDecisions(result.decisions, home, away);
	}

	public renderRecorded(match: MatchData, teams: readonly TeamData[]): void {
		if (match.status !== "completed" || match.homeScore === undefined || match.awayScore === undefined) {
			throw new Error("A completed match with both ratings is required.");
		}
		this.renderSummary({
			home: teamName(teams, match.homeTeamId),
			away: teamName(teams, match.awayTeamId),
			homeRating: match.homeScore,
			awayRating: match.awayScore,
			outcome: "Recorded match result",
			points: "This result is included in the league table.",
		});
		setText(this.root, "decision-review", "No tactical decision review is available for a manually recorded result.");
	}

	private renderSummary(summary: ResultSummary): void {
		const fields = [
			["result-home-name", summary.home],
			["result-away-name", summary.away],
			["result-home-rating", ratingText(summary.homeRating)],
			["result-away-rating", ratingText(summary.awayRating)],
			["result-outcome", summary.outcome],
			["result-league-points", summary.points],
		];
		for (const [id, text] of fields) {
			setText(this.root, id, text);
		}
	}

	private renderDecisions(decisions: readonly DecisionReview[], home: string, away: string): void {
		const review = getElement(this.root, "decision-review");
		review.replaceChildren();
		for (const decision of decisions) {
			const paragraph = this.root.createElement("p");
			const coach = decision.player === 0 ? home : away;
			paragraph.textContent =
				"Round " +
				decision.round +
				" — " +
				coach +
				" — " +
				decision.scenario +
				": " +
				decision.choice +
				" (" +
				decision.rating +
				"/10). " +
				decision.explanation;
			review.append(paragraph);
		}
	}
}
