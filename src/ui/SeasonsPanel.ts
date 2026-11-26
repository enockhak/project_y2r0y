import type { SeasonData, TeamData } from "../client/types";
import { getElement, setLines } from "./dom";

type TeamOption = { team: TeamData; input: HTMLInputElement };

type CreateSeasonHandler = (seasonName: string, teams: TeamData[]) => void;

export class SeasonsPanel {
	private readonly root: Document;
	private teamOptions: TeamOption[] = [];
	private readonly onCreate: CreateSeasonHandler;

	public constructor(root: Document, onCreate: CreateSeasonHandler) {
		this.root = root;
		this.onCreate = onCreate;

		this.getNameInput().required = true;

		getElement(root, "season-team-options").addEventListener("change", () => this.updateCreateButton());

		getElement(root, "create-season-form").addEventListener("submit", (event) => {
			event.preventDefault();
			this.submitSeason();
		});
	}

	public render(seasons: readonly SeasonData[], teams: readonly TeamData[]): void {
		this.renderSeasons(seasons);
		this.renderTeamOptions(teams);
		this.updateCreateButton();
	}

	public getSelectedTeams(): TeamData[] {
		return this.teamOptions.filter((option) => option.input.checked).map((option) => option.team);
	}

	private renderSeasons(seasons: readonly SeasonData[]): void {
		const lines = seasons.map((season) => `${season.seasonName} — ${season.teams.length} teams`);

		setLines(this.root, "seasons-list", lines, "No seasons yet. Create your first season below.");
	}

	private renderTeamOptions(teams: readonly TeamData[]): void {
		const selectedIds = new Set(this.getSelectedTeams().map((team) => team.id));

		const container = getElement(this.root, "season-team-options");

		container.replaceChildren();
		this.teamOptions = [];

		for (const team of teams) {
			const input = this.root.createElement("input");
			input.type = "checkbox";
			input.name = "season-team";
			input.value = team.id;
			input.checked = selectedIds.has(team.id);

			const label = this.root.createElement("label");
			label.append(input, this.root.createTextNode(` ${team.name}`));

			container.append(label);
			this.teamOptions.push({ team, input });
		}
	}

	private updateCreateButton(): void {
		const button = getElement(this.root, "create-season-button");

		if (!(button instanceof HTMLButtonElement)) {
			throw new Error("#create-season-button must be a button element.");
		}

		button.disabled = this.getSelectedTeams().length < 2;
	}

	private getNameInput(): HTMLInputElement {
		const input = getElement(this.root, "new-season-name");

		if (!(input instanceof HTMLInputElement)) {
			throw new Error("#new-season-name must be an input element.");
		}

		return input;
	}

	private submitSeason(): void {
		const input = this.getNameInput();

		input.value = input.value.trim();

		if (!input.reportValidity()) {
			return;
		}

		const teams = this.getSelectedTeams();

		if (teams.length < 2) {
			return;
		}

		this.onCreate(input.value, teams);
	}
}
