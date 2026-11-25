

export function showTeamsPage(): void {
	const dashboard = document.getElementById("dashboard-page");
	const teams = document.getElementById("teams-page");
	if (dashboard !== null && teams !== null) {
		dashboard.hidden = true;
		teams.hidden = false;
	}

    
}



export function showDashboardPage(): void {
    const dashboard = document.getElementById("dashboard-page");
	const teams = document.getElementById("teams-page");
	if (dashboard !== null && teams !== null) {
		dashboard.hidden = false;
		teams.hidden = true;
	}

}


