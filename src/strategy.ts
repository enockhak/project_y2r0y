import type {DecisionReview,GameResult, GameView} from './client/types';

export type Scenario = {
    title:string;
    description:string;
    choices: {
        id:string;
        text:string;
        rating:number;
        explanation:string;}[]
};

export type GameSave = {
    id:string;
    seasonName:string;
    homeTeamId:string;
    awayTeamId:string;
    date:string;
    choices:string[];

};

function validateScenario (scenarios: readonly Scenario[]):void{
    if (scenarios.length !== 3) {
        throw new Error ("A game requires three scenarios.");
    }
    for (const scenario of scenarios) {
        if (scenario.choices.length < 2) {
            throw new Error ("Each scenario needs at least two choices.")
        }
        const ids= new Set<string>()
        for(const choice of scenario.choices) {
            if (choice.id.trim() === "" || ids.has(choice.id)) {
                throw new Error ("choice IDs must be non-empty and uniqui.");
            }
            if (!Number.isInteger(choice.rating) || choice.rating < 0 || choice.rating > 10) {
                throw new Error ("Choice ratings must be integers from 0 to 10.");
            } 
            ids.add(choice.id)

        }
    }

}

export class TacticalGame {
    private readonly data:GameSave;
    private readonly scenarios: readonly Scenario[];

    public constructor (data:GameSave, scenarios: readonly Scenario[]) {
        validateScenario(scenarios)
        if ( 
            data.id.trim() === "" || 
            data.seasonName.trim() === "" ||
            data.homeTeamId.trim() === "" ||
            data.awayTeamId.trim() === "" ||
            data.homeTeamId.trim() === data.awayTeamId ||
            !Number.isFinite(Date.parse(data.date)) ||
            data.choices.length > 6) {
                throw new Error ("Invalid saved game save game.")
            };
            data.choices.forEach ((choiceId, turn) => {
                const scenario = scenarios[Math.floor(turn / 2)];
                if (!scenario.choices.some( (choice) => choice.id === choiceId)) {
                    throw new  Error ("invalid saved tactical choice");
                }
            });
            this.data = { ...data, choices:[...data.choices]

            };
            this.scenarios = scenarios.map((scenario) => ({...scenario, choices: scenario.choices.map((choice) =>({
                ...choice,
            }))}))
        }
        public save(): GameSave{
            return {
                ...this.data, choices: [...this.data.choices],
            };
        }

        public choose(choiceId:string):TacticalGame{
            const turn = this.data.choices.length;
            if (turn >= 6) {
                throw new Error ("This match is already completed");
            }
            const scenario = this.scenarios[Math.floor(turn / 2)];
            const available = scenario.choices.some((choice) => choice.id === choiceId);

            if (!available) {
                throw new Error ("Choose one of the available options");
            }
            return new TacticalGame({
                ...this.data, choices: [...this.data.choices, choiceId],}, this.scenarios)
        }
        private reviews():DecisionReview[] {
            return this.data.choices.map((choiceId, turn) => {
                const scenario = this.scenarios[Math.floor(turn / 2)];
                const choice = scenario.choices.find((entry) => entry.id === choiceId);
                if (choice === undefined) {
                    throw new Error ("The store choice is invalid");
                }
                return {
                    player: turn % 2,
                    round: Math.floor(turn / 2) + 1,
                    scenario:scenario.title,
                    choice: choice.text,
                    rating:choice.rating,
                    explanation:choice.explanation,
                };
            })
        }

        private result(): GameResult{
            const decisions = this.reviews();
            const total = (player:number): number => 
                decisions.filter((decision) => decision.player === player).reduce((sum, decision) => sum + decision.rating, 0);
            const homeRating = total(0);
            const awayRating = total(1);
            const outcome:GameResult["outcome"] = 
            homeRating > awayRating
            ? "home"
            :awayRating > homeRating
            ? "away"
            : "draw";

            return { 
                homeRating,
                awayRating,
                outcome,
                
                homePoints: outcome === "home" ? 3 : outcome === "draw" ? 1: 0,
                awayPoints: outcome === "away" ? 3 : outcome === "draw" ? 1: 0,
                decisions,
            }
        }

        public view(): GameView {
            const turn = this.data.choices.length;
            const base:GameView = {
                id:this.data.id,
                seasonName:this.data.seasonName,
                homeTeamId:this.data.homeTeamId,
                awayTeamId:this.data.awayTeamId,
                date:this.data.date,
                status: turn === 6 ? "completed" : "playing",
                turn,
                player: turn % 2,
                round: Math.min (3, Math.floor(turn /2) + 1),


            };
            if (turn === 6) {
                return {
                    ...base, result:this.result(),

                };
            }
            const scenario = this.scenarios [Math.floor(turn / 2)];
            return {
                ...base,
                scenario: {
                    title: scenario.title,
                    description:scenario.description,
                    choices:scenario.choices.map((choice) => ({
                        id:choice.id,
                        text:choice.text
                    }))
                }
            }
        }

}
