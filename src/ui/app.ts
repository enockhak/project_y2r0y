import type { EplApi } from "../client/api";
import { availableSeasons, STARTER_SEASON } from "../client/starterSeason";
import type { GameView, MatchData, SeasonData, TeamData } from "../client/types";
import { matchText } from "../view/matches";
import { DashboardPage } from "./Dashboardpage";
import { fillSelect, getElement, getSelect, setText } from "./dom";
import { MatchesPage } from "./MatchesPage";
import { MatchResultPage } from "./MatchResultPage";
import { Navigation } from "./Navigation";
import { PlayMatchPage } from "./PlayMatchePage";
import { SeasonsPanel } from "./SeasonsPanel";
import { TablePage } from "./TablePage";
import { TeamDetailsPage } from "./TeamDetailsPage";
import { TeamsPage } from "./Teamspage";
import { fillTeamMenus } from "./teamMenus";

export class App {
	private readonly root: Document;
	private readonly api: EplApi;
	private catalog: TeamData[] = [];
	private readonly navigation: Navigation;
	private readonly seasonsPanel: SeasonsPanel;
	private readonly dashboardPage: DashboardPage;
	private readonly playMatchPage: PlayMatchPage;
	private readonly resultPage: MatchResultPage;
	private readonly tablePage: TablePage;
	private readonly teamDetailsPage: TeamDetailsPage;

	private readonly teamsPage: TeamsPage;
	private readonly matchesPage: MatchesPage;
	private seasons: SeasonData[] = [];
	private currentGame?: GameView;
	private busy = false;

	public constructor(root: Document, api: EplApi) {
		this.root = root;
		this.api = api;
		this.navigation = new Navigation(root);
		this.dashboardPage = new DashboardPage(root);
		this.resultPage = new MatchResultPage(root);
		this.tablePage = new TablePage(root);
		this.teamDetailsPage = new TeamDetailsPage(root);

		this.seasonsPanel = new SeasonsPanel(root, (seasonName) => {
			void this.runAction(() => this.openSeason(seasonName));
		});

		this.playMatchPage = new PlayMatchPage(root, (choiceId) => {
			void this.runAction(() => this.choose(choiceId));
		});

		this.teamsPage = new TeamsPage(
			root,
			(teamId) => {
				void this.runAction(() => this.addTeam(teamId));
			},
			(teamId) => {
				void this.runAction(() => this.removeTeam(teamId));
			},
		);
		this.matchesPage = new MatchesPage(
			root,
			(match) => {
				void this.runAction(() => this.recordMatch(match));
			},
			(match) => {
				void this.runAction(() => this.openMatch(match));
			},
		);
		this.bindControls();
	}

	public start(): Promise<void> {
		this.navigation.bind();
		this.navigation.show("dashboard");
		return this.runAction(async () => {
			const result = await this.api.listTeams();
			if (!result.ok) {
				throw new Error(result.error);
			}
			this.catalog = result.value;
			await this.loadSeasons();
			if (this.seasons.length === 0) {
				this.navigation.show("seasons");
			}
		});
	}
	private async removeTeam(teamId: string): Promise<void> {
		const season = this.currentSeason();

		if (season === undefined) {
			throw new Error("Select a season first.");
		}
		const result = await this.api.removeTeam(season.seasonName, teamId);

		if (!result.ok) {
			throw new Error(result.error);
		}
		await this.loadSeasons(season.seasonName);

		setText(this.root, "app-message", `${teamId} was removed from ${season.seasonName}`);
	}

	private bindControls(): void {
		getSelect(this.root, "active-season").addEventListener("change", () => {
			void this.runAction(() => this.changeSeason());
		});

		getElement(this.root, "resume-match-button").addEventListener("click", () => {
			const match = this.pendingMatch();
			if (match !== undefined) {
				void this.runAction(() => this.openMatch(match));
			}
		});
		for (const id of ["home-team", "away-team"]) {
			getSelect(this.root, id).addEventListener("change", () => this.updateStartButton());
		}

		getElement(this.root, "start-match-form").addEventListener("submit", (event) => {
			event.preventDefault();
			void this.runAction(() => this.startMatch());
		});
	}

	private async loadSeasons(preferredName?: string): Promise<void> {
		const menu = getSelect(this.root, "active-season");
		const previous = preferredName ?? (menu.value || STARTER_SEASON);
		this.seasons = await availableSeasons(this.api);
		this.seasonsPanel.render(this.seasons);
		fillSelect(
			this.root,
			"active-season",
			this.seasons.map((season) => ({ value: season.seasonName, label: season.seasonName })),
			"Choose a season in Manage seasons",
		);
		if (this.seasons.some((season) => season.seasonName === previous)) {
			menu.value = previous;
		}
		await this.selectSeason();
	}

	private currentSeason(): SeasonData | undefined {
		const name = getSelect(this.root, "active-season").value;
		return this.seasons.find((season) => season.seasonName === name);
	}

	private async changeSeason(): Promise<void> {
		this.currentGame = undefined;
		this.navigation.show("dashboard");
		await this.selectSeason();
	}

	private async selectSeason(): Promise<void> {
		const season = this.currentSeason();
		const ids = new Set(season?.teams.map((team) => team.id) ?? []);
		const teams = this.catalog.filter((team) => ids.has(team.id));

		this.showSeasonTeams(teams);
		this.teamsPage.render(season, this.catalog);
		this.matchesPage.render(season);
		this.showResumeMatch();
		this.dashboardPage.render(undefined, teams);
		this.tablePage.render([]);
		this.teamDetailsPage.render(undefined, []);

		setText(this.root, "sidebar-season-name", season === undefined ? "No season selected" : season.seasonName);

		if (season === undefined) {
			return;
		}

		const [dashboard, table] = await Promise.all([
			this.api.dashboard(season.seasonName),
			this.api.table(season.seasonName),
		]);

		if (!dashboard.ok) {
			throw new Error(dashboard.error);
		}

		if (!table.ok) {
			throw new Error(table.error);
		}

		this.dashboardPage.render(dashboard.value, teams);
		this.tablePage.render(table.value);
		this.teamDetailsPage.render(season, table.value);
	}

	private showSeasonTeams(teams: readonly TeamData[]): void {
		fillTeamMenus(this.root, "home-team", "away-team", teams);
		this.updateStartButton();
	}

	private pendingMatch(): MatchData | undefined {
		return this.currentSeason()
			?.matches.filter((match) => match.status !== "completed" && match.gameId !== undefined)
			.sort((left, right) => right.date.localeCompare(left.date))[0];
	}

	private showResumeMatch(): void {
		const match = this.pendingMatch();
		getElement(this.root, "resume-match").hidden = match === undefined;
		const season = this.currentSeason();
		if (match !== undefined && season !== undefined) {
			setText(this.root, "resume-match-label", matchText(match, season.teams));
		}
	}

	private updateStartButton(): void {
		const season = this.currentSeason();
		const home = getSelect(this.root, "home-team").value;
		const away = getSelect(this.root, "away-team").value;
		const valid =
			season !== undefined &&
			home !== away &&
			season.teams.some((team) => team.id === home) &&
			season.teams.some((team) => team.id === away);

		getElement(this.root, "start-match-button").toggleAttribute("disabled", !valid);
	}

	private async startMatch(): Promise<void> {
		const season = this.currentSeason();
		const homeTeamId = getSelect(this.root, "home-team").value;
		const awayTeamId = getSelect(this.root, "away-team").value;

		if (season === undefined) {
			throw new Error("Select a season first.");
		}

		if (homeTeamId === awayTeamId) {
			throw new Error("Choose two different teams.");
		}

		const result = await this.api.startGame({
			seasonName: season.seasonName,
			homeTeamId,
			awayTeamId,
		});

		if (!result.ok) {
			throw new Error(result.error);
		}

		await this.receiveGame(result.value);
		if (result.value.status === "playing") {
			await this.loadSeasons(season.seasonName);
		}
	}

	private async openMatch(match: MatchData): Promise<void> {
		const season = this.currentSeason();
		if (season === undefined) {
			throw new Error("Select a season first.");
		}
		if (match.gameId !== undefined) {
			const result = await this.api.game(match.gameId);
			if (!result.ok) {
				throw new Error(result.error);
			}
			await this.receiveGame(result.value);
		} else if (match.status === "completed") {
			this.resultPage.renderRecorded(match, season.teams);
			this.navigation.show("match-result");
		} else {
			const result = await this.api.startGame({
				seasonName: season.seasonName,
				homeTeamId: match.homeTeamId,
				awayTeamId: match.awayTeamId,
				date: match.date,
			});
			if (!result.ok) {
				throw new Error(result.error);
			}
			await this.receiveGame(result.value);
			await this.loadSeasons(season.seasonName);
		}
	}

	private async choose(choiceId: string): Promise<void> {
		const game = this.currentGame;

		if (game === undefined || game.status !== "playing") {
			throw new Error("Start a match before choosing a tactic.");
		}

		const result = await this.api.choose(game.id, game.turn, choiceId);

		if (!result.ok) {
			const latest = await this.api.game(game.id);

			if (latest.ok) {
				await this.receiveGame(latest.value);
			}

			throw new Error(result.error);
		}

		await this.receiveGame(result.value);
	}

	private async receiveGame(game: GameView): Promise<void> {
		this.showGame(game);

		if (game.status === "completed") {
			await this.loadSeasons();
		}
	}

	private showGame(game: GameView): void {
		const season = this.seasons.find((entry) => entry.seasonName === game.seasonName);

		if (season === undefined) {
			throw new Error("The match's season is not available.");
		}

		this.currentGame = game;

		if (game.status === "completed") {
			this.resultPage.render(game, season.teams);
			this.navigation.show("match-result");
			return;
		}

		this.playMatchPage.render(game, season.teams);
		this.navigation.show("play-match");
	}

	private async openSeason(seasonName: string): Promise<void> {
		const existing = this.seasons.find((season) => season.seasonName === seasonName);
		if (existing === undefined) {
			// Start new seasons with seven catalogue clubs; the remaining club can be added by ID.
			const result = await this.api.createSeason(seasonName, this.catalog.slice(0, 7));
			if (!result.ok) {
				throw new Error(result.error);
			}
		}
		this.currentGame = undefined;
		await this.loadSeasons(seasonName);
		this.navigation.show("teams");
		setText(this.root, "app-message", `Managing teams for "${seasonName}".`);
	}

	private async addTeam(teamId: string): Promise<void> {
		const season = this.currentSeason();
		if (season === undefined) {
			throw new Error("Select a season first.");
		}
		const result = await this.api.addTeam(season.seasonName, teamId);
		if (!result.ok) {
			throw new Error(result.error);
		}
		await this.loadSeasons(season.seasonName);
		setText(this.root, "app-message", result.value.name + " was added to the season.");
	}

	private async recordMatch(match: MatchData): Promise<void> {
		const season = this.currentSeason();
		if (season === undefined) {
			throw new Error("Select a season first.");
		}
		const result = await this.api.recordMatch(season.seasonName, match);
		if (!result.ok) {
			throw new Error(result.error);
		}
		this.matchesPage.clearForm();
		await this.loadSeasons(season.seasonName);
		setText(this.root, "app-message", match.status === "completed" ? "Result saved." : "Fixture scheduled.");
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
}
