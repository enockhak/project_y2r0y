import { HttpEplApi } from "./client/api";
import { App } from "./ui/app";

function startApp(): void {
	const api = new HttpEplApi();
	const app = new App(document, api);

	void app.start();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", startApp, { once: true });
} else {
	startApp();
}
