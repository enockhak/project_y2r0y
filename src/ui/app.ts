import type { EplApi } from "../client/api";
import type { SeasonData, TeamData } from "../client/types";
import { DashboardPage } from "./Dashboardpage";
import { fillSelect, getElement, getSelect, setText } from "./dom";
import { Navigation } from "./Navigation";
import { SeasonsPanel } from "./SeasonsPanel";

export class App {
	private readonly dashboardPage: DashboardPage;
	private seasons: SeasonData[] = [];
	private readonly root: Document;
	private readonly api: EplApi;
	private readonly starterTeams: readonly TeamData[];
	private readonly navigation: Navigation;
	private readonly seasonsPanel: SeasonsPanel;
	private busy = false;

	public constructor(root: Document, api: EplApi, starterTeams: readonly TeamData[]) {
		this.root = root;
		this.api = api;
		this.starterTeams = starterTeams;
		this.navigation = new Navigation(root);
		this.dashboardPage = new DashboardPage(root);
		getSelect(root, "active-season").addEventListener("change", () => {
			void this.runAction(() => this.selectSeason());
		});

		this.seasonsPanel = new SeasonsPanel(root, (seasonName, teams) => {
			void this.runAction(() => this.createSeason(seasonName, teams));
		});
	}

	public start(): Promise<void> {
		this.navigation.bind();
		this.navigation.show("dashboard");

		return this.runAction(() => this.loadSeasons());
	}
	private async loadSeasons(): Promise<void> {
		const result = await this.api.listSeasons();

		if (!result.ok) {
			throw new Error(result.error);
		}

		this.seasons = result.value;

		this.seasonsPanel.render(this.seasons, this.teamCatalog(this.seasons));

		const items = this.seasons.map((season) => ({
			value: season.seasonName,
			label: season.seasonName,
		}));

		fillSelect(this.root, "active-season", items, "No seasons available");

		await this.selectSeason();
	}

	private teamCatalog(seasons: readonly SeasonData[]): TeamData[] {
		const teams = new Map<string, TeamData>();

		for (const team of this.starterTeams) {
			teams.set(team.id, team);
		}

		for (const season of seasons) {
			for (const team of season.teams) {
				teams.set(team.id, team);
			}
		}

		return [...teams.values()];
	}

	private async createSeason(seasonName: string, teams: TeamData[]): Promise<void> {
		setText(this.root, "app-message", "Creating season…");

		const result = await this.api.createSeason(seasonName, teams);

		if (!result.ok) {
			throw new Error(result.error);
		}

		await this.loadSeasons();

		setText(this.root, "app-message", `Created season "${result.value.seasonName}".`);
	}

	private async runAction(action: () => Promise<void>): Promise<void> {
		if (this.busy) {
			return;
		}

		const app = getElement(this.root, "app");
		const errorElement = getElement(this.root, "app-error");

		this.busy = true;
		app.inert = true;
		errorElement.hidden = true;
		setText(this.root, "app-message", "");

		try {
			await action();
		} catch (error) {
			errorElement.textContent = error instanceof Error ? error.message : "Could not complete the action.";

			errorElement.hidden = false;
			setText(this.root, "app-message", "");
		} finally {
			app.inert = false;
			this.busy = false;
		}
	}

	private async selectSeason(): Promise<void> {
		const selectedName = getSelect(this.root, "active-season").value;

		const season = this.seasons.find((entry) => entry.seasonName === selectedName);

		if (season === undefined) {
			setText(this.root, "sidebar-season-name", "No season selected");
			this.showSeasonTeams([]);
			this.dashboardPage.render(undefined, []);
			return;
		}

		setText(this.root, "sidebar-season-name", season.seasonName);

		this.showSeasonTeams(season.teams);
		this.dashboardPage.render(undefined, season.teams);

		const result = await this.api.dashboard(season.seasonName);

		if (!result.ok) {
			throw new Error(result.error);
		}

		this.dashboardPage.render(result.value, season.teams);
	}

	private showSeasonTeams(teams: readonly TeamData[]): void {
		const items = teams.map((team) => ({
			value: team.id,
			label: team.name,
		}));

		fillSelect(this.root, "home-team", items, "Select a season");
		fillSelect(this.root, "away-team", items, "Select a season");

		const home = getSelect(this.root, "home-team");
		const away = getSelect(this.root, "away-team");

		if (home.value === away.value) {
			const otherTeam = teams.find((team) => team.id !== home.value);

			if (otherTeam !== undefined) {
				away.value = otherTeam.id;
			}
		}
	}
}
