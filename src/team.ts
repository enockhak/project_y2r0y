import type { Result } from "./result";

export type Team = {
    id: string;
    name: string;
    city: string;

}

export function makeTeam (id: string, name: string, city: string): Result <Team, string> {
    if (id === "" || name === "" || city === "") {
        return {
            ok: false, error: "Invalid team data"
        }
    }
    return {
        ok: true,
        value: {
            id,
            name,
            city
        }
    };
}