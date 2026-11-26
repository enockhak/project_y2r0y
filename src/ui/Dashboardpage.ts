import type { DashboardData, TeamData } from "../client/types";
import { matchText } from "../view/matches";
import { setLines } from "./dom";

export class DashboardPage {
	private readonly root: Document;

	public constructor(root: Document) {
		this.root = root;
	}

	public render(dashboard: DashboardData | undefined, teams: readonly TeamData[]): void {
		if (dashboard === undefined) {
			for (const id of ["dashboard-standings", "dashboard-results", "dashboard-fixtures"]) {
				setLines(this.root, id, [], "Select a season to view its dashboard.");
			}

			return;
		}

		const leaders = dashboard.leaders.map((row, index) => `${index + 1}. ${row.team.name} — ${row.points} points`);

		const results = dashboard.recentResults.map((match) => matchText(match, teams));

		const fixtures = dashboard.upcomingFixtures.map((match) => matchText(match, teams));

		setLines(this.root, "dashboard-standings", leaders, "No standings available.");

		setLines(this.root, "dashboard-results", results, "No completed matches yet.");

		setLines(this.root, "dashboard-fixtures", fixtures, "No upcoming fixtures.");
	}
}
