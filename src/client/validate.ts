
import {z} from "zod";
import type { Result } from "../result";
import type { DashboardData, GameView, MatchData, SeasonData, StandingData, TeamData} from "./types";

const nonEmptyString = z.string().min(1);
const naturalNumber = z.number().int().nonnegative();

const dateString = z.string().refine(
    (value) => Number.isFinite(Date.parse(value)), {message: "Expeceted a valid date."}
);

export const teamSchema: z.ZodType<TeamData> = z.object({
    id:nonEmptyString,
    name:nonEmptyString,
    city:nonEmptyString,
})

export const matchSchema: z.ZodType<MatchData> =z.object({
    homeTeamId:nonEmptyString,
    awayTeamId:nonEmptyString,
    date:dateString,
    status: z.enum(["scheduled", "live", "completed"]),
    homeScore: naturalNumber.optional(),
    awayScore:naturalNumber.optional(),
    gameId:nonEmptyString.optional()
}).refine((match) => match.status !== "completed" ||
( match.homeScore !== undefined && match.awayScore !== undefined),
{ message: "Completed matches must include both ratings.",},
)

export const seasonSchema:z.ZodType<SeasonData> =z.object ({
    seasonName:nonEmptyString,
    teams:z.array(teamSchema),
    matches:z.array(matchSchema)
});

export const seasonsSchema = z.array(seasonSchema)

export const standingSchema:z.ZodType<StandingData> =z.object ({
    team:teamSchema,
    played:naturalNumber,
    wins:naturalNumber,
    draws: naturalNumber,
    losses:naturalNumber,
    ratingFor:naturalNumber,
    ratingAgainst:naturalNumber,
    ratingDifference:z.number().int(),
    points:naturalNumber,
})

export const standingsSchema =z.array(standingSchema);

export const dashboardSchema:z.ZodType<DashboardData> =z.object({
    seasonName:nonEmptyString,
    leaders: standingsSchema,
    recentResults: z.array(matchSchema),
    upcomingFixtures: z.array(matchSchema)
})

const scenarioSchema = z.object ({
    title: nonEmptyString,
    description:nonEmptyString,
    choices:z.array(z.object({id: nonEmptyString, text:nonEmptyString})).min(2)
});
const decisionSchema = z.object({
    player:z.number().int().min(0).max(1),
    round:z.number().int().min(1).max(3),
    scenario:nonEmptyString,
    choice:nonEmptyString,
    rating: naturalNumber.max(10),
    explanation: nonEmptyString,

})

const leaguePointsSchema = z.union([
    z.literal (0),
    z.literal(1),
    z.literal(3)
]);


const gameResultSchema = z.object({
    homeRating: naturalNumber.max(30),
    awayRating: naturalNumber.max(30),
    outcome: z.enum(["home", "away", "draw"]),
    homePoints: leaguePointsSchema,
    awayPoints: leaguePointsSchema,
    decisions: z.array(decisionSchema).length(6),
});


const gameBaseSchema = z.object({
    id: nonEmptyString,
    seasonName: nonEmptyString,
    homeTeamId: nonEmptyString,
    awayTeamId: nonEmptyString,
    date: dateString,
    player: z.number().int().min(0).max(1),
    round: z.number().int().min(1).max(3),
});

export const gameSchema: z.ZodType<GameView> = z.discriminatedUnion("status", [
        gameBaseSchema.extend({
            status: z.literal("playing"),
            turn: naturalNumber.max(5),
            scenario: scenarioSchema,
        }),
        gameBaseSchema.extend({
            status: z.literal("completed"),
            turn: z.literal(6),
            result: gameResultSchema,
        }),
    ]);

    //actual validated result

    export function checked<T> (schema:z.ZodType<T>, input:unknown): Result<T,string>{
        const parsed = schema.safeParse(input);
        if (!parsed.success) {
            return { ok:false, error: "The server returned data in an unexpected format."};
        }
        return {ok:true, value:parsed.data}

    }





