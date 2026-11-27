import { SEASON_NAMES } from "../client/starterSeason";
import type { SeasonData } from "../client/types";
import { getElement, setText } from "./dom";

export class SeasonsPanel {
	private readonly root: Document;

	public constructor(root: Document, onSelect: (seasonName: string) => void) {
		this.root = root;
		for (const name of SEASON_NAMES) {
			const button = getElement(root, `select-season-${name}`);
			button.addEventListener("click", () => onSelect(name));
		}
	}

	public render(seasons: readonly SeasonData[]): void {
		const message =
			seasons.length === 0
				? "Choose a season to get started."
				: "Choose a season to create it or open its saved teams and results.";
		setText(this.root, "season-selection-note", message);
	}
}
