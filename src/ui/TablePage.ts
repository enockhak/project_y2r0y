import type { StandingData } from "../client/types";
import { standingCells } from "../view/standings";

export class TablePage {
	private readonly root: Document;

	public constructor(root: Document) {
		this.root = root;
	}

	public render(rows: readonly StandingData[]): void {
		const tableBody = this.root.getElementById("standings-body");

		const emptyMessage = this.root.getElementById("standings-empty");

		if (tableBody === null || emptyMessage === null) {
			throw new Error("Missing standings-body or standings-empty in HTML.");
		}

		tableBody.replaceChildren();
		emptyMessage.hidden = rows.length > 0;

		for (const [index, row] of rows.entries()) {
			const tableRow = this.root.createElement("tr");
			const cells = standingCells(row, index + 1);

			for (const cellText of cells) {
				const cell = this.root.createElement("td");
				cell.textContent = cellText;
				tableRow.append(cell);
			}

			tableBody.append(tableRow);
		}
	}
}
