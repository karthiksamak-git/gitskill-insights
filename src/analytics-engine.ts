import {
    Repository,
    TechStackMatrix,
    DisciplineScore,
    CollaborationIndex,
    ActivityVelocity,
    ProjectHighlight,
    GrowthTrend,
    LanguageStats,
    MonthlyCommits,
    CollaborationData,
} from './types.js';

export class AnalyticsEngine {
    /**
     * Calculate Tech Stack Matrix: Primary, Secondary, and Familiar languages
     */
    static calculateTechStack(repositories: Repository[]): TechStackMatrix {
        const languageMap = new Map<string, { bytes: number; color: string }>();

        // Aggregate language bytes across all repositories
        for (const repo of repositories) {
            for (const edge of repo.languages) {
                const existing = languageMap.get(edge.node.name) || { bytes: 0, color: edge.node.color };
                languageMap.set(edge.node.name, {
                    bytes: existing.bytes + edge.size,
                    color: edge.node.color,
                });
            }
        }

        // Convert to array and sort by bytes
        const totalBytes = Array.from(languageMap.values()).reduce((sum, lang) => sum + lang.bytes, 0);
        const languageStats: LanguageStats[] = Array.from(languageMap.entries())
            .map(([language, data]) => ({
                language,
                bytes: data.bytes,
                percentage: (data.bytes / totalBytes) * 100,
                color: data.color,
            }))
            .sort((a, b) => b.bytes - a.bytes);

        // Categorize: Primary (>15%), Secondary (5-15%), Familiar (<5%)
        const primary = languageStats.filter(lang => lang.percentage >= 15);
        const secondary = languageStats.filter(lang => lang.percentage >= 5 && lang.percentage < 15);
        const familiar = languageStats.filter(lang => lang.percentage < 5);

        return { primary, secondary, familiar };
    }

    /**
     * Calculate Development Discipline Score
     * Based on: test coverage, documentation quality, project maturity
     */
    static calculateDisciplineScore(repositories: Repository[]): DisciplineScore {
        let testScore = 0;
        let docsScore = 0;
        let maturityScore = 0;

        for (const repo of repositories) {
            // Test coverage: has tests folder
            if (repo.hasTestsFolder) testScore += 1;

            // Documentation: has docs folder or comprehensive README
            if (repo.hasDocsFolder) docsScore += 1.5;
            if (repo.hasReadme) docsScore += 0.5;

            // Maturity: has description, multiple commits, issues/PRs
            const commits = repo.defaultBranchRef?.target?.history?.totalCount || 0;
            if (repo.description) maturityScore += 0.3;
            if (commits > 10) maturityScore += 0.4;
            if (repo.issues.totalCount > 0 || repo.pullRequests.totalCount > 0) maturityScore += 0.3;
        }

        const repoCount = repositories.length || 1;

        // Normalize scores (0-100)
        const testCoverage = Math.min(100, (testScore / repoCount) * 100);
        const documentationQuality = Math.min(100, (docsScore / (repoCount * 2)) * 100);
        const projectMaturity = Math.min(100, (maturityScore / repoCount) * 100);

        // Weighted overall score
        const score = (testCoverage * 0.4 + documentationQuality * 0.3 + projectMaturity * 0.3);

        return {
            score: Math.round(score),
            breakdown: {
                testCoverage: Math.round(testCoverage),
                documentationQuality: Math.round(documentationQuality),
                projectMaturity: Math.round(projectMaturity),
            },
        };
    }

    /**
     * Calculate Collaboration Index
     * Ratio of code written vs. code reviewed
     */
    static calculateCollaborationIndex(
        repositories: Repository[],
        collaborationData: CollaborationData
    ): CollaborationIndex {
        const totalCommits = repositories.reduce(
            (sum, repo) => sum + (repo.defaultBranchRef?.target?.history?.totalCount || 0),
            0
        );

        const codeWritten = totalCommits;
        const codeReviewed = collaborationData.pullRequestsReviewed;

        const reviewPercentage = codeWritten > 0 ? (codeReviewed / codeWritten) * 100 : 0;

        // Determine level based on review percentage
        let level: 'Junior' | 'Mid-Level' | 'Senior' | 'Lead';
        if (reviewPercentage > 50) level = 'Lead';
        else if (reviewPercentage > 20) level = 'Senior';
        else if (reviewPercentage > 5) level = 'Mid-Level';
        else level = 'Junior';

        const ratio = codeReviewed > 0 ? codeWritten / codeReviewed : codeWritten;

        return {
            ratio: Math.round(ratio * 100) / 100,
            level,
            details: {
                codeWritten,
                codeReviewed,
                reviewPercentage: Math.round(reviewPercentage * 100) / 100,
            },
        };
    }

    /**
     * Calculate Activity Velocity
     * Commits per month, peak periods, consistency
     */
    static calculateActivityVelocity(commitCalendar: any, months: number): ActivityVelocity {
        const monthlyData = new Map<string, number>();

        // Process contribution calendar
        for (const week of commitCalendar.weeks) {
            for (const day of week.contributionDays) {
                const date = new Date(day.date);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                const existing = monthlyData.get(monthKey) || 0;
                monthlyData.set(monthKey, existing + day.contributionCount);
            }
        }

        const monthlyCommits = Array.from(monthlyData.entries())
            .map(([month, count]) => ({ month, count }))
            .sort((a, b) => a.month.localeCompare(b.month));

        const totalCommits = commitCalendar.totalContributions;
        const commitsPerMonth = totalCommits / months;

        // Find peak period
        const peak = monthlyCommits.reduce((max, current) =>
            current.count > max.count ? current : max
            , { month: '', count: 0 });

        // Calculate consistency (standard deviation)
        const avgCommits = commitsPerMonth;
        const variance = monthlyCommits.reduce((sum, m) => sum + Math.pow(m.count - avgCommits, 2), 0) / monthlyCommits.length;
        const stdDev = Math.sqrt(variance);
        const consistency = Math.max(0, 100 - (stdDev / avgCommits) * 100);

        // Determine trend (last 3 months vs first 3 months)
        const recentMonths = monthlyCommits.slice(-3);
        const earlyMonths = monthlyCommits.slice(0, 3);
        const recentAvg = recentMonths.reduce((sum, m) => sum + m.count, 0) / 3;
        const earlyAvg = earlyMonths.reduce((sum, m) => sum + m.count, 0) / 3;

        let trend: 'Increasing' | 'Stable' | 'Decreasing';
        if (recentAvg > earlyAvg * 1.2) trend = 'Increasing';
        else if (recentAvg < earlyAvg * 0.8) trend = 'Decreasing';
        else trend = 'Stable';

        return {
            commitsPerMonth: Math.round(commitsPerMonth * 100) / 100,
            peakPeriod: peak.month,
            consistency: Math.round(consistency),
            trend,
        };
    }

    /**
     * Identify top project highlights
     */
    static identifyProjectHighlights(repositories: Repository[]): ProjectHighlight[] {
        // Calculate complexity score for each repo
        const scoredRepos = repositories.map(repo => {
            const commits = repo.defaultBranchRef?.target?.history?.totalCount || 0;
            const languageCount = repo.languages.length;
            const complexity =
                repo.stargazerCount * 10 +
                commits * 2 +
                languageCount * 5 +
                (repo.hasTestsFolder ? 20 : 0) +
                (repo.hasDocsFolder ? 15 : 0) +
                repo.pullRequests.totalCount * 3;

            return {
                name: repo.name,
                description: repo.description || 'No description provided',
                stars: repo.stargazerCount,
                primaryLanguage: repo.languages[0]?.node.name || 'Unknown',
                complexity,
                url: `https://github.com/${repo.name}`,
            };
        });

        // Sort by complexity and return top 3
        return scoredRepos
            .sort((a, b) => b.complexity - a.complexity)
            .slice(0, 3);
    }

    /**
     * Analyze growth trend over time
     */
    static analyzeGrowthTrend(repositories: Repository[]): GrowthTrend {
        // Sort repos by creation date
        const sortedRepos = [...repositories].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        const cutoffDate = new Date();
        cutoffDate.setMonth(cutoffDate.getMonth() - 12);

        // Get languages from recent repos (last 12 months)
        const recentRepos = sortedRepos.filter(repo => new Date(repo.createdAt) > cutoffDate);
        const olderRepos = sortedRepos.filter(repo => new Date(repo.createdAt) <= cutoffDate);

        const recentLanguages = new Set(
            recentRepos.flatMap(repo => repo.languages.map(l => l.node.name))
        );
        const olderLanguages = new Set(
            olderRepos.flatMap(repo => repo.languages.map(l => l.node.name))
        );

        // Find new languages
        const newLanguages = Array.from(recentLanguages).filter(lang => !olderLanguages.has(lang));

        // Identify emerging stacks (languages used in multiple recent projects)
        const languageFrequency = new Map<string, number>();
        for (const repo of recentRepos) {
            for (const lang of repo.languages) {
                languageFrequency.set(lang.node.name, (languageFrequency.get(lang.node.name) || 0) + 1);
            }
        }

        const emergingStacks = Array.from(languageFrequency.entries())
            .filter(([_, count]) => count >= 2)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([lang, _]) => lang);

        // Generate evolution summary
        let evolution = '';
        if (newLanguages.length > 0) {
            evolution = `Expanded into ${newLanguages.slice(0, 3).join(', ')}. `;
        }
        if (emergingStacks.length > 0) {
            evolution += `Focusing on ${emergingStacks.join(', ')} technologies.`;
        }
        if (!evolution) {
            evolution = 'Maintaining consistent tech stack expertise.';
        }

        return {
            newLanguages: newLanguages.slice(0, 5),
            emergingStacks,
            evolution,
        };
    }

    /**
     * Generate executive summary (3-sentence bio)
     */
    static generateExecutiveSummary(
        techStack: TechStackMatrix,
        discipline: DisciplineScore,
        collaboration: CollaborationIndex,
        totalCommits: number
    ): string {
        const primarySkills = techStack.primary.slice(0, 3).map(l => l.language).join(', ');

        const sentence1 = `Experienced developer specializing in ${primarySkills} with ${totalCommits}+ commits across professional projects.`;

        const sentence2 = discipline.score > 70
            ? `Demonstrates strong engineering discipline with ${discipline.breakdown.testCoverage}% test coverage and ${discipline.breakdown.documentationQuality}% documentation quality.`
            : `Building expertise in software engineering best practices with focus on code quality and documentation.`;

        const sentence3 = collaboration.level === 'Lead' || collaboration.level === 'Senior'
            ? `${collaboration.level}-level contributor with proven track record of code reviews and technical leadership.`
            : `${collaboration.level} engineer with growing collaboration skills and ${collaboration.details.reviewPercentage}% review participation rate.`;

        return `${sentence1} ${sentence2} ${sentence3}`;
    }
}
