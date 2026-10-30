import { League } from "../league";
import { Match } from "../match";
import { err, ok, type Result } from "../result";
import { Season } from "../season";
import { Team } from "../team";

function parseUniqueMap<T>(
	entries: unknown[],
	parseEntry: (entry: unknown) => Result<T, string>,
	getKey: (item: T) => string,
): Result<Map<string, T>, string> {
	const items = new Map<string, T>();

	for (const entry of entries) {
		const parsed = parseEntry(entry);

		if (!parsed.ok) {
			return err(parsed.error);
		}

		const item = parsed.value;
		const key = getKey(item);

		if (items.has(key)) {
			return err("Duplicate saved key: " + key);
		}

		items.set(key, item);
	}

	return ok(items);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseTeam(value: unknown): Result<Team, string> {
	// 1. If isRecord(value) is false, return an error.
	// 2. Check that id, name, and city are strings.
	if (!isRecord(value)) {
		return err("Invalid team data");
	}

	const { id, name, city } = value;

	if (typeof id !== "string") {
		return err("Invalid team ID");
	}

	if (typeof name !== "string") {
		return err("Invalid team name");
	}

	if (typeof city !== "string") {
		return err("Invalid team city");
	}
	try {
		return ok(new Team(id, name, city));
	} catch (error) {
		return error instanceof Error ? err(error.message) : err("Error occurred while parsing team data");
	}

	//return ok(new Team(id, name, city));
}

export function parseMatch(value: unknown, teams: Map<string, Team>): Result<Match, string> {
	// Check that value is a record first.
	if (!isRecord(value)) {
		return err("Invalid match data");
	}

	const { homeTeamId, awayTeamId, date, status, homeScore, awayScore } = value;

	// Check that the IDs are strings
	if (typeof homeTeamId !== "string") {
		return err("Invalid home team ID");
	}

	if (typeof awayTeamId !== "string") {
		return err("Invalid away team ID");
	}
	if (typeof date !== "string") {
		return err("Invalid match date");
	}
	const matchDate = new Date(date);

	if (Number.isNaN(matchDate.getTime())) {
		return err("Invalid match date");
	}
	const homeTeam = teams.get(homeTeamId);
	const awayTeam = teams.get(awayTeamId);
	// Check that the teams exist
	if (homeTeam === undefined) {
		return err("Home team not found");
	}
	if (awayTeam === undefined) {
		return err("Away team not found");
	}
	if (status !== "scheduled" && status !== "live" && status !== "completed") {
		return err("Invalid match status");
	}
	if (homeScore !== undefined && (typeof homeScore !== "number" || !Number.isInteger(homeScore) || homeScore < 0)) {
		return err("Invalid home score");
	}
	if (awayScore !== undefined && (typeof awayScore !== "number" || !Number.isInteger(awayScore) || awayScore < 0)) {
		return err("Invalid away score");
	}
	if (status === "completed" && (homeScore === undefined || awayScore === undefined)) {
		return err("Completed matches require both scores");
	}

	if (status === "scheduled" && (homeScore !== undefined || awayScore !== undefined)) {
		return err("Scheduled matches must not have scores");
	}
	try {
		return ok(new Match(homeTeam, awayTeam, matchDate, status, homeScore, awayScore));
	} catch (error) {
		return error instanceof Error ? err(error.message) : err("Error occurred while parsing match data");
	}
}

export function parseSeason(value: unknown): Result<Season, string> {
	if (!isRecord(value)) {
		return err("Invalid season data");
	}

	const { seasonName, teams, matches } = value;

	// Check the name and both arrays here.
	if (typeof seasonName !== "string") {
		return err("Invalid season name");
	}
	if (!Array.isArray(teams)) {
		return err("Invalid teams array");
	}
	if (!Array.isArray(matches)) {
		return err("Invalid matches array");
	}
	const teamMap = new Map<string, Team>();

	for (const entry of teams) {
		const parsed = parseTeam(entry);

		if (!parsed.ok) {
			return err(parsed.error);
		}

		const team = parsed.value;

		if (teamMap.has(team.getId())) {
			return err("Duplicate saved team ID");
		}

		teamMap.set(team.getId(), team);
	}
	const matchSet = new Set<Match>();

	for (const entry of matches) {
		const parsed = parseMatch(entry, teamMap);

		if (!parsed.ok) {
			return err(parsed.error);
		}

		const match = parsed.value;

		matchSet.add(match);
	}
	try {
		return ok(new Season(seasonName, teamMap, matchSet));
	} catch (error) {
		return error instanceof Error ? err(error.message) : err("Error occurred while parsing season data");
	}
}
export function parseLeague(value: unknown): Result<League, string> {
	if (!isRecord(value)) {
		return err("Invalid league data");
	}

	const { seasons } = value;

	if (!Array.isArray(seasons)) {
		return err("Invalid seasons array");
	}

	const parsed = parseUniqueMap(seasons, parseSeason, (season) => season.getSeasonName());

	if (!parsed.ok) {
		return err(parsed.error);
	}

	try {
		return ok(new League(parsed.value));
	} catch (error) {
		return error instanceof Error ? err(error.message) : err("Error occurred while parsing league data");
	}
}
