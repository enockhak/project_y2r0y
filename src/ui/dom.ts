export type SelectItem = { value: string; label: string };

export function getInput(root: Document, id: string): HTMLInputElement {
	const found = getElement(root, id);
	if (!(found instanceof HTMLInputElement)) {
		throw new Error("#" + id + " must be an input element.");
	}
	return found;
}

export function getForm(root: Document, id: string): HTMLFormElement {
	const found = getElement(root, id);
	if (!(found instanceof HTMLFormElement)) {
		throw new Error("#" + id + " must be a form element.");
	}
	return found;
}

export function getElement(root: Document, id: string): HTMLElement {
	const found = root.getElementById(id);

	if (found === null) {
		throw new Error(`Missing HTML element: #${id}`);
	}

	return found;
}

export function getSelect(root: Document, id: string): HTMLSelectElement {
	const found = getElement(root, id);

	if (!(found instanceof HTMLSelectElement)) {
		throw new Error(`#${id} must be a select element.`);
	}

	return found;
}

export function setText(root: Document, id: string, text: string): void {
	getElement(root, id).textContent = text;
}

export function setLines(root: Document, id: string, values: readonly string[], emptyText: string): void {
	const container = getElement(root, id);
	container.replaceChildren();

	if (values.length === 0) {
		container.textContent = emptyText;
		return;
	}

	for (const value of values) {
		const paragraph = root.createElement("p");
		paragraph.textContent = value;
		container.append(paragraph);
	}
}

export function fillSelect(root: Document, id: string, items: readonly SelectItem[], placeholder: string): void {
	const menu = getSelect(root, id);
	const previousValue = menu.value;

	menu.replaceChildren();

	if (items.length === 0) {
		const option = root.createElement("option");
		option.value = "";
		option.textContent = placeholder;

		menu.append(option);
		menu.disabled = true;
		return;
	}

	for (const item of items) {
		const option = root.createElement("option");
		option.value = item.value;
		option.textContent = item.label;
		menu.append(option);
	}

	menu.disabled = false;

	const previousItem = items.find((entry) => entry.value === previousValue);

	if (previousItem !== undefined) {
		menu.value = previousValue;
	}
}
