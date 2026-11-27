import type { TeamData } from "../client/types";
import { fillSelect, getSelect } from "./dom";

export function fillTeamMenus(root: Document, homeId: string, awayId: string, teams: readonly TeamData[]): void {
	const items = teams.map((team) => ({ value: team.id, label: team.name }));
	fillSelect(root, homeId, items, "Select a season first");
	fillSelect(root, awayId, items, "Select a season first");
	const home = getSelect(root, homeId);
	const away = getSelect(root, awayId);
	if (home.value === away.value) {
		const other = teams.find((team) => team.id !== home.value);
		if (other !== undefined) {
			away.value = other.id;
		}
	}
}
