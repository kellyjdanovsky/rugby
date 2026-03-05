
/**
 * Helper to flatten standings for calculation
 */
const startQualification = (standings) => {
    const poolNames = Object.keys(standings).sort();
    const nbPools = poolNames.length;
    let qualifiers = [];
    let matchups = []; // [{ id, teamA, teamB, label }]

    if (nbPools === 1) {
        // CASE 1: 1 Pool -> Top 8
        const pool = standings[poolNames[0]];
        // Assuming 'pool' is already sorted by rank in Standings module
        qualifiers = pool.slice(0, 8);

        // Matchups: 1v8, 2v7, 3v6, 4v5
        if (qualifiers.length >= 8) {
            matchups = [
                { id: 'qf1', label: 'QF 1', teamA: qualifiers[0], teamB: qualifiers[7] }, // 1 vs 8
                { id: 'qf2', label: 'QF 2', teamA: qualifiers[3], teamB: qualifiers[4] }, // 4 vs 5
                { id: 'qf3', label: 'QF 3', teamA: qualifiers[2], teamB: qualifiers[5] }, // 3 vs 6
                { id: 'qf4', label: 'QF 4', teamA: qualifiers[1], teamB: qualifiers[6] }  // 2 vs 7
            ];

            // Standard bracket ordering usually:
            // Winner QF1 vs Winner QF2 -> SF1
            // Winner QF3 vs Winner QF4 -> SF2
            // So I ordered QF2 as 4v5, which is traditional match for 1v8 winner (if 1 and 4 win).
            // Actually usually 1v8 plays 4v5. 2v7 plays 3v6.
        }

    } else if (nbPools === 2) {
        // CASE 2: 2 Pools (A, B) -> Top 4 each
        // Specific user request: A1 vs B4 ; A2 vs b3 ; B1 vs A4 ; B2 vs A3
        const poolA = standings[poolNames[0]];
        const poolB = standings[poolNames[1]];

        const A1 = poolA[0]; const A2 = poolA[1]; const A3 = poolA[2]; const A4 = poolA[3];
        const B1 = poolB[0]; const B2 = poolB[1]; const B3 = poolB[2]; const B4 = poolB[3];

        if (A4 && B4) { // Ensure enough teams
            matchups = [
                { id: 'qf1', label: 'QF 1', teamA: A1, teamB: B4 },
                { id: 'qf2', label: 'QF 2', teamA: B1, teamB: A4 }, // Grouping 1s
                { id: 'qf3', label: 'QF 3', teamA: A2, teamB: B3 },
                { id: 'qf4', label: 'QF 4', teamA: B2, teamB: A3 }
            ];
            // Logic for semis? Usually Winner(A1vB4) vs Winner(B2vA3) ?
            // Let's assume standard crossover protection if possible, but simplest is 1 vs 2 logic.
            // Let's stick to generating just the QF matchups for now.
        }

    } else if (nbPools === 3) {
        // CASE 3: 3 Pools -> Top 2 of each + 2 best 3rds
        // 1. Get Top 2 of each
        const top2s = [];
        const thirds = [];

        poolNames.forEach(p => {
            const teams = standings[p];
            if (teams[0]) top2s.push({ ...teams[0], origin: `${p}1` });
            if (teams[1]) top2s.push({ ...teams[1], origin: `${p}2` });
            if (teams[2]) thirds.push({ ...teams[2], origin: `${p}3` });
        });

        // 2. Sort 3rds to find best 2
        // Sort critera: Points -> Diff -> Tries (if available, else PointsFor)
        thirds.sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            if ((b.pointsFor - b.pointsAgainst) !== (a.pointsFor - a.pointsAgainst))
                return (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst);
            return b.pointsFor - a.pointsFor;
        });

        const bestThirds = thirds.slice(0, 2);

        // Total 8 qualifiers
        qualifiers = [...top2s, ...bestThirds];

        // Pairing Strategy for 3 pools:
        // Rank all 8 qualifiers 1-8 based on their pool performance to determine seeds.
        qualifiers.sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            const diffA = a.pointsFor - a.pointsAgainst;
            const diffB = b.pointsFor - b.pointsAgainst;
            if (diffB !== diffA) return diffB - diffA;
            return b.pointsFor - a.pointsFor;
        });

        // Now 1v8, 2v7, 3v6, 4v5
        if (qualifiers.length >= 8) {
            matchups = [
                { id: 'qf1', label: 'QF 1', teamA: qualifiers[0], teamB: qualifiers[7] }, // 1 vs 8
                { id: 'qf2', label: 'QF 2', teamA: qualifiers[3], teamB: qualifiers[4] }, // 4 vs 5
                { id: 'qf3', label: 'QF 3', teamA: qualifiers[2], teamB: qualifiers[5] }, // 3 vs 6
                { id: 'qf4', label: 'QF 4', teamA: qualifiers[1], teamB: qualifiers[6] }  // 2 vs 7
            ];
        }
    }

    return matchups;
};

export default { startQualification };
