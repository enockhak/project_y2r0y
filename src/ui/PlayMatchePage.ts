import type { GameView, ScenarioView, TeamData } from "../client/types";
import { teamName } from "../view/matches";
import { getElement, setText } from "./dom";

type ChoiceHandler = (choiceId: string) => void;

export class PlayMatchPage {
	private readonly root: Document;
	private readonly onChoose: ChoiceHandler;
	private game?: GameView;

	public constructor(root: Document, onChoose: ChoiceHandler) {
		this.root = root;
		this.onChoose = onChoose;

		getElement(root, "ready-button").addEventListener("click", (event) => {
			event.preventDefault();
			this.showRound();
		});

		getElement(root, "scenario-choices").addEventListener("change", () => this.updateSubmitButton());

		getElement(root, "choice-form").addEventListener("submit", (event) => {
			event.preventDefault();
			this.submitChoice();
		});
	}

	public render(game: GameView, teams: readonly TeamData[]): void {
		if (game.status !== "playing" || game.scenario === undefined) {
			throw new Error("A playing game must have a scenario.");
		}

		this.game = game;
		const homeName = teamName(teams, game.homeTeamId);
		const awayName = teamName(teams, game.awayTeamId);
		const coach = `Coach ${game.player + 1}`;
		const name = game.player === 0 ? homeName : awayName;

		setText(this.root, "playing-match-label", `${homeName} vs ${awayName}`);
		setText(this.root, "handoff-heading", `${coach} — ${name}`);
		setText(
			this.root,
			"handoff-description",
			`Round ${game.round} of 3. Pass the screen to ${coach}, then press Ready.`,
		);

		setText(this.root, "current-player", `${coach} — ${name}`);
		setText(this.root, "round-progress", `Round ${game.round} of 3`);
		setText(this.root, "scenario-title", game.scenario.title);
		setText(this.root, "scenario-description", game.scenario.description);
		this.renderChoices(game.scenario);

		getElement(this.root, "player-handoff").hidden = false;
		getElement(this.root, "round-content").hidden = true;
		getElement(this.root, "choice-fieldset").toggleAttribute("disabled", true);
		getElement(this.root, "submit-choice-button").toggleAttribute("disabled", true);
	}

	private showRound(): void {
		if (this.game === undefined || this.game.status !== "playing") {
			return;
		}

		getElement(this.root, "player-handoff").hidden = true;
		getElement(this.root, "round-content").hidden = false;
		getElement(this.root, "choice-fieldset").toggleAttribute("disabled", false);
		this.updateSubmitButton();
	}

	private renderChoices(scenario: ScenarioView): void {
		const container = getElement(this.root, "scenario-choices");
		container.replaceChildren();

		for (const choice of scenario.choices) {
			const input = this.root.createElement("input");
			input.type = "radio";
			input.name = "tactical-choice";
			input.value = choice.id;
			input.required = true;

			const label = this.root.createElement("label");
			label.append(input, this.root.createTextNode(` ${choice.text}`));

			container.append(label);
		}
	}

	private selectedChoice(): HTMLInputElement | undefined {
		const selected = getElement(this.root, "scenario-choices").querySelector('input[name="tactical-choice"]:checked');

		if (selected instanceof HTMLInputElement) {
			return selected;
		}

		return undefined;
	}

	private updateSubmitButton(): void {
		getElement(this.root, "submit-choice-button").toggleAttribute("disabled", this.selectedChoice() === undefined);
	}

	private submitChoice(): void {
		const selected = this.selectedChoice();

		if (this.game === undefined || this.game.status !== "playing" || selected === undefined) {
			return;
		}

		this.onChoose(selected.value);
	}
}
