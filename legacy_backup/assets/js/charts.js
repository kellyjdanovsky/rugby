/**
 * Charts Module
 * Interactive charts using Chart.js
 */

class ChartManager {
    constructor(app) {
        this.app = app;
        this.charts = {};
        this.colors = {
            primary: 'rgba(99, 102, 241, 0.8)',
            success: 'rgba(16, 185, 129, 0.8)',
            error: 'rgba(239, 68, 68, 0.8)',
            warning: 'rgba(245, 158, 11, 0.8)',
            gold: 'rgba(255, 215, 0, 0.8)',
            silver: 'rgba(192, 192, 192, 0.8)',
            bronze: 'rgba(205, 127, 50, 0.8)',
            gradient: [
                'rgba(99, 102, 241, 0.8)',
                'rgba(139, 92, 246, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(239, 68, 68, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(6, 182, 212, 0.8)',
                'rgba(59, 130, 246, 0.8)'
            ]
        };
    }

    /**
     * Create bar chart - Points comparison
     */
    createPointsBarChart(canvasId) {
        const rankings = this.app.calculateRankings();
        const labels = rankings.map(r => r.equipe.nomCourt);
        const data = rankings.map(r => r.pts);
        const backgroundColors = rankings.map((r, i) => {
            if (i === 0) return this.colors.gold;
            if (i === 1) return this.colors.silver;
            if (i === 2) return this.colors.bronze;
            return this.colors.gradient[i % this.colors.gradient.length];
        });

        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return null;

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Points',
                    data: data,
                    backgroundColor: backgroundColors,
                    borderColor: backgroundColors.map(c => c.replace('0.8', '1')),
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 26, 46, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(99, 102, 241, 0.5)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            font: {
                                weight: 'bold'
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * Create pie chart - Win/Draw/Loss distribution
     */
    createResultsPieChart(canvasId) {
        const rankings = this.app.calculateRankings();
        const totals = rankings.reduce((acc, r) => ({
            victories: acc.victories + r.v,
            draws: acc.draws + r.n,
            defeats: acc.defeats + r.d
        }), { victories: 0, draws: 0, defeats: 0 });

        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return null;

        this.charts[canvasId] = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Victoires', 'Nuls', 'Défaites'],
                datasets: [{
                    data: [totals.victories, totals.draws, totals.defeats],
                    backgroundColor: [
                        this.colors.success,
                        this.colors.warning,
                        this.colors.error
                    ],
                    borderColor: '#1a1a2e',
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'rgba(255, 255, 255, 0.9)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 26, 46, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(99, 102, 241, 0.5)',
                        borderWidth: 1,
                        padding: 12
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * Create line chart - Points evolution by journee
     */
    createEvolutionLineChart(canvasId, equipeIds = []) {
        // Get top 5 teams if no specific teams provided
        const rankings = this.app.calculateRankings();
        const teamsToShow = equipeIds.length > 0
            ? equipeIds
            : rankings.slice(0, 5).map(r => r.equipe.id);

        const journees = this.app.getJournees();
        const datasets = teamsToShow.map((equipeId, index) => {
            const equipe = this.app.data.equipes.find(e => e.id === equipeId);
            if (!equipe) return null;

            const data = this.calculatePointsEvolution(equipeId, journees);

            return {
                label: equipe.nomCourt,
                data: data,
                borderColor: equipe.couleurPrimaire || this.colors.gradient[index % this.colors.gradient.length],
                backgroundColor: (equipe.couleurPrimaire || this.colors.gradient[index % this.colors.gradient.length]).replace(')', ', 0.1)').replace('rgba', 'rgba'),
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 5,
                pointHoverRadius: 7
            };
        }).filter(d => d !== null);

        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return null;

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: journees.map(j => `J${j}`),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: 'rgba(255, 255, 255, 0.9)',
                            font: {
                                size: 12,
                                weight: 'bold'
                            },
                            padding: 15,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 26, 46, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(99, 102, 241, 0.5)',
                        borderWidth: 1,
                        padding: 12
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            font: {
                                weight: 'bold'
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * Create area chart - Affluence by journee
     */
    createAffluenceAreaChart(canvasId) {
        const journees = this.app.getJournees();
        const affluenceData = journees.map(journee => {
            const matchs = this.app.getMatchs({ journee, statut: 'termine' });
            const total = matchs.reduce((sum, m) => sum + (m.affluence || 0), 0);
            return total;
        });

        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return null;

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: journees.map(j => `Journée ${j}`),
                datasets: [{
                    label: 'Affluence',
                    data: affluenceData,
                    borderColor: this.colors.primary,
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    pointBackgroundColor: this.colors.primary
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 26, 46, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(99, 102, 241, 0.5)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: (context) => {
                                return ` ${context.parsed.y.toLocaleString()} spectateurs`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            callback: (value) => value.toLocaleString()
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * Calculate points evolution for a team
     */
    calculatePointsEvolution(equipeId, journees) {
        let cumulativePoints = 0;
        return journees.map(journee => {
            const matchs = this.app.getMatchs({ journee, statut: 'termine' });
            matchs.forEach(match => {
                const isHome = match.equipe_domicile.id === equipeId;
                const isAway = match.equipe_exterieur.id === equipeId;

                if (isHome || isAway) {
                    const scoreFor = isHome ? match.equipe_domicile.score : match.equipe_exterieur.score;
                    const scoreAgainst = isHome ? match.equipe_exterieur.score : match.equipe_domicile.score;
                    const essaisFor = isHome ? (match.essais?.domicile || 0) : (match.essais?.exterieur || 0);

                    // Calculate points
                    if (scoreFor > scoreAgainst) {
                        cumulativePoints += 4; // Victory
                    } else if (scoreFor === scoreAgainst) {
                        cumulativePoints += 2; // Draw
                    } else {
                        // Defensive bonus
                        if (scoreAgainst - scoreFor <= 7) {
                            cumulativePoints += 1;
                        }
                    }

                    // Offensive bonus
                    if (essaisFor >= 4) {
                        cumulativePoints += 1;
                    }
                }
            });

            return cumulativePoints;
        });
    }

    /**
     * Destroy a chart
     */
    destroyChart(canvasId) {
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }
    }

    /**
     * Destroy all charts
     */
    destroyAll() {
        Object.keys(this.charts).forEach(id => this.destroyChart(id));
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChartManager };
}
