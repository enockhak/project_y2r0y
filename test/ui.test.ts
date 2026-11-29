// @vitest-environment jsdom
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { waitFor } from "@testing-library/dom";
import { afterEach, beforeEach, expect, test } from "vitest";
import { HttpEplApi } from "../src/client/api";
import { STARTER_SEASON } from "../src/client/starterSeason";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { type AppService, startService } from "../src/server/service";
import { Team } from "../src/team";
import { App } from "../src/ui/app";
import { getElement, getForm, getInput, getSelect } from "../src/ui/dom";

let directory: string;
let savePath: string;
let service: AppService;
let html: string;
let api: HttpEplApi;

// Only the transport is injected: the real routes, validation, scoring and saving all run.
const fetcher: typeof fetch = async (
	input: Parameters<typeof fetch>[0],
	init?: Parameters<typeof fetch>[1],
): Promise<Response> => {
	const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
	const body: unknown = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
	const method = init?.method ?? "GET";
	if (method !== "GET" && method !== "POST" && method !== "DELETE") {
		throw new Error("Unexpected test request method: " + method);
	}
	const response = await dispatch(routes, service, method, url, body);
	return new Response(JSON.stringify(response.body), {
		status: response.status,
		headers: { "Content-Type": "application/json" },
	});
};

async function mount(): Promise<void> {
	document.body.innerHTML = new DOMParser().parseFromString(html, "text/html").body.innerHTML;
	await new App(document, api).start();
}

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), "epl-ui-"));
	savePath = join(directory, "saved.json");
	service = await startService(savePath);
	html = await readFile("public/index.html", "utf8");
	api = new HttpEplApi(fetcher);
	await mount();
	getElement(document, `select-season-${STARTER_SEASON}`).click();
	await idle();
});

afterEach(async () => {
	document.body.replaceChildren();
	await rm(directory, { recursive: true, force: true });
});

function select(id: string, value: string): void {
	const menu = getSelect(document, id);
	menu.value = value;
	menu.dispatchEvent(new Event("change", { bubbles: true }));
}

function enter(id: string, value: string): void {
	const input = getInput(document, id);
	input.value = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function idle(): Promise<void> {
	await waitFor(() => expect(getElement(document, "app").inert).toBe(false));
}

async function submit(id: string): Promise<void> {
	getForm(document, id).dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
	await idle();
}

async function startMatch(): Promise<void> {
	select("home-team", "ARS");
	select("away-team", "LIV");
	expect(getElement(document, "start-match-button").hasAttribute("disabled")).toBe(false);
	await submit("start-match-form");
	expect(getElement(document, "play-match-page").hidden).toBe(false);
}

async function choose(id: string): Promise<void> {
	expect(getElement(document, "player-handoff").hidden).toBe(false);
	getElement(document, "ready-button").click();
	expect(getElement(document, "round-content").hidden).toBe(false);
	const input = getElement(document, "scenario-choices").querySelector<HTMLInputElement>('input[value="' + id + '"]');
	if (input === null) {
		throw new Error("Expected scenario choice: " + id);
	}
	input.click();
	expect(getElement(document, "submit-choice-button").hasAttribute("disabled")).toBe(false);
	await submit("choice-form");
}

async function record(date: string, home?: number, away?: number): Promise<void> {
	select("fixture-home-team", "ARS");
	select("fixture-away-team", "LIV");
	enter("fixture-date", date);
	select("fixture-status", home === undefined ? "scheduled" : "completed");
	if (home !== undefined && away !== undefined) {
		enter("fixture-home-rating", String(home));
		enter("fixture-away-rating", String(away));
	}
	expect(getElement(document, "schedule-match-button").hasAttribute("disabled")).toBe(false);
	await submit("schedule-match-form");
	expect(getElement(document, "app-error").hidden).toBe(true);
}

test("choosing a preset saves its teams and enables only different match teams", async () => {
	expect(getSelect(document, "active-season").value).toBe(STARTER_SEASON);
	expect(getSelect(document, "home-team").options).toHaveLength(7);
	expect(getElement(document, "start-match-button").hasAttribute("disabled")).toBe(false);
	select("away-team", "ARS");
	expect(getElement(document, "start-match-button").hasAttribute("disabled")).toBe(true);
	const restored = await startService(savePath);
	expect(restored.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(7);
});

test("catalogue ID selection previews the team, adds it only to the chosen season and saves it", async () => {
	getElement(document, "select-season-2025-26").click();
	await idle();
	expect(getSelect(document, "active-season").value).toBe("2025-26");
	expect(document.getElementById("create-team-form")).toBeNull();
	select("existing-team", "NEW");
	expect(getElement(document, "selected-team-name").textContent).toBe("Newcastle United");
	expect(getElement(document, "selected-team-city").textContent).toBe("Newcastle upon Tyne");
	expect(getElement(document, "selected-team-id").textContent).toBe("Team ID: NEW");
	await submit("add-existing-team-form");
	expect(getElement(document, "teams-list").textContent).toContain("Newcastle United");
	expect(service.league.getSeason("2025-26")?.getTeams()).toHaveLength(8);
	expect(Array.from(getSelect(document, "existing-team").options).some((option) => option.value === "NEW")).toBe(true);
	const duplicate = await api.addTeam("2025-26", "NEW");
	expect(duplicate.ok).toBe(false);
	expect(service.league.getSeason("2025-26")?.getTeams()).toHaveLength(8);
	select("active-season", "2026-27");
	await idle();
	expect(getElement(document, "teams-list").textContent).not.toContain("Newcastle United");
	select("existing-team", "NEW");
	await submit("add-existing-team-form");
	const restored = await startService(savePath);
	expect(restored.league.getSeason("2025-26")?.getTeams()).toHaveLength(8);
	expect(restored.league.getSeason("2026-27")?.getTeams()).toHaveLength(8);
});

test("six real tactical choices show both ratings, explanations, updated table and saved result", async () => {
	await startMatch();
	expect(getElement(document, "choice-fieldset").hasAttribute("disabled")).toBe(true);
	await choose("compact");
	await choose("press");
	await choose("wide");
	await choose("middle");
	await choose("overload");
	await choose("wait");
	expect(getElement(document, "match-result-page").hidden).toBe(false);
	expect(getElement(document, "result-home-rating").textContent).toMatch(/24\s*\/\s*30/);
	expect(getElement(document, "result-away-rating").textContent).toMatch(/8\s*\/\s*30/);
	expect(getElement(document, "decision-review").children).toHaveLength(6);
	const firstRow = getElement(document, "standings-body").querySelector("tr");
	expect(firstRow?.lastElementChild?.textContent).toBe("3");
	service = await startService(savePath);
	await mount();
	expect(getElement(document, "dashboard-results").textContent).toContain("24");
});

test("an unfinished game can be reopened after server and page restart at the correct coach", async () => {
	await startMatch();
	await choose("compact");
	service = await startService(savePath);
	await mount();
	expect(getElement(document, "resume-match").hidden).toBe(false);
	getElement(document, "resume-match-button").click();
	await idle();
	expect(getElement(document, "play-match-page").hidden).toBe(false);
	expect(getElement(document, "handoff-heading").textContent).toContain("Coach 2");
	expect(getElement(document, "round-progress").textContent).toContain("Round 1");
});

test("scheduled fixtures are sorted, filtered and playable without creating a second fixture", async () => {
	await record("2026-12-10");
	await record("2026-12-05");
	const rows = getElement(document, "matches-list").querySelectorAll(".match-row");
	expect(rows[0]?.textContent).toContain("2026-12-05");
	select("match-filter", "completed");
	expect(getElement(document, "matches-list").textContent).toContain("No matches");
	select("match-filter", "scheduled");
	getElement(document, "matches-list").querySelector<HTMLButtonElement>("button")?.click();
	await idle();
	expect(getElement(document, "play-match-page").hidden).toBe(false);
	expect(service.league.getSeason(STARTER_SEASON)?.getMatches()).toHaveLength(2);
	expect(getElement(document, "matches-list").textContent).toContain("Resume match");
});

test("recorded results produce real statistics and latest-three/latest-five form and can be viewed", async () => {
	await record("2026-10-01", 2, 1);
	await record("2026-10-02", 0, 1);
	await record("2026-10-03", 1, 1);
	await record("2026-10-04", 3, 0);
	await record("2026-10-05", 0, 2);
	select("details-team", "ARS");
	expect(getElement(document, "team-played").textContent).toBe("5");
	expect(getElement(document, "team-points").textContent).toBe("7");
	expect(getElement(document, "team-recent-results").children).toHaveLength(3);
	expect(getElement(document, "team-form").textContent).toBe("L W D");
	select("recent-match-limit", "5");
	expect(getElement(document, "team-recent-results").children).toHaveLength(5);
	expect(getElement(document, "team-form").textContent).toBe("L W D L W");
	select("match-filter", "completed");
	getElement(document, "matches-list").querySelector<HTMLButtonElement>("button")?.click();
	await idle();
	expect(getElement(document, "result-outcome").textContent).toBe("Recorded match result");
	expect(getElement(document, "decision-review").textContent).toContain("No tactical decision review");
});

test("failed saving shows an error, restores interaction and leaves the collection unchanged", async () => {
	const blocked = join(directory, "blocked");
	await mkdir(blocked);
	service.savePath = blocked;
	select("existing-team", "NEW");
	await submit("add-existing-team-form");
	expect(getElement(document, "app-error").hidden).toBe(false);
	expect(getElement(document, "app").inert).toBe(false);
	expect(service.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(7);
});

test("an empty app opens the two-choice menu without creating records, and repeated choices reuse saved data", async () => {
	service = await startService(join(directory, "fresh.json"));
	await mount();
	expect(service.league.getSeasons()).toHaveLength(0);
	expect(getElement(document, "seasons-page").hidden).toBe(false);
	expect(getSelect(document, "active-season").disabled).toBe(true);
	expect(document.getElementById("new-season-name")).toBeNull();
	expect(document.querySelectorAll(".season-options button")).toHaveLength(2);
	getElement(document, "select-season-2025-26").click();
	await idle();
	expect(getElement(document, "teams-page").hidden).toBe(false);
	expect(getSelect(document, "active-season").value).toBe("2025-26");
	expect(getElement(document, "start-match-button").hasAttribute("disabled")).toBe(false);
	select("existing-team", "NEW");
	await submit("add-existing-team-form");
	getElement(document, "select-season-2025-26").click();
	await idle();
	expect(service.league.getSeasons()).toHaveLength(1);
	expect(service.league.getSeason("2025-26")?.getTeams()).toHaveLength(8);
	expect(getElement(document, "app-error").hidden).toBe(true);
	getElement(document, "select-season-2026-27").click();
	await idle();
	expect(getSelect(document, "active-season").value).toBe("2026-27");
	expect(service.league.getSeason("2026-27")?.getTeams()).toHaveLength(7);
	expect(service.league.getSeasons()).toHaveLength(2);
});

test("changing an ID changes the preview and an unavailable ID cannot be submitted", async () => {
	select("existing-team", "TOT");
	expect(getElement(document, "selected-team-name").textContent).toBe("Tottenham Hotspur");
	select("existing-team", "EVE");
	expect(getElement(document, "selected-team-name").textContent).toBe("Everton");
	expect(getElement(document, "selected-team-city").textContent).toBe("Liverpool");
	select("existing-team", "UNWANTED");
	expect(getElement(document, "selected-team-preview").hidden).toBe(true);
	expect(getElement(document, "add-existing-team-button").hasAttribute("disabled")).toBe(true);
	await submit("add-existing-team-form");
	expect(service.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(7);
});

test("earlier custom records stay stored but cannot supply menu options or catalogue cards", async () => {
	const season = service.league.getSeason(STARTER_SEASON);
	expect(season?.addTeam(new Team("UNWANTED", "Random club", "Random city")).ok).toBe(true);
	await mount();
	expect(getElement(document, "teams-list").textContent).not.toContain("Random club");
	expect(Array.from(getSelect(document, "existing-team").options).some((option) => option.value === "UNWANTED")).toBe(
		false,
	);
	expect(Array.from(getSelect(document, "home-team").options).some((option) => option.value === "UNWANTED")).toBe(
		false,
	);
	select("existing-team", "NEW");
	await submit("add-existing-team-form");
	const restored = await startService(savePath);
	expect(
		restored.league
			.getSeason(STARTER_SEASON)
			?.getTeams()
			.some((team) => team.getId() === "UNWANTED"),
	).toBe(true);
});

test("all eight catalogue IDs stay selectable and an enrolled team shows the duplicate error", async () => {
	const added = await api.addTeam(STARTER_SEASON, "NEW");
	expect(added.ok).toBe(true);
	await mount();
	expect(getSelect(document, "existing-team").options).toHaveLength(8);
	expect(getSelect(document, "existing-team").disabled).toBe(false);
	expect(getElement(document, "selected-team-preview").hidden).toBe(false);
	expect(getElement(document, "add-existing-team-button").hasAttribute("disabled")).toBe(false);
	select("existing-team", "ARS");
	await submit("add-existing-team-form");
	expect(getElement(document, "app-error").hidden).toBe(false);
	expect(getElement(document, "app-error").textContent).toBe("A team with that ID already exists in this season");
	expect(service.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(8);
	const restored = await startService(savePath);
	expect(restored.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(8);
});

test("removal wiring removes, persists, refreshes menus and supports adding again", async () => {
	const button = document.querySelector<HTMLButtonElement>('button[aria-label="Remove Arsenal from season"]');
	if (button === null) throw new Error("Missing Arsenal remove button");
	button.click();
	await idle();
	expect(getElement(document, "app-error").hidden).toBe(true);
	expect(getElement(document, "teams-list").textContent).not.toContain("Arsenal");
	expect(Array.from(getSelect(document, "home-team").options).some((option) => option.value === "ARS")).toBe(false);
	expect(Array.from(getSelect(document, "existing-team").options).some((option) => option.value === "ARS")).toBe(true);
	service = await startService(savePath);
	await mount();
	expect(getElement(document, "teams-list").textContent).not.toContain("Arsenal");
	select("existing-team", "ARS");
	await submit("add-existing-team-form");
	expect(getElement(document, "app-error").hidden).toBe(true);
	expect(getElement(document, "teams-list").textContent).toContain("Arsenal");
});

test("removal wiring displays fixture rejection and preserves cards", async () => {
	await record("2026-12-01");
	const button = document.querySelector<HTMLButtonElement>('button[aria-label="Remove Arsenal from season"]');
	if (button === null) throw new Error("Missing Arsenal remove button");
	button.click();
	await idle();
	expect(getElement(document, "app-error").hidden).toBe(false);
	expect(getElement(document, "app-error").textContent).toBe("Cannot remove a team with existing fixtures or results.");
	expect(getElement(document, "teams-list").textContent).toContain("Arsenal");
	const restored = await startService(savePath);
	expect(
		restored.league
			.getSeason(STARTER_SEASON)
			?.getTeams()
			.some((team) => team.getId() === "ARS"),
	).toBe(true);
});

test("removal wiring displays minimum team rejection", async () => {
	const season = service.league.getSeason(STARTER_SEASON);
	if (season === undefined) throw new Error("Missing season");
	const removed = await Promise.all(
		season
			.getTeams()
			.slice(2)
			.map((team) => api.removeTeam(STARTER_SEASON, team.getId())),
	);
	expect(removed.every((result) => result.ok)).toBe(true);
	await mount();
	const button = document.querySelector<HTMLButtonElement>('button[aria-label="Remove Arsenal from season"]');
	if (button === null) throw new Error("Missing Arsenal remove button");
	button.click();
	await idle();
	expect(getElement(document, "app-error").textContent).toBe("A season must have at least two teams");
	expect(service.league.getSeason(STARTER_SEASON)?.getTeams()).toHaveLength(2);
});

test("removal wiring changes only the selected season", async () => {
	getElement(document, "select-season-2025-26").click();
	await idle();
	const button = document.querySelector<HTMLButtonElement>('button[aria-label="Remove Arsenal from season"]');
	if (button === null) throw new Error("Missing Arsenal remove button");
	button.click();
	await idle();
	const restored = await startService(savePath);
	expect(
		restored.league
			.getSeason("2025-26")
			?.getTeams()
			.some((team) => team.getId() === "ARS"),
	).toBe(false);
	expect(
		restored.league
			.getSeason("2026-27")
			?.getTeams()
			.some((team) => team.getId() === "ARS"),
	).toBe(true);
});

test("failed removal saving keeps the card and saved team, and another attempt can succeed", async () => {
	const blocked = join(directory, "blocked-removal");
	await mkdir(blocked);
	service.savePath = blocked;
	const button = document.querySelector<HTMLButtonElement>('button[aria-label="Remove Arsenal from season"]');
	if (button === null) throw new Error("Missing Arsenal remove button");
	button.click();
	await idle();
	expect(getElement(document, "app-error").hidden).toBe(false);
	expect(getElement(document, "app").inert).toBe(false);
	expect(getElement(document, "teams-list").textContent).toContain("Arsenal");
	const restored = await startService(savePath);
	expect(
		restored.league
			.getSeason(STARTER_SEASON)
			?.getTeams()
			.some((team) => team.getId() === "ARS"),
	).toBe(true);
	service.savePath = savePath;
	button.click();
	await idle();
	expect(getElement(document, "app-error").hidden).toBe(true);
	expect(getElement(document, "teams-list").textContent).not.toContain("Arsenal");
});
