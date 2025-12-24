import fs from 'fs/promises';
import path from 'path';
import { SkillReport } from './types.js';

export class HTMLReportGenerator {
    /**
     * Generate interactive HTML report with charts
     */
    static async generateHTML(report: SkillReport, outputDir: string = './reports'): Promise<string> {
        await fs.mkdir(outputDir, { recursive: true });

        const filename = `skill-report-${report.metadata.username}-${Date.now()}.html`;
        const filepath = path.join(outputDir, filename);

        const html = this.buildHTML(report);
        await fs.writeFile(filepath, html);

        return filepath;
    }

    private static buildHTML(report: SkillReport): string {
        const { metadata, executiveSummary, skillRadar, scores, projectHighlights, growthTrend, rawMetrics } = report;

        // Prepare chart data
        const languageLabels = skillRadar.primary.map(l => l.language);
        const languageData = skillRadar.primary.map(l => l.percentage.toFixed(1));
        const languageColors = skillRadar.primary.map(l => l.color || this.generateColor());

        // All languages for pie chart
        const allLanguages = [...skillRadar.primary, ...skillRadar.secondary, ...skillRadar.familiar];
        const pieLabels = allLanguages.map(l => l.language);
        const pieData = allLanguages.map(l => l.percentage.toFixed(1));
        const pieColors = allLanguages.map(l => l.color || this.generateColor());

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitSkill Insights - ${metadata.username}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

        :root {
            --primary: #6366f1;
            --primary-dark: #4f46e5;
            --secondary: #8b5cf6;
            --success: #10b981;
            --warning: #f59e0b;
            --danger: #ef4444;
            --dark: #1e293b;
            --gray: #64748b;
            --light-gray: #f1f5f9;
            --white: #ffffff;
            --border: #e2e8f0;
            --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
            --shadow-lg: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 2rem;
            color: var(--dark);
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: var(--white);
            border-radius: 24px;
            box-shadow: var(--shadow-lg);
            overflow: hidden;
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 3rem 2rem;
            text-align: center;
            position: relative;
            overflow: hidden;
        }

        .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: pulse 15s ease-in-out infinite;
        }

        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 0.5; }
            50% { transform: scale(1.1); opacity: 0.8; }
        }

        .header-content {
            position: relative;
            z-index: 1;
        }

        .header h1 {
            font-size: 3rem;
            font-weight: 800;
            margin-bottom: 0.5rem;
            text-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }

        .header .subtitle {
            font-size: 1.25rem;
            opacity: 0.95;
            font-weight: 500;
        }

        .header .meta {
            margin-top: 1.5rem;
            font-size: 0.95rem;
            opacity: 0.9;
        }

        .actions {
            position: sticky;
            top: 0;
            background: var(--white);
            padding: 1.5rem 2rem;
            border-bottom: 2px solid var(--border);
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 100;
            box-shadow: var(--shadow);
        }

        .btn {
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 0.95rem;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }

        .btn-primary {
            background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
            color: white;
            box-shadow: 0 4px 14px 0 rgba(99, 102, 241, 0.4);
        }

        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px 0 rgba(99, 102, 241, 0.5);
        }

        .btn-secondary {
            background: var(--light-gray);
            color: var(--dark);
        }

        .btn-secondary:hover {
            background: var(--border);
        }

        .content {
            padding: 2rem;
        }

        .section {
            margin-bottom: 3rem;
        }

        .section-title {
            font-size: 1.75rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            color: var(--dark);
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }

        .section-title::before {
            content: '';
            width: 4px;
            height: 2rem;
            background: linear-gradient(180deg, var(--primary), var(--secondary));
            border-radius: 2px;
        }

        .cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
        }

        .card {
            background: var(--white);
            border: 2px solid var(--border);
            border-radius: 16px;
            padding: 1.5rem;
            transition: all 0.3s ease;
        }

        .card:hover {
            transform: translateY(-4px);
            box-shadow: var(--shadow-lg);
            border-color: var(--primary);
        }

        .card-header {
            font-size: 0.875rem;
            color: var(--gray);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 0.75rem;
        }

        .card-value {
            font-size: 2.5rem;
            font-weight: 800;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 0.5rem;
        }

        .card-label {
            font-size: 0.95rem;
            color: var(--gray);
        }

        .chart-container {
            background: var(--white);
            border: 2px solid var(--border);
            border-radius: 16px;
            padding: 2rem;
            margin-bottom: 2rem;
        }

        .chart-title {
            font-size: 1.25rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            color: var(--dark);
        }

        .chart-wrapper {
            position: relative;
            height: 400px;
        }

        .summary-box {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 2rem;
            border-radius: 16px;
            margin-bottom: 2rem;
            box-shadow: var(--shadow-lg);
        }

        .summary-box p {
            font-size: 1.125rem;
            line-height: 1.8;
        }

        .projects {
            display: grid;
            gap: 1.5rem;
        }

        .project-card {
            background: var(--white);
            border: 2px solid var(--border);
            border-radius: 16px;
            padding: 1.5rem;
            transition: all 0.3s ease;
        }

        .project-card:hover {
            transform: translateX(8px);
            border-color: var(--primary);
            box-shadow: var(--shadow);
        }

        .project-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 1rem;
        }

        .project-name {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--dark);
        }

        .project-stars {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: var(--warning);
            font-weight: 600;
        }

        .project-desc {
            color: var(--gray);
            margin-bottom: 1rem;
            line-height: 1.6;
        }

        .project-meta {
            display: flex;
            gap: 1.5rem;
            font-size: 0.875rem;
            color: var(--gray);
        }

        .badge {
            display: inline-flex;
            align-items: center;
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.875rem;
            font-weight: 600;
        }

        .badge-primary {
            background: rgba(99, 102, 241, 0.1);
            color: var(--primary);
        }

        .badge-success {
            background: rgba(16, 185, 129, 0.1);
            color: var(--success);
        }

        .badge-warning {
            background: rgba(245, 158, 11, 0.1);
            color: var(--warning);
        }

        .score-bar {
            width: 100%;
            height: 8px;
            background: var(--light-gray);
            border-radius: 9999px;
            overflow: hidden;
            margin-top: 0.5rem;
        }

        .score-fill {
            height: 100%;
            background: linear-gradient(90deg, var(--success), var(--primary));
            transition: width 1s ease;
        }

        .grid-2 {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 2rem;
        }

        @media print {
            body {
                background: white;
                padding: 0;
            }
            .actions {
                display: none;
            }
            .container {
                box-shadow: none;
            }
            .card, .chart-container, .project-card {
                break-inside: avoid;
            }
        }

        @media (max-width: 768px) {
            .header h1 {
                font-size: 2rem;
            }
            .grid-2 {
                grid-template-columns: 1fr;
            }
            .chart-wrapper {
                height: 300px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-content">
                <h1>🎯 ${metadata.username}</h1>
                <div class="subtitle">Developer Competency Report</div>
                <div class="meta">
                    Generated: ${new Date(metadata.generatedAt).toLocaleString()} | 
                    Analysis Window: ${metadata.analysisWindow}
                </div>
            </div>
        </div>

        <div class="actions">
            <div>
                <span style="font-weight: 600; color: var(--gray);">GitSkill Insights Report</span>
            </div>
            <div style="display: flex; gap: 1rem;">
                <button class="btn btn-secondary" onclick="window.location.reload()">
                    🔄 Refresh
                </button>
                <button class="btn btn-primary" onclick="window.print()">
                    🖨️ Print / Export PDF
                </button>
            </div>
        </div>

        <div class="content">
            <!-- Executive Summary -->
            <div class="section">
                <div class="summary-box">
                    <div class="section-title" style="color: white; margin-bottom: 1rem;">
                        📊 Executive Summary
                    </div>
                    <p>${executiveSummary}</p>
                </div>
            </div>

            <!-- Key Metrics -->
            <div class="section">
                <div class="section-title">📈 Key Metrics</div>
                <div class="cards">
                    <div class="card">
                        <div class="card-header">Total Repositories</div>
                        <div class="card-value">${rawMetrics.totalRepositories}</div>
                        <div class="card-label">Original projects</div>
                    </div>
                    <div class="card">
                        <div class="card-header">Total Commits</div>
                        <div class="card-value">${rawMetrics.totalCommits.toLocaleString()}</div>
                        <div class="card-label">Last ${metadata.analysisWindow.toLowerCase()}</div>
                    </div>
                    <div class="card">
                        <div class="card-header">Total Stars</div>
                        <div class="card-value">⭐ ${rawMetrics.totalStars}</div>
                        <div class="card-label">Community recognition</div>
                    </div>
                    <div class="card">
                        <div class="card-header">Total Forks</div>
                        <div class="card-value">${rawMetrics.totalForks}</div>
                        <div class="card-label">Project adoption</div>
                    </div>
                </div>
            </div>

            <!-- Charts -->
            <div class="section">
                <div class="section-title">💻 Tech Stack Distribution</div>
                <div class="grid-2">
                    <div class="chart-container">
                        <div class="chart-title">Primary Languages</div>
                        <div class="chart-wrapper">
                            <canvas id="languageBar"></canvas>
                        </div>
                    </div>
                    <div class="chart-container">
                        <div class="chart-title">Complete Tech Stack</div>
                        <div class="chart-wrapper">
                            <canvas id="languagePie"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Performance Scores -->
            <div class="section">
                <div class="section-title">🎯 Performance Scores</div>
                <div class="cards">
                    <div class="card">
                        <div class="card-header">🎓 Discipline Score</div>
                        <div class="card-value">${scores.discipline.score}<span style="font-size: 1.5rem;">/100</span></div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${scores.discipline.score}%"></div>
                        </div>
                        <div style="margin-top: 1rem; font-size: 0.875rem; color: var(--gray);">
                            Tests: ${scores.discipline.breakdown.testCoverage}/100 | 
                            Docs: ${scores.discipline.breakdown.documentationQuality}/100 | 
                            Maturity: ${scores.discipline.breakdown.projectMaturity}/100
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">🤝 Collaboration Level</div>
                        <div class="card-value" style="font-size: 2rem;">${scores.collaboration.level}</div>
                        <div class="card-label">Review participation: ${scores.collaboration.details.reviewPercentage}%</div>
                        <div style="margin-top: 1rem; font-size: 0.875rem; color: var(--gray);">
                            ${scores.collaboration.details.codeWritten} commits | 
                            ${scores.collaboration.details.codeReviewed} reviews
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">⚡ Activity Velocity</div>
                        <div class="card-value">${scores.velocity.commitsPerMonth}</div>
                        <div class="card-label">Commits per month</div>
                        <div style="margin-top: 1rem;">
                            <span class="badge badge-${scores.velocity.trend === 'Increasing' ? 'success' : scores.velocity.trend === 'Stable' ? 'primary' : 'warning'}">
                                ${scores.velocity.trend === 'Increasing' ? '📈' : scores.velocity.trend === 'Stable' ? '➡️' : '📉'} ${scores.velocity.trend}
                            </span>
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">📊 Consistency</div>
                        <div class="card-value">${scores.velocity.consistency}<span style="font-size: 1.5rem;">%</span></div>
                        <div class="card-label">Peak: ${scores.velocity.peakPeriod}</div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${scores.velocity.consistency}%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Project Highlights -->
            <div class="section">
                <div class="section-title">🏆 Top Projects</div>
                <div class="projects">
                    ${projectHighlights.map((project, i) => `
                        <div class="project-card">
                            <div class="project-header">
                                <div class="project-name">${i + 1}. ${project.name}</div>
                                <div class="project-stars">⭐ ${project.stars}</div>
                            </div>
                            <div class="project-desc">${project.description}</div>
                            <div class="project-meta">
                                <span>💻 ${project.primaryLanguage}</span>
                                <span>🔧 Complexity: ${project.complexity}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Growth Trend -->
            <div class="section">
                <div class="section-title">📈 Growth Trend</div>
                <div class="chart-container">
                    <div class="chart-title">Evolution Summary</div>
                    <p style="font-size: 1.125rem; line-height: 1.8; color: var(--gray); margin-bottom: 1.5rem;">
                        ${growthTrend.evolution}
                    </p>
                    ${growthTrend.newLanguages.length > 0 ? `
                        <div style="margin-bottom: 1rem;">
                            <strong style="color: var(--dark);">🆕 New Languages:</strong>
                            <div style="margin-top: 0.5rem; display: flex; flex-wrap: gap; gap: 0.5rem;">
                                ${growthTrend.newLanguages.map(lang => `
                                    <span class="badge badge-success">${lang}</span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    ${growthTrend.emergingStacks.length > 0 ? `
                        <div>
                            <strong style="color: var(--dark);">🚀 Emerging Stacks:</strong>
                            <div style="margin-top: 0.5rem; display: flex; flex-wrap: gap; gap: 0.5rem;">
                                ${growthTrend.emergingStacks.map(stack => `
                                    <span class="badge badge-primary">${stack}</span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    </div>

    <script>
        // Language Bar Chart
        const barCtx = document.getElementById('languageBar').getContext('2d');
        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ${JSON.stringify(languageLabels)},
                datasets: [{
                    label: 'Usage (%)',
                    data: ${JSON.stringify(languageData)},
                    backgroundColor: ${JSON.stringify(languageColors)},
                    borderRadius: 8,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0, 0, 0, 0.05)' },
                        ticks: { font: { size: 12 } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 12, weight: '600' } }
                    }
                }
            }
        });

        // Language Pie Chart
        const pieCtx = document.getElementById('languagePie').getContext('2d');
        new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ${JSON.stringify(pieLabels)},
                datasets: [{
                    data: ${JSON.stringify(pieData)},
                    backgroundColor: ${JSON.stringify(pieColors)},
                    borderWidth: 3,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            padding: 15,
                            font: { size: 12, weight: '500' },
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                }
            }
        });

        // Animate score bars on load
        window.addEventListener('load', () => {
            document.querySelectorAll('.score-fill').forEach(el => {
                const width = el.style.width;
                el.style.width = '0';
                setTimeout(() => {
                    el.style.width = width;
                }, 100);
            });
        });
    </script>
</body>
</html>`;
    }

    private static generateColor(): string {
        const colors = [
            '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#ef4444',
            '#f59e0b', '#10b981', '#14b8a6', '#06b6d4', '#3b82f6'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
}
