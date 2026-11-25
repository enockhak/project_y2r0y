export type TeamData = {
    id:string;
    name:string;
    city:string;
};

export type MatchData = {
    homeTeamId:string;
    awayTeamId:string;
    date:string;
    status:'scheduled' | 'live' | 'completed';
    homeScore? : number;
    awayScore? : number;
    gameId?: string;

}

export type SeasonData = {
    seasonName: string;
    teams:TeamData[];
    matches:MatchData[];
};

export type StandingData = {
    team:TeamData;
    played:number;
    wins:number;
    draws:number;
    
    losses:number;
    ratingFor:number;
    ratingAgainst:number;
    ratingDifference:number;
    points:number;

};

export type DashboardData = {
    seasonName :string;
    leaders:StandingData[];
    recentResults:MatchData[];
    upcomingFixtures:MatchData[];
};
export type ScenarioView = {
    title:string;
    description:string;
    choices: {
        id:string;
        text:string;
    }[];

};

export type DecisionReview = {
    player:number;
    round:number;
    scenario:string;
    choice:string;
    rating:number;
    explanation:string;

};

export type GameResult = {
    homeRating: number;
    awayRating:number;
    outcome:'home' | 'away'| 'draw';
    homePoints:number;
    awayPoints:number;
    decisions:DecisionReview[]
};

export type GameView = {
    id:string;
    seasonName: string;
    homeTeamId:string;
    awayTeamId:string;
    date:string;
    status:"playing" | "completed";
    turn:number;
    player:number;
    round:number;
    scenario?: ScenarioView;
    result?:GameResult;

}
export type StartingGamePoint = {
    seasonName:string;
    homeTeamId:string;
    awayTeamId:string;
    date?:string;
};




