import type { SeasonData, StandingData } from "../client/types";

import { matchText, recentForm } from "../view/matches";

import { fillSelect, getSelect, type SelectItem, setLines, setText } from "./dom";

export class TeamDetailsPage {
	private readonly root: Document;
	private season?: SeasonData;
	private standings: readonly StandingData[] = [];

	public constructor(root: Document) {
		this.root = root;

		getSelect(root, "details-team").addEventListener("change", () => this.update());

		getSelect(root, "recent-match-limit").addEventListener("change", () => this.update());
	}

	public render(season: SeasonData | undefined, standings: readonly StandingData[]): void {
		this.season = season;
		this.standings = standings;

		const items: SelectItem[] = [];

		if (season !== undefined) {
			for (const team of season.teams) {
				items.push({
					value: team.id,
					label: team.name,
				});
			}
		}

		fillSelect(this.root, "details-team", items, "Select a season first");

		getSelect(this.root, "recent-match-limit").disabled = season === undefined;

		this.update();
	}

	private update(): void {
		const season = this.season;
		const teamId = getSelect(this.root, "details-team").value;

		const standing = this.standings.find((entry) => entry.team.id === teamId);

		if (season === undefined || standing === undefined) {
			this.renderEmpty();
			return;
		}

		this.renderStanding(standing);
		this.renderRecentMatches(season, teamId);
		this.renderUpcomingMatches(season, teamId);
	}

	private renderEmpty(): void {
		for (const id of ["team-played", "team-points", "team-record", "team-ratings"]) {
			setText(this.root, id, "—");
		}

		setText(this.root, "team-form", "Select a season and team.");

		setLines(this.root, "team-recent-results", [], "No completed matches yet.");

		setLines(this.root, "team-upcoming-fixtures", [], "No upcoming fixtures.");
	}

	private renderStanding(standing: StandingData): void {
		setText(this.root, "team-played", String(standing.played));
		setText(this.root, "team-points", String(standing.points));

		setText(this.root, "team-record", `${standing.wins} W, ${standing.draws} D, ` + `${standing.losses} L`);

		setText(
			this.root,
			"team-ratings",
			`${standing.ratingFor} for, ` +
				`${standing.ratingAgainst} against ` +
				`(difference: ${standing.ratingDifference})`,
		);
	}

	private renderRecentMatches(season: SeasonData, teamId: string): void {
		let limit = 3;

		if (getSelect(this.root, "recent-match-limit").value === "5") {
			limit = 5;
		}

		const recent = season.matches
			.filter((entry) => entry.status === "completed" && (entry.homeTeamId === teamId || entry.awayTeamId === teamId))
			.sort((left, right) => right.date.localeCompare(left.date))
			.slice(0, limit);

		setText(this.root, "team-form", recentForm(recent, teamId));

		setLines(
			this.root,
			"team-recent-results",
			recent.map((entry) => matchText(entry, season.teams)),
			"No completed matches yet.",
		);
	}

	private renderUpcomingMatches(season: SeasonData, teamId: string): void {
		const upcoming = season.matches
			.filter((entry) => entry.status === "scheduled" && (entry.homeTeamId === teamId || entry.awayTeamId === teamId))
			.sort((left, right) => left.date.localeCompare(right.date));

		setLines(
			this.root,
			"team-upcoming-fixtures",
			upcoming.map((entry) => matchText(entry, season.teams)),
			"No upcoming fixtures.",
		);
	}
}
