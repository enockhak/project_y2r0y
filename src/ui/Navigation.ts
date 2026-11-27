import { setText } from "./dom";

export class Navigation {
	private readonly root: Document;

	public constructor(root: Document) {
		this.root = root;
	}

	public bind(): void {
		const controls = this.root.querySelectorAll("[data-page]");

		for (const control of controls) {
			control.addEventListener("click", (event) => {
				event.preventDefault();

				const pageName = control.getAttribute("data-page");

				if (pageName !== null) {
					this.show(pageName);
				}
			});
		}
	}

	public show(pageName: string): void {
		this.showScreen(pageName);
		this.highlightControls(pageName);

		const title = pageName
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");

		setText(this.root, "page-title", title);
	}

	private showScreen(pageName: string): void {
		const screens = this.root.querySelectorAll(".page[data-screen]");

		for (const screen of screens) {
			const selected = screen.getAttribute("data-screen") === pageName;

			screen.toggleAttribute("hidden", !selected);
			screen.classList.toggle("active", selected);
		}
	}

	private highlightControls(pageName: string): void {
		const controls = this.root.querySelectorAll("[data-page]");

		for (const control of controls) {
			const selected = control.getAttribute("data-page") === pageName;

			control.classList.toggle("active", selected);
			if (control.matches(".nav-button")) {
				if (selected) {
					control.setAttribute("aria-current", "page");
				} else {
					control.removeAttribute("aria-current");
				}
			}
		}
	}
}
