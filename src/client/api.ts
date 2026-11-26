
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

    createSeason(
        seasonName: string,
        teams: TeamData[],
    ): Promise<Result<SeasonData, string>>;

    addTeam(
        seasonName: string,
        team: TeamData,
    ): Promise<Result<TeamData, string>>;

    schedule(
        seasonName: string,
        fixture: FixtureInput,
    ): Promise<Result<MatchData, string>>;

    table(
        seasonName: string,
    ): Promise<Result<StandingData[], string>>;

    dashboard(
        seasonName: string,
    ): Promise<Result<DashboardData, string>>;

    startGame(
        input: StartGameInput,
    ): Promise<Result<GameView, string>>;

    game(
        gameId: string,
    ): Promise<Result<GameView, string>>;

    choose(
        gameId: string,
        turn: number,
        choiceId: string,
    ): Promise<Result<GameView, string>>;
}

const errorSchema = z.object({ error: z.string().min(1)});


export class HttpEplApi implements EplApi {

    private readonly fetcher: typeof fetch;

    public constructor (fetchFunction: typeof fetch = fetch.bind(globalThis)) {
        this.fetcher = fetchFunction;
    }

    public listSeasons(): Promise<Result<SeasonData[], string>> {
        return this.request("GET", "seasons", seasonsSchema);
    }

    public createSeason(
        seasonName: string,
        teams: TeamData[],
    ): Promise<Result<SeasonData, string>> {
        return this.request(
            "POST",
            "seasons",
            seasonSchema,
            {
                seasonName,
                teams,
                matches: [],
            },
        );
    }

    public addTeam(
        seasonName: string,
        team: TeamData,
    ): Promise<Result<TeamData, string>> {
        return this.request(
            "POST",
            `seasons/${encodeURIComponent(seasonName)}/teams`,
            teamSchema,
            team,
        );
    }

    public schedule(
        seasonName: string,
        fixture: FixtureInput,
    ): Promise<Result<MatchData, string>> {
        return this.request(
            "POST",
            `seasons/${encodeURIComponent(seasonName)}/matches`,
            matchSchema,
            {
                ...fixture,
                status: "scheduled",
            },
        );
    }

    public table(
        seasonName: string,
    ): Promise<Result<StandingData[], string>> {
        return this.request(
            "GET",
            `seasons/${encodeURIComponent(seasonName)}/table`,
            standingsSchema,
        );
    }

    public dashboard(
        seasonName: string,
    ): Promise<Result<DashboardData, string>> {
        return this.request(
            "GET",
            `seasons/${encodeURIComponent(seasonName)}/dashboard`,
            dashboardSchema,
        );
    }

    public startGame(
        input: StartGameInput,
    ): Promise<Result<GameView, string>> {
        return this.request("POST", "games", gameSchema, input);
    }

    public game(
        gameId: string,
    ): Promise<Result<GameView, string>> {
        return this.request(
            "GET",
            `games/${encodeURIComponent(gameId)}`,
            gameSchema,
        );
    }

    public choose(
        gameId: string,
        turn: number,
        choiceId: string,
    ): Promise<Result<GameView, string>> {
        return this.request(
            "POST",
            `games/${encodeURIComponent(gameId)}/choices`,
            gameSchema,
            {
                choiceId,
                turn,
            },
        );
    }

    private async request<T>(
         method: "GET" | "POST", url: string, schema: z.ZodType<T>, body?: unknown,): Promise<Result<T, string>> {
        try {
            // RequestInit describes the options accepted by fetch.
            const options: RequestInit = {
                method,
                headers: {
                    accept: "application/json",
                },
            };

            // Add an outgoing JSON body when one was supplied.
            if (body !== undefined) {
                options.headers = {
                    accept: "application/json",
                    "Content-Type": "application/json",
                };

                options.body = JSON.stringify(body);
            }

            // Send the request and receive an HTTP Response object.
            const response = await this.fetcher(url, options);

            // Read its body. Its structure is still unverified.
            const data: unknown = await response.json();

            // Handle an unsuccessful HTTP status, such as 404.
            if (!response.ok) {
                const parsed = errorSchema.safeParse(data);

                return {
                    ok: false,
                    error: parsed.success
                        ? parsed.data.error
                        : `The request failed (HTTP ${response.status}).`,
                };
            }

            // Validate the successful response's structure.
            return checked(schema, data);
        } catch {
            // Handle failures sending the request or reading its body.
            return {
                ok: false,
                error:
                    "Could not complete the request. Check that the server is running and try again.",
            };
        }
    } // Ends request.
} // Ends HttpEplApi.
