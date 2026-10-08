import type { Result } from "./result";

export type Team = {
	id: string;
	name: string;
	city: string;
};
/**
 * Creates a new team with the specified ID, name, and city.
 * Invariant
 * - The ID must be a non-empty string.
 * - The name must be a non-empty string.
 * - The city must be a non-empty string.
 * Precondition
 * -none
 * Postcondition
 * - The returned team has the specified ID, name, and city.
 * @param id 
 * @param name 
 * @param city 
 * @returns Team
 */
export function makeTeam(id: string, name: string, city: string): Result<Team, string> {
	if (id === "" || name === "" || city === "") {
		return {
			ok: false,
			error: "Invalid team data",
		};
	}
	return {
		ok: true,
		value: {
			id,
			name,
			city,
		},
	};
}
