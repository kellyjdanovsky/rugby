
export const calculateStandings = (matches, currentPools) => {
    // Structure: { "A": [ { teamId, name, played, won, lost, draw, pointsDiff, bonus, points, tries } ] }
    const stats = {};

    // Initialize stats for all teams in pools
    Object.entries(currentPools).forEach(([poolName, teams]) => {
        stats[poolName] = teams.map(team => ({
            ...team,
            played: 0,
            won: 0,
            lost: 0,
            draw: 0,
            pointsFor: 0,
            pointsAgainst: 0,
            tries: 0,
            bonus: 0,
            bonusOffensive: 0,
            bonusDefensive: 0,
            points: 0
        }));
    });

    // Process matches
    matches.forEach(match => {
        if (match.status !== 'finished' && !match.scoreA && !match.scoreB) return;

        const poolStats = stats[match.pool];
        if (!poolStats) return;

        const teamAStats = poolStats.find(t => t.id === match.teamA.id);
        const teamBStats = poolStats.find(t => t.id === match.teamB.id);

        if (teamAStats && teamBStats) {
            teamAStats.played += 1;
            teamBStats.played += 1;

            const scoreA = Number(match.scoreA) || 0;
            const scoreB = Number(match.scoreB) || 0;

            teamAStats.pointsFor += scoreA;
            teamAStats.pointsAgainst += scoreB;

            teamBStats.pointsFor += scoreB;
            teamBStats.pointsAgainst += scoreA;

            // Result Points
            if (scoreA > scoreB) {
                teamAStats.won += 1;
                teamAStats.points += 4;
                teamBStats.lost += 1;
                // Defensive Bonus (Lost by <= 7)
                if (scoreA - scoreB <= 7) {
                    teamBStats.bonus += 1;
                    teamBStats.bonusDefensive += 1;
                    teamBStats.points += 1;
                }
            } else if (scoreB > scoreA) {
                teamBStats.won += 1;
                teamBStats.points += 4;
                teamAStats.lost += 1;
                // Defensive Bonus
                if (scoreB - scoreA <= 7) {
                    teamAStats.bonus += 1;
                    teamAStats.bonusDefensive += 1;
                    teamAStats.points += 1;
                }
            } else {
                // Les matchs nuls ne sont pas autorisés. Un vainqueur est obligatoire en finale ou poules.
                teamAStats.points += 0;
                teamBStats.points += 0;
            }

            // Offensive Bonus (4+ tries)
            let triesA = 0;
            let triesB = 0;

            if (match.events) {
                triesA = match.events.filter(e => e.type === 'Try' && e.team === match.teamA.name).length;
                triesB = match.events.filter(e => e.type === 'Try' && e.team === match.teamB.name).length;

                teamAStats.tries += triesA;
                teamBStats.tries += triesB;
            }

            // Offensive Bonus (4+ tries) applies whether win, lose, or draw
            if (triesA >= 4) {
                teamAStats.bonus += 1;
                teamAStats.bonusOffensive += 1;
                teamAStats.points += 1;
            }
            if (triesB >= 4) {
                teamBStats.bonus += 1;
                teamBStats.bonusOffensive += 1;
                teamBStats.points += 1;
            }
        }
    });

    // Sort by points
    Object.keys(stats).forEach(pool => {
        stats[pool].sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            return (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst);
        });
    });

    return stats;
};

export const createMatch = (id, label, teamA, teamB) => ({
    id,
    label,
    teamA: teamA || { name: 'TBD' },
    teamB: teamB || { name: 'TBD' },
    scoreA: '',
    scoreB: '',
    status: 'pending',
    date: null
});
