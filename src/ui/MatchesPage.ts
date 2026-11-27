import type { MatchData, SeasonData } from "../client/types";
import { matchText } from "../view/matches";
import { getElement, getForm, getInput, getSelect, setLines, setText } from "./dom";
import { fillTeamMenus } from "./teamMenus";

type MatchHandler = (match: MatchData) => void;

export class MatchesPage {
	private readonly root: Document;
	private readonly onRecord: MatchHandler;
	private readonly onOpen: MatchHandler;
	private season?: SeasonData;

	public constructor(root: Document, onRecord: MatchHandler, onOpen: MatchHandler) {
		this.root = root;
		this.onRecord = onRecord;
		this.onOpen = onOpen;
		getSelect(root, "match-filter").addEventListener("change", () => this.renderMatches());
		getForm(root, "schedule-match-form").addEventListener("input", () => this.updateForm());
		getForm(root, "schedule-match-form").addEventListener("change", () => this.updateForm());
		getForm(root, "schedule-match-form").addEventListener("submit", (event) => {
			event.preventDefault();
			this.record();
		});
	}

	public render(season: SeasonData | undefined): void {
		this.season = season;
		fillTeamMenus(this.root, "fixture-home-team", "fixture-away-team", season === undefined ? [] : season.teams);
		this.renderMatches();
		this.updateForm();
	}

	public clearForm(): void {
		getForm(this.root, "schedule-match-form").reset();
		this.updateForm();
	}

	private updateForm(): void {
		const completed = getSelect(this.root, "fixture-status").value === "completed";
		getElement(this.root, "fixture-ratings").hidden = !completed;
		for (const id of ["fixture-home-rating", "fixture-away-rating"]) {
			const input = getInput(this.root, id);
			input.required = completed;
			input.disabled = !completed;
		}
		const home = getSelect(this.root, "fixture-home-team").value;
		const away = getSelect(this.root, "fixture-away-team").value;
		const valid =
			this.season !== undefined && home !== away && getForm(this.root, "schedule-match-form").checkValidity();
		getElement(this.root, "schedule-match-button").toggleAttribute("disabled", !valid);
		setText(this.root, "schedule-match-button", completed ? "Record result" : "Schedule match");
	}

	private record(): void {
		if (!getForm(this.root, "schedule-match-form").reportValidity()) {
			return;
		}
		const homeTeamId = getSelect(this.root, "fixture-home-team").value;
		const awayTeamId = getSelect(this.root, "fixture-away-team").value;
		if (this.season === undefined || homeTeamId === awayTeamId) {
			return;
		}
		const match: MatchData = {
			homeTeamId,
			awayTeamId,
			date: new Date(getInput(this.root, "fixture-date").value + "T00:00:00.000Z").toISOString(),
			status: getSelect(this.root, "fixture-status").value === "completed" ? "completed" : "scheduled",
		};
		if (match.status === "completed") {
			match.homeScore = Number(getInput(this.root, "fixture-home-rating").value);
			match.awayScore = Number(getInput(this.root, "fixture-away-rating").value);
		}
		this.onRecord(match);
	}

	private renderMatches(): void {
		const season = this.season;
		const filter = getSelect(this.root, "match-filter").value;
		const matches =
			season === undefined
				? []
				: season.matches
						.filter((match) => filter === "all" || match.status === filter)
						.sort((left, right) =>
							filter === "completed" ? right.date.localeCompare(left.date) : left.date.localeCompare(right.date),
						);
		const container = getElement(this.root, "matches-list");
		container.replaceChildren();
		if (season === undefined || matches.length === 0) {
			setLines(
				this.root,
				"matches-list",
				[],
				season === undefined ? "Select a season first." : "No matches in this view.",
			);
			return;
		}
		for (const match of matches) {
			const row = this.root.createElement("article");
			row.className = "match-row";
			const text = this.root.createElement("p");
			text.textContent = matchText(match, season.teams);
			row.append(text);
			if (match.status !== "live" || match.gameId !== undefined) {
				const button = this.root.createElement("button");
				button.type = "button";
				button.textContent =
					match.status === "completed" ? "View result" : match.gameId === undefined ? "Play match" : "Resume match";
				button.addEventListener("click", () => this.onOpen(match));
				row.append(button);
			}
			container.append(row);
		}
	}
}
