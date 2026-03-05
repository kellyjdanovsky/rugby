/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║   ALGORITHME TOURNOI RUGBY — VERSION JAVASCRIPT                         ║
 * ║   Paramètres: clubs élite + repos max (1 ou 2 semaines)                 ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 *
 * Translation of the Python Monte-Carlo tournament scheduler.
 * 
 * PHASES:
 *   Phase 1 — Slot assignment (greedy balanced)
 *   Phase 2 — Sunday scheduling (priority-based with urgency)
 *   Phase 3 — Post-optimization (local swap)
 *   Monte-Carlo — N seeds → minimal score
 */

// ══════════════════════════════════════════════════════════════════════════
// SEEDED PRNG (Mulberry32) — reproducible randomness for Monte-Carlo
// ══════════════════════════════════════════════════════════════════════════

class SeededRandom {
    constructor(seed) {
        this.state = seed | 0;
    }

    next() {
        let t = (this.state += 0x6D2B79F5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    /** Shuffle array in place (Fisher-Yates) */
    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(this.next() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}

// ══════════════════════════════════════════════════════════════════════════
// DEFAULT CONFIG
// ══════════════════════════════════════════════════════════════════════════

export const DEFAULT_CONFIG = {
    SLOTS: [9, 11, 13, 15],            // heures réelles
    ELITE_SLOTS: [13, 15],             // créneaux réservés aux élite-élite
    ELITE_SLOT_INDICES: [2, 3],        // indices dans SLOTS

    MAX_REST: 2,                       // 1 ou 2 semaines

    START_DATE: '2026-03-08',          // YYYY-MM-DD

    MAX_SEEDS: 30000,

    SLOT_CAP: 4,                       // Cap souple

    // Poids du score
    W_ELITE_VIOL: 10000,
    W_CONSEC_VIOL: 100,
    W_REST_EXCESS: 50,
    W_IMBALANCE: 1,

    EARLY_STOP_IMBALANCE: 4,
};

// ══════════════════════════════════════════════════════════════════════════
// TOURNAMENT DATA (derived structures)
// ══════════════════════════════════════════════════════════════════════════

class TournamentData {
    /**
     * @param {string[]} teamNames - Array of team name strings
     * @param {Set<string>} eliteClubs - Set of elite club names
     * @param {Array<[string, string, number]>} day1Matches - Fixed day 1: [teamA, teamB, slotIdx]
     * @param {object} config - Config object
     */
    constructor(teamNames, eliteClubs, day1Matches, config) {
        this.cfg = { ...DEFAULT_CONFIG, ...config };
        this.teamNames = teamNames;
        this.n = teamNames.length;
        this.eliteClubs = eliteClubs;

        // name → index
        this.ti = {};
        teamNames.forEach((t, i) => { this.ti[t] = i; });

        // All matches (indices)
        this.allMatches = [];
        for (let i = 0; i < this.n; i++) {
            for (let j = i + 1; j < this.n; j++) {
                this.allMatches.push([i, j]);
            }
        }

        // Day 1 in indices
        this.day1 = day1Matches.map(([a, b, si]) => [this.ti[a], this.ti[b], si]);

        // Day 1 keys (for quick lookup)
        this.day1Keys = new Set(
            day1Matches.map(([a, b]) => {
                const ai = this.ti[a], bi = this.ti[b];
                return `${Math.min(ai, bi)}_${Math.max(ai, bi)}`;
            })
        );
    }

    isElitePair(a, b) {
        return this.eliteClubs.has(this.teamNames[a]) && this.eliteClubs.has(this.teamNames[b]);
    }

    sundayDate(idx) {
        const start = new Date(this.cfg.START_DATE + 'T12:00:00');
        return new Date(start.getTime() + idx * 7 * 24 * 60 * 60 * 1000);
    }

    matchKey(a, b) {
        return `${Math.min(a, b)}_${Math.max(a, b)}`;
    }
}

// ══════════════════════════════════════════════════════════════════════════
// PHASE 1 — SLOT ASSIGNMENT
// ══════════════════════════════════════════════════════════════════════════

function phase1AssignSlots(td, seed) {
    const rng = new SeededRandom(seed);
    const cfg = td.cfg;

    // sc[t][s] = count of team t playing at slot s
    const sc = Array.from({ length: td.n }, () => [0, 0, 0, 0]);
    const assignment = {};

    // Apply Day 1
    for (const [a, b, si] of td.day1) {
        const key = td.matchKey(a, b);
        assignment[key] = si;
        sc[a][si]++;
        sc[b][si]++;
    }

    // Remaining matches
    let remaining = td.allMatches.filter(([a, b]) => !td.day1Keys.has(td.matchKey(a, b)));

    // Random shuffle for Monte-Carlo exploration
    rng.shuffle(remaining);

    // Stable sort: elite-elite first (most constrained)
    remaining.sort((m1, m2) => {
        const e1 = td.isElitePair(m1[0], m1[1]) ? 0 : 1;
        const e2 = td.isElitePair(m2[0], m2[1]) ? 0 : 1;
        return e1 - e2;
    });

    // Assign each remaining match
    for (const [a, b] of remaining) {
        const elitePair = td.isElitePair(a, b);
        const validSlots = elitePair ? cfg.ELITE_SLOT_INDICES : [0, 1, 2, 3];

        const options = [];
        for (const s of validSlots) {
            if (sc[a][s] >= cfg.SLOT_CAP || sc[b][s] >= cfg.SLOT_CAP) continue;
            const need = (3 - sc[a][s]) + (3 - sc[b][s]);
            options.push([need, rng.next(), s]);
        }

        if (options.length === 0) return null; // Deadlock

        // Sort descending by need, then random tie-break
        options.sort((x, y) => y[0] - x[0] || x[1] - y[1]);
        const chosenS = options[0][2];

        const key = td.matchKey(a, b);
        assignment[key] = chosenS;
        sc[a][chosenS]++;
        sc[b][chosenS]++;
    }

    return { assignment, sc };
}

// ══════════════════════════════════════════════════════════════════════════
// PHASE 2 — SCHEDULE INTO SUNDAYS
// ══════════════════════════════════════════════════════════════════════════

function phase2Schedule(td, assignment, seed) {
    const rng = new SeededRandom(seed + 100000);
    const cfg = td.cfg;

    const lastPlayed = new Array(td.n).fill(-1);
    const lastSlotI = new Array(td.n).fill(-1);
    const tms = Array.from({ length: td.n }, () => []);
    const sched = [];
    const done = new Set();

    function applyMatch(sun, si, t1, t2) {
        sched.push([sun, cfg.SLOTS[si], t1, t2]);
        done.add(td.matchKey(t1, t2));
        lastPlayed[t1] = sun; lastPlayed[t2] = sun;
        lastSlotI[t1] = si; lastSlotI[t2] = si;
        tms[t1].push([sun, si]); tms[t2].push([sun, si]);
    }

    function restOf(t, currentSun) {
        return lastPlayed[t] < 0 ? currentSun : currentSun - lastPlayed[t] - 1;
    }

    // Place Day 1
    for (const [a, b, si] of td.day1) {
        applyMatch(0, si, a, b);
    }

    // Build queue
    let queue = td.allMatches
        .filter(([a, b]) => !done.has(td.matchKey(a, b)))
        .map(([a, b]) => [a, b, assignment[td.matchKey(a, b)]]);

    rng.shuffle(queue);

    let currentSun = 1;

    while (queue.length > 0 && currentSun < 40) {
        // Identify urgent teams
        const urgent = new Set();
        for (let t = 0; t < td.n; t++) {
            if (restOf(t, currentSun) >= cfg.MAX_REST) urgent.add(t);
        }

        // Priority function
        const matchPriority = ([a, b, _si]) => {
            const urgency = 20 * ((urgent.has(a) ? 1 : 0) + (urgent.has(b) ? 1 : 0));
            const rest = restOf(a, currentSun) + restOf(b, currentSun);
            return urgency + rest;
        };

        // Sort by priority descending
        queue.sort((m1, m2) => matchPriority(m2) - matchPriority(m1));

        // Two passes: strict → relaxed
        let dayResult = {};

        for (const relaxConsecutive of [false, true]) {
            dayResult = {};
            const usedTeams = new Set();

            for (const [a, b, si] of queue) {
                if (Object.keys(dayResult).length === 4) break;
                if (usedTeams.has(a) || usedTeams.has(b)) continue;
                if (dayResult[si] !== undefined) continue;

                // C2 constraint
                const consecOk = relaxConsecutive || (lastSlotI[a] !== si && lastSlotI[b] !== si);
                if (!consecOk) continue;

                dayResult[si] = [a, b];
                usedTeams.add(a);
                usedTeams.add(b);
            }

            if (Object.keys(dayResult).length > 0) break;
        }

        if (Object.keys(dayResult).length === 0) return null; // Deadlock

        // Apply matches
        const matchesPlaced = new Set();
        for (const si of Object.keys(dayResult).map(Number).sort((a, b) => a - b)) {
            const [a, b] = dayResult[si];
            applyMatch(currentSun, si, a, b);
            matchesPlaced.add(td.matchKey(a, b));
        }

        queue = queue.filter(([x, y]) => !matchesPlaced.has(td.matchKey(x, y)));
        currentSun++;
    }

    if (queue.length > 0) return null;

    return { sched, tms };
}

// ══════════════════════════════════════════════════════════════════════════
// PHASE 3 — LOCAL SEARCH (swap optimization)
// ══════════════════════════════════════════════════════════════════════════

function phase3LocalSearch(td, sched, sc, tms) {
    const cfg = td.cfg;
    const siOf = {};
    cfg.SLOTS.forEach((h, i) => { siOf[h] = i; });

    function neighborSlot(t, sun, direction) {
        const history = [...tms[t]].sort((a, b) => a[0] - b[0]);
        if (direction === 'before') {
            const prev = history.filter(([su]) => su < sun);
            return prev.length > 0 ? prev[prev.length - 1][1] : -1;
        } else {
            const nxt = history.filter(([su]) => su > sun);
            return nxt.length > 0 ? nxt[0][1] : -1;
        }
    }

    function c2OkAfterSwap(t, newSi, sun) {
        const before = neighborSlot(t, sun, 'before');
        const after = neighborSlot(t, sun, 'after');
        return before !== newSi && after !== newSi;
    }

    function deltaBalance(t, oldS, newS) {
        const before = Math.abs(sc[t][oldS] - 3) + Math.abs(sc[t][newS] - 3);
        const after = Math.abs(sc[t][oldS] - 1 - 3) + Math.abs(sc[t][newS] + 1 - 3);
        return after - before;
    }

    // Index sched by sunday
    const bySun = {};
    sched.forEach((m, idx) => {
        if (!bySun[m[0]]) bySun[m[0]] = [];
        bySun[m[0]].push(idx);
    });

    let improved = true;
    while (improved) {
        improved = false;
        for (const sun of Object.keys(bySun).map(Number)) {
            const indices = bySun[sun];
            if (indices.length < 2) continue;

            for (let ii = 0; ii < indices.length; ii++) {
                for (let jj = ii + 1; jj < indices.length; jj++) {
                    const idxI = indices[ii], idxJ = indices[jj];
                    const [sunI, shI, t1i, t2i] = sched[idxI];
                    const [sunJ, shJ, t1j, t2j] = sched[idxJ];

                    const si = siOf[shI], sj = siOf[shJ];
                    if (si === sj) continue;

                    // C1 elite constraint
                    if (td.isElitePair(t1i, t2i) && !cfg.ELITE_SLOT_INDICES.includes(sj)) continue;
                    if (td.isElitePair(t1j, t2j) && !cfg.ELITE_SLOT_INDICES.includes(si)) continue;

                    // C2 consecutive constraint
                    if (!(c2OkAfterSwap(t1i, sj, sun) &&
                        c2OkAfterSwap(t2i, sj, sun) &&
                        c2OkAfterSwap(t1j, si, sun) &&
                        c2OkAfterSwap(t2j, si, sun))) {
                        continue;
                    }

                    // C4 balance delta
                    const delta = deltaBalance(t1i, si, sj) +
                        deltaBalance(t2i, si, sj) +
                        deltaBalance(t1j, sj, si) +
                        deltaBalance(t2j, sj, si);

                    if (delta < 0) {
                        // Apply swap
                        for (const t of [t1i, t2i]) {
                            sc[t][si]--; sc[t][sj]++;
                        }
                        for (const t of [t1j, t2j]) {
                            sc[t][sj]--; sc[t][si]++;
                        }

                        sched[idxI] = [sun, cfg.SLOTS[sj], t1i, t2i];
                        sched[idxJ] = [sun, cfg.SLOTS[si], t1j, t2j];

                        for (const t of [t1i, t2i]) {
                            for (let k = 0; k < tms[t].length; k++) {
                                if (tms[t][k][0] === sun && tms[t][k][1] === si) {
                                    tms[t][k] = [sun, sj]; break;
                                }
                            }
                        }
                        for (const t of [t1j, t2j]) {
                            for (let k = 0; k < tms[t].length; k++) {
                                if (tms[t][k][0] === sun && tms[t][k][1] === sj) {
                                    tms[t][k] = [sun, si]; break;
                                }
                            }
                        }

                        improved = true;
                    }
                }
            }
        }
    }

    return { sched, sc, tms };
}

// ══════════════════════════════════════════════════════════════════════════
// SCORE & VERIFICATION
// ══════════════════════════════════════════════════════════════════════════

function computeScore(td, sched, sc, tms) {
    const cfg = td.cfg;
    const n = td.n;

    const eliteViol = sched.filter(([_, sh, t1, t2]) =>
        td.isElitePair(t1, t2) && !cfg.ELITE_SLOTS.includes(sh)
    ).length;

    let consecViol = 0;
    for (let t = 0; t < n; t++) {
        for (let i = 0; i < tms[t].length - 1; i++) {
            if (tms[t][i][1] === tms[t][i + 1][1]) consecViol++;
        }
    }

    let restExcess = 0;
    for (let t = 0; t < n; t++) {
        const played = tms[t].map(x => x[0]).sort((a, b) => a - b);
        for (let i = 1; i < played.length; i++) {
            const gap = played[i] - played[i - 1] - 1;
            if (gap > cfg.MAX_REST) {
                restExcess += (gap - cfg.MAX_REST) ** 2;
            }
        }
    }

    let imbalance = 0;
    for (let t = 0; t < n; t++) {
        for (let s = 0; s < 4; s++) {
            imbalance += Math.abs(sc[t][s] - 3);
        }
    }

    const total = cfg.W_ELITE_VIOL * eliteViol +
        cfg.W_CONSEC_VIOL * consecViol +
        cfg.W_REST_EXCESS * restExcess +
        cfg.W_IMBALANCE * imbalance;

    return { total, eliteViol, consecViol, restExcess, imbalance };
}

function generateReport(td, sched, sc, tms) {
    const cfg = td.cfg;
    const n = td.n;

    // C1
    const c1Violations = sched.filter(([_, sh, t1, t2]) =>
        td.isElitePair(t1, t2) && !cfg.ELITE_SLOTS.includes(sh)
    ).map(([sun, sh, t1, t2]) => ({
        sunday: sun, time: sh,
        team1: td.teamNames[t1], team2: td.teamNames[t2]
    }));

    // C2
    const c2Violations = [];
    for (let t = 0; t < n; t++) {
        for (let i = 0; i < tms[t].length - 1; i++) {
            if (tms[t][i][1] === tms[t][i + 1][1]) {
                c2Violations.push({
                    team: td.teamNames[t],
                    sun1: tms[t][i][0], sun2: tms[t][i + 1][0],
                    slot: cfg.SLOTS[tms[t][i][1]]
                });
            }
        }
    }

    // C3
    const c3Violations = [];
    for (let t = 0; t < n; t++) {
        const played = tms[t].map(x => x[0]).sort((a, b) => a - b);
        for (let i = 1; i < played.length; i++) {
            const g = played[i] - played[i - 1] - 1;
            if (g > cfg.MAX_REST) {
                c3Violations.push({
                    team: td.teamNames[t],
                    from: played[i - 1], to: played[i], gap: g
                });
            }
        }
    }

    // C4 detail
    const teamDetails = [];
    for (let t = 0; t < n; t++) {
        const played = tms[t].map(x => x[0]).sort((a, b) => a - b);
        const gaps = [];
        for (let i = 1; i < played.length; i++) {
            const g = played[i] - played[i - 1] - 1;
            if (g > 0) gaps.push(g);
        }
        const maxRest = gaps.length > 0 ? Math.max(...gaps) : 0;
        const isElite = td.eliteClubs.has(td.teamNames[t]);
        const isPerfect = sc[t][0] === 3 && sc[t][1] === 3 && sc[t][2] === 3 && sc[t][3] === 3;

        teamDetails.push({
            name: td.teamNames[t],
            isElite,
            slotCounts: [...sc[t]],
            isPerfect,
            maxRest,
            gaps
        });
    }

    const perfect = teamDetails.filter(d => d.isPerfect).length;
    const imbalance = teamDetails.reduce((s, d) =>
        s + d.slotCounts.reduce((ss, c) => ss + Math.abs(c - 3), 0), 0);

    return {
        c1: { ok: c1Violations.length === 0, violations: c1Violations },
        c2: { ok: c2Violations.length === 0, violations: c2Violations },
        c3: { ok: c3Violations.length === 0, violations: c3Violations },
        c4: { perfect, total: n, imbalance },
        teamDetails
    };
}

// ══════════════════════════════════════════════════════════════════════════
// MONTE-CARLO ENGINE
// ══════════════════════════════════════════════════════════════════════════

/**
 * Run the full Monte-Carlo scheduler.
 * 
 * @param {object} params
 * @param {string[]} params.teamNames - All team names
 * @param {string[]} params.eliteClubs - Elite club names
 * @param {Array<{teamA: string, teamB: string, slotIndex: number}>} params.day1Matches - Fixed Day 1
 * @param {number} params.maxRest - 1 or 2
 * @param {string} params.startDate - YYYY-MM-DD
 * @param {number} [params.maxSeeds] - Monte-Carlo seeds
 * @param {function} [params.onProgress] - Callback for progress updates
 * @returns {object|null} - Solution or null
 */
export function runScheduler(params) {
    const {
        teamNames,
        eliteClubs = [],
        day1Matches = [],
        maxRest = 2,
        startDate = '2026-03-08',
        maxSeeds = 30000,
        onProgress = null
    } = params;

    const eliteSet = new Set(eliteClubs);

    // Convert day1Matches to [teamAName, teamBName, slotIdx]
    const d1 = day1Matches.map(m => [m.teamA, m.teamB, m.slotIndex]);

    const config = {
        MAX_REST: maxRest,
        START_DATE: startDate,
        MAX_SEEDS: maxSeeds,
    };

    const td = new TournamentData(teamNames, eliteSet, d1, config);

    let best = null;
    let bestScore = Infinity;

    for (let seed = 0; seed < maxSeeds; seed++) {
        // Phase 1
        const r1 = phase1AssignSlots(td, seed);
        if (!r1) continue;
        let { assignment, sc } = r1;

        // Phase 2
        const r2 = phase2Schedule(td, assignment, seed);
        if (!r2) continue;
        let { sched, tms } = r2;

        // Phase 3
        const r3 = phase3LocalSearch(td, sched, sc, tms);
        sched = r3.sched;
        sc = r3.sc;
        tms = r3.tms;

        // Score
        const score = computeScore(td, sched, sc, tms);

        if (score.total < bestScore) {
            bestScore = score.total;
            best = { sched, sc, tms, seed, score };

            if (onProgress) {
                onProgress({
                    seed,
                    score: score.total,
                    c1: score.eliteViol,
                    c2: score.consecViol,
                    c3: score.restExcess,
                    c4: score.imbalance
                });
            }

            // Early stop
            if (score.eliteViol === 0 && score.consecViol === 0 &&
                score.restExcess === 0 && score.imbalance <= td.cfg.EARLY_STOP_IMBALANCE) {
                break;
            }
        }

        // Progress every 1000 seeds
        if (onProgress && seed % 1000 === 0 && seed > 0) {
            onProgress({ seed, message: `Exploration: ${seed}/${maxSeeds} graines...` });
        }
    }

    if (!best) return null;

    // Generate report
    const report = generateReport(td, best.sched, best.sc, best.tms);

    // Convert to match objects
    const schedule = best.sched
        .map(([sun, sh, t1, t2]) => ({
            sundayIdx: sun,
            date: formatDate(td.sundayDate(sun)),
            time: `${String(sh).padStart(2, '0')}:00`,
            team1Name: td.teamNames[t1],
            team2Name: td.teamNames[t2],
            team1Idx: t1,
            team2Idx: t2,
            isElite: td.isElitePair(t1, t2)
        }))
        .sort((a, b) => {
            if (a.sundayIdx !== b.sundayIdx) return a.sundayIdx - b.sundayIdx;
            return a.time.localeCompare(b.time);
        });

    const slotCounts = {};
    td.teamNames.forEach((name, i) => {
        slotCounts[name] = [...best.sc[i]];
    });

    const restDetail = {};
    td.teamNames.forEach((name, i) => {
        const played = best.tms[i].map(x => x[0]).sort((a, b) => a - b);
        const gaps = [];
        for (let j = 1; j < played.length; j++) {
            const g = played[j] - played[j - 1] - 1;
            if (g > 0) gaps.push(g);
        }
        restDetail[name] = {
            maxRest: gaps.length > 0 ? Math.max(...gaps) : 0,
            gaps
        };
    });

    return {
        meta: {
            seed: best.seed,
            totalMatches: schedule.length,
            totalSundays: Math.max(...schedule.map(m => m.sundayIdx)) + 1,
            startDate,
            eliteClubs: [...eliteSet].sort(),
            maxRest,
            score: best.score
        },
        schedule,
        slotCounts,
        restDetail,
        report
    };
}

/**
 * Run scheduler asynchronously in chunks to avoid blocking the UI.
 * Uses setTimeout to yield between batches of seeds.
 */
export function runSchedulerAsync(params) {
    return new Promise((resolve) => {
        const {
            teamNames,
            eliteClubs = [],
            day1Matches = [],
            maxRest = 2,
            startDate = '2026-03-08',
            maxSeeds = 30000,
            onProgress = null
        } = params;

        const eliteSet = new Set(eliteClubs);
        const d1 = day1Matches.map(m => [m.teamA, m.teamB, m.slotIndex]);
        const config = { MAX_REST: maxRest, START_DATE: startDate, MAX_SEEDS: maxSeeds };
        const td = new TournamentData(teamNames, eliteSet, d1, config);

        let best = null;
        let bestScore = Infinity;
        let seed = 0;
        const BATCH_SIZE = 500; // seeds per batch

        function processBatch() {
            const batchEnd = Math.min(seed + BATCH_SIZE, maxSeeds);

            for (; seed < batchEnd; seed++) {
                const r1 = phase1AssignSlots(td, seed);
                if (!r1) continue;
                let { assignment, sc } = r1;

                const r2 = phase2Schedule(td, assignment, seed);
                if (!r2) continue;
                let { sched, tms } = r2;

                const r3 = phase3LocalSearch(td, sched, sc, tms);
                sched = r3.sched; sc = r3.sc; tms = r3.tms;

                const score = computeScore(td, sched, sc, tms);

                if (score.total < bestScore) {
                    bestScore = score.total;
                    best = { sched, sc, tms, seed, score };

                    if (onProgress) {
                        onProgress({
                            seed, score: score.total,
                            c1: score.eliteViol, c2: score.consecViol,
                            c3: score.restExcess, c4: score.imbalance,
                            progress: Math.round(seed / maxSeeds * 100)
                        });
                    }

                    if (score.eliteViol === 0 && score.consecViol === 0 &&
                        score.restExcess === 0 && score.imbalance <= td.cfg.EARLY_STOP_IMBALANCE) {
                        finalize();
                        return;
                    }
                }
            }

            if (onProgress) {
                onProgress({
                    seed, message: `Exploration: ${seed}/${maxSeeds} graines...`,
                    progress: Math.round(seed / maxSeeds * 100)
                });
            }

            if (seed < maxSeeds) {
                setTimeout(processBatch, 0);
            } else {
                finalize();
            }
        }

        function finalize() {
            if (!best) { resolve(null); return; }

            const report = generateReport(td, best.sched, best.sc, best.tms);

            const schedule = best.sched
                .map(([sun, sh, t1, t2]) => ({
                    sundayIdx: sun,
                    date: formatDate(td.sundayDate(sun)),
                    time: `${String(sh).padStart(2, '0')}:00`,
                    team1Name: td.teamNames[t1],
                    team2Name: td.teamNames[t2],
                    team1Idx: t1,
                    team2Idx: t2,
                    isElite: td.isElitePair(t1, t2)
                }))
                .sort((a, b) => a.sundayIdx !== b.sundayIdx ? a.sundayIdx - b.sundayIdx : a.time.localeCompare(b.time));

            const slotCounts = {};
            td.teamNames.forEach((name, i) => { slotCounts[name] = [...best.sc[i]]; });

            const restDetail = {};
            td.teamNames.forEach((name, i) => {
                const played = best.tms[i].map(x => x[0]).sort((a, b) => a - b);
                const gaps = [];
                for (let j = 1; j < played.length; j++) {
                    const g = played[j] - played[j - 1] - 1;
                    if (g > 0) gaps.push(g);
                }
                restDetail[name] = { maxRest: gaps.length > 0 ? Math.max(...gaps) : 0, gaps };
            });

            resolve({
                meta: {
                    seed: best.seed, totalMatches: schedule.length,
                    totalSundays: Math.max(...schedule.map(m => m.sundayIdx)) + 1,
                    startDate, eliteClubs: [...eliteSet].sort(), maxRest,
                    score: best.score
                },
                schedule, slotCounts, restDetail, report
            });
        }

        setTimeout(processBatch, 0);
    });
}

// ══════════════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════════════

function formatDate(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

export { TournamentData, computeScore, generateReport };
