import { showDashboardPage,showTeamsPage, } from "./ui/app";

// import { } from "./client/Api";

// /**
//  * NOTE: You will not need to modify this file.
//  *
//  * The browser entry point: the one place the real page meets the real `fetch`, wrapped in an
//  * HttpTideApi. `pnpm tsx src/start.ts` bundles this file and everything it imports into
//  * public/app.js, which public/index.html loads. Tests never run this; they call `wire`
//  * themselves with a FakeTideApi.
//  */
// wire(document, new HttpTideApi((url: string, init?: RequestInit): Promise<Response> => fetch(url, init))).catch(
// 	(error: unknown): void => {
// 		document.body.textContent = "The dashboard could not start: " + String(error);
// 	},
// );

const heading = document.getElementById("page-title");

if (heading !== null) {
	heading.textContent = "EPL Tourneying";
}
const teamsButton = document.querySelector<HTMLButtonElement>('[data-page="teams"]');
if (teamsButton !== null) {
	teamsButton.addEventListener("click", () => {
		if (heading !== null) {
			heading.textContent = "Teams";
		}
		showTeamsPage();
const previousButton = document.querySelector('[aria-current="page"]');

if (previousButton !== null) {
    previousButton.removeAttribute("aria-current");
}

teamsButton.setAttribute("aria-current", "page");


	});
}

const dashboardButton = document.querySelector<HTMLButtonElement>('[data-page="dashboard"]');

if (dashboardButton !== null) {
	dashboardButton.addEventListener("click", () => {
		if (heading !== null) {
			heading.textContent = "Dashboard";
		}
		showDashboardPage();
	});
}
