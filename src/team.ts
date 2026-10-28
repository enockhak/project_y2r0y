//import type { Result } from "./result";

export class Team  {
	private id: string;
	private name: string;
	private city: string;

	public constructor(id: string, name: string, city: string) {
        if (id === "" || name === "" || city === "") {
            throw new Error("Invalid team data");
        }
		this.id = id;
		this.name = name;
		this.city = city;
	}
    public getId():string {
        return this.id;
    }
     public getName():string {
        return this.name;
    }
     public getCity():string {
        return this.city;
    }
    public checkTeam(other: Team): boolean {
        if (this.id === other.getId()) {
        return true;
    } else {
        return false;
    }
}
}


// /**
//  * Creates a new team with the specified ID, name, and city.
//  * Invariant
//  * - The ID must be a non-empty string.
//  * - The name must be a non-empty string.
//  * - The city must be a non-empty string.
//  * Precondition
//  * -none
//  * Postcondition
//  * - The returned team has the specified ID, name, and city.
//  * @param id 
//  * @param name 
//  * @param city 
//  * @returns Team
//  */
// export function new Team(id: string, name: string, city: string): Result<Team, string> {
// 	if (id === "" || name === "" || city === "") {
// 		return {ok: false, error: "Invalid team data",};
// 	}
// 	return {ok: true, value: new Team(this.id, this.name, this.city),};
// }
