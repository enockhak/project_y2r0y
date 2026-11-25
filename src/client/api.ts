
import { z } from "zod";

import type { Result } from "../result";

import type { DashboardData, GameView, MatchData, SeasonData, StandingData, 
    StartGameInput, TeamData,} from "./types";

import { checked, dashboardSchema, gameSchema, matchSchema, seasonSchema, seasonsSchema, 
    standingsSchema, teamSchema,} from "./validate";

    export type FixtureInput = { homeTeamId: string, awayTeamId:string, date:string, };

//what UI will be able to do

export interface EplApi {

    listSeasons(): Promise<Result<SeasonData[], string>>;
    createSeason(seasonName:string, teams:TeamData[]):Promise<Result<SeasonData[], string>>;
    addTeam(seasonName:string, team:TeamData):Promise<Result<TeamData, string>>;
    schedule(seasonName:string, fixture: FixtureInput):Promise<Result<MatchData, string>>;
    table(seasonName:string):Promise<Result<DashboardData, string>>;
    startGame(input:StartGameInput):Promise<Result<GameView, string>>;
    game(gameId:string): Promise<Result<GameView, string>>;

     choose(gameId:string, turn:number, choiceId:string,): Promise<Result<GameView, string>>;

}

const errorSchema = z.object({ error: z.string().min(1)})

