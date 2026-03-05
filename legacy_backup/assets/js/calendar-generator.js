/**
 * Calendar Generator
 * Automatic match schedule generation
 */

class CalendarGenerator {
    constructor(adminPanel) {
        this.adminPanel = adminPanel;
        this.defaultHours = ['09:00', '11:00', '13:00', '15:00'];
    }

    /**
     * Generate complete calendar
     */
    generateCalendar(options = {}) {
        const {
            startDate = new Date(),
            dayOfWeek = 0, // 0 = Sunday
            matchesPerDay = 4,
            poules = ['A', 'B']
        } = options;

        const equipes = this.adminPanel.data.equipes;
        if (!equipes || equipes.length === 0) {
            throw new Error('Aucune équipe disponible');
        }

        // Group teams by poule (if they have poule attribute)
        const teamsByPoule = this.groupTeamsByPoule(equipes, poules);

        // Generate matches for each poule
        const allMatches = [];
        let journeeNumber = 1;
        let currentDate = this.getNextDayOfWeek(startDate, dayOfWeek);

        for (const poule of poules) {
            const pouleTeams = teamsByPoule[poule] || equipes;
            if (pouleTeams.length < 2) continue;

            const pouleMatches = this.generateRoundRobin(pouleTeams, poule);

            // Organize matches by journee
            const matchesPerJournee = this.organizeByJournee(pouleMatches, matchesPerDay);

            // Assign dates and times
            for (const journeeMatches of matchesPerJournee) {
                journeeMatches.forEach((match, index) => {
                    const hour = this.defaultHours[index % this.defaultHours.length];
                    const homeTeam = equipes.find(e => e.id === match.equipe_domicile.id);

                    allMatches.push({
                        id: `m${allMatches.length + 1}`,
                        journee: journeeNumber,
                        date: this.formatDate(currentDate),
                        heure: hour,
                        lieu: homeTeam?.stade || 'Stade',
                        ville: homeTeam?.ville || 'Ville',
                        equipe_domicile: match.equipe_domicile,
                        equipe_exterieur: match.equipe_exterieur,
                        statut: 'programme',
                        arbitre: this.getRandomArbitre(),
                        affluence: null,
                        essais: null,
                        transformations: null
                    });
                });

                journeeNumber++;
                currentDate = this.getNextDayOfWeek(currentDate, dayOfWeek);
            }
        }

        return {
            matches: allMatches,
            totalJournees: journeeNumber - 1,
            startDate: this.formatDate(this.getNextDayOfWeek(startDate, dayOfWeek)),
            endDate: this.formatDate(currentDate)
        };
    }

    /**
     * Group teams by poule
     */
    groupTeamsByPoule(equipes, poules) {
        const grouped = {};
        poules.forEach(poule => {
            grouped[poule] = equipes.filter(e => e.poule === poule);
        });

        // If no teams have poule attribute, put all in poule A
        if (Object.values(grouped).every(arr => arr.length === 0)) {
            grouped['A'] = equipes;
        }

        return grouped;
    }

    /**
     * Generate round-robin matches (each team plays each other once)
     */
    generateRoundRobin(teams, poule = '') {
        const matches = [];

        for (let i = 0; i < teams.length; i++) {
            for (let j = i + 1; j < teams.length; j++) {
                matches.push({
                    equipe_domicile: {
                        id: teams[i].id,
                        score: null
                    },
                    equipe_exterieur: {
                        id: teams[j].id,
                        score: null
                    },
                    poule: poule
                });
            }
        }

        return matches;
    }

    /**
     * Organize matches into journees
     */
    organizeByJournee(matches, matchesPerDay) {
        const journees = [];
        const shuffled = [...matches].sort(() => Math.random() - 0.5);

        for (let i = 0; i < shuffled.length; i += matchesPerDay) {
            journees.push(shuffled.slice(i, i + matchesPerDay));
        }

        return journees;
    }

    /**
     * Get next occurrence of a specific day of week
     */
    getNextDayOfWeek(date, dayOfWeek) {
        const result = new Date(date);
        result.setDate(result.getDate() + ((7 + dayOfWeek - result.getDay()) % 7 || 7));
        return result;
    }

    /**
     * Format date to YYYY-MM-DD
     */
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Get random arbitre (placeholder - should be from a list)
     */
    getRandomArbitre() {
        const arbitres = [
            'Rakoto Jean',
            'Andry Rabe',
            'Solo Manda',
            'Fidy Laza',
            'Hery Nomena',
            'Mamy Rija'
        ];
        return arbitres[Math.floor(Math.random() * arbitres.length)];
    }

    /**
     * Replace existing calendar
     */
    replaceCalendar(newMatches) {
        this.adminPanel.data.matchs = newMatches;
        this.adminPanel.saveData();
        return true;
    }

    /**
     * Merge with existing calendar (add new matches)
     */
    mergeCalendar(newMatches) {
        const existingIds = new Set(this.adminPanel.data.matchs.map(m => m.id));
        const uniqueNewMatches = newMatches.filter(m => !existingIds.has(m.id));

        this.adminPanel.data.matchs.push(...uniqueNewMatches);
        this.adminPanel.saveData();

        return uniqueNewMatches.length;
    }

    /**
     * Preview calendar without saving
     */
    previewCalendar(options) {
        return this.generateCalendar(options);
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CalendarGenerator };
}
