export const generateTickets = (startNumber, quantity) => {
    const endNumber = startNumber + quantity - 1;
    const ticketsPerPage = 30; // Changed from 50 to 30

    let allTickets = [];
    for (let i = startNumber; i <= endNumber; i++) {
        allTickets.push(i);
    }

    // Split into pages
    const pages = [];
    for (let i = 0; i < allTickets.length; i += ticketsPerPage) {
        pages.push(allTickets.slice(i, i + ticketsPerPage));
    }

    return pages;
};

export const generateFaveurs = (teams, selectedClubIds = []) => {
    const ticketsPerClub = 40;
    const ticketsPerPage = 30;

    let allTickets = [];

    const teamsToProcess = selectedClubIds.length === 0
        ? teams
        : teams.filter(t => selectedClubIds.includes(t.id));

    // Each team gets exactly 40 tickets, numbered 1..40
    teamsToProcess.forEach(team => {
        for (let i = 1; i <= ticketsPerClub; i++) {
            allTickets.push({
                number: i,
                clubName: team.name, // Use full name (e.g., FTM)
                abbreviation: team.abbreviation || team.name.substring(0, 3).toUpperCase(),
                logoUrl: team.logoUrl || team.logo // Some teams might store logo as `logo` instead of `logoUrl`
            });
        }
    });

    // Split into pages
    const pages = [];
    for (let i = 0; i < allTickets.length; i += ticketsPerPage) {
        pages.push(allTickets.slice(i, i + ticketsPerPage));
    }

    return pages;
};
