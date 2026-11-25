import type {DashboardData, SeasonData, StandingData,} from "../client/types";

import type{League} from "../league";
import type {Season} from "../season";
import type {TacticalGame} from "../strategy";

import {matchData, seasonData, teamData,} from "./persistence";

export function leagueData(league:League):{seasons: ReturnType<typeof seasonData>[]} {
    return { seasons: league.getSeasons().map(seasonData),

    };
}

export function seasonView (season:Season, games:Map<string, TacticalGame>):SeasonData{
    const name = season.getSeasonName();
    return {...seasonData(season), 
        matches:season.getMatches().map((match) => {
            const data = matchData(match);
            const game = [...games.values()].find((entry) => {
                const saved =entry.save();
                return (
                    saved.seasonName === name &&
                    saved.homeTeamId === data.homeTeamId &&

                    saved.awayTeamId === data.awayTeamId &&
                    saved.date === data.date
                )
            });
            return game === undefined ? data :{...data, gameId:game.save().id};
        }),
    }
}

export function tableFor (season:Season):StandingData[]{
    return season.getTeams().map((team): StandingData => {
        const row = season.getStanding(team);

        return {team: teamData(team),
                played: row.played,
                wins: row.wins,
                draws: row.draws,
                losses: row.losses,
                ratingFor: row.goalsFor,
                ratingAgainst: row.goalsAgainst,
                ratingDifference: row.goalDifference,
                points: row.points,
        }

    })
}

export function dashboardFor(season:Season, games:Map<string, TacticalGame>,):DashboardData{
    const data = seasonView (season, games);
    return {
        seasonName:data.seasonName,
        leaders:tableFor(season).slice(0,5),
        recentResults:data.matches.filter((match) => match.status === "completed").sort((
            a, b) => b.date.localeCompare(a.date)).slice(0, 5),

        upcomingFixtures:data.matches.filter((match) => match.status === "scheduled").sort((
            a,b) => a.date.localeCompare(b.date)).slice(0, 5),
    };
}