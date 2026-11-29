import type { SeasonData, TeamData } from "../client/types";
import { fillSelect, getElement, getForm, getSelect, setLines, setText } from "./dom";

type AddTeamHandler = (teamId: string) => void;

export class TeamsPage {
	private readonly root: Document;
	private available: readonly TeamData[] = [];
	private readonly onRemove: (teamId: string) => void;

	public constructor(root: Document, onAdd: AddTeamHandler, onRemove: (teamId: string) => void) {
		this.root = root;
		this.onRemove = onRemove;

		getSelect(root, "existing-team").addEventListener("change", () => this.renderPreview());

		getForm(root, "add-existing-team-form").addEventListener("submit", (event) => {
			event.preventDefault();
			const id = getSelect(root, "existing-team").value;

			if (this.available.some((team) => team.id === id)) {
				onAdd(id);
			}
		});
	}

	public render(season: SeasonData | undefined, catalog: readonly TeamData[]): void {
		const ids = new Set(season?.teams.map((team) => team.id) ?? []);
		this.renderCards(catalog.filter((team) => ids.has(team.id)));
		this.available = season === undefined ? [] : catalog;
		fillSelect(
			this.root,
			"existing-team",
			this.available.map((team) => ({ value: team.id, label: `${team.id} — ${team.name}` })),
			season === undefined ? "Select a season first" : "All catalogue teams are already in this season",
		);
		this.renderPreview();
	}

	private renderPreview(): void {
		const id = getSelect(this.root, "existing-team").value;
		const team = this.available.find((entry) => entry.id === id);
		getElement(this.root, "selected-team-preview").hidden = team === undefined;
		setText(this.root, "selected-team-name", team?.name ?? "");
		setText(this.root, "selected-team-city", team?.city ?? "");
		setText(this.root, "selected-team-id", team === undefined ? "" : `Team ID: ${team.id}`);
		getElement(this.root, "add-existing-team-button").toggleAttribute("disabled", team === undefined);
	}

	private renderCards(teams: readonly TeamData[]): void {
		const container = getElement(this.root, "teams-list");
		container.replaceChildren();
		if (teams.length === 0) {
			setLines(this.root, "teams-list", [], "No catalogue teams in this season yet.");
		}
		for (const team of teams) {
			const card = this.root.createElement("article");
			card.className = "team-card";
			const heading = this.root.createElement("h3");
			heading.textContent = team.name;
			const city = this.root.createElement("p");
			city.textContent = team.city;
			const id = this.root.createElement("p");
			id.textContent = "Team ID: " + team.id;

			const removeButton = this.root.createElement("button");
			removeButton.type = "button";
			removeButton.textContent = "Remove from season";
			removeButton.setAttribute("aria-label", `Remove ${team.name} from season`);
			removeButton.addEventListener("click", () => this.onRemove(team.id));

			card.append(heading, city, id, removeButton);
			container.append(card);
		}
	}
}
