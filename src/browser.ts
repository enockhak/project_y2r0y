import { HttpEplApi } from "./client/api";
import type { TeamData } from "./client/types";
import { App } from "./ui/app";

const starterTeams: TeamData[] = [
	{ id: "ARS", name: "Arsenal", city: "London" },
	{ id: "CHE", name: "Chelsea", city: "London" },
	{ id: "LIV", name: "Liverpool", city: "Liverpool" },
	{ id: "MCI", name: "Manchester City", city: "Manchester" },
];

function startApp(): void {
	const api = new HttpEplApi();
	const app = new App(document, api, starterTeams);

	void app.start();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", startApp, { once: true });
} else {
	startApp();
}
