/**
 * Type Definitions for GitSkill Insights
 */

export interface GitHubConfig {
    token: string;
    username: string;
    rateLimitThreshold: number;
    analysisMonths: number;
}

export interface Repository {
    name: string;
    description: string | null;
    stargazerCount: number;
    forkCount: number;
    isFork: boolean;
    languages: LanguageEdge[];
    defaultBranchRef: {
        target: {
            history: {
                totalCount: number;
            };
        };
    } | null;
    hasTestsFolder: boolean;
    hasDocsFolder: boolean;
    hasReadme: boolean;
    pullRequests: {
        totalCount: number;
    };
    issues: {
        totalCount: number;
    };
    createdAt: string;
    updatedAt: string;
}

export interface LanguageEdge {
    size: number;
    node: {
        name: string;
        color: string;
    };
}

export interface CommitActivity {
    commitsByMonth: MonthlyCommits[];
    totalCommits: number;
    peakMonth: string;
    peakCount: number;
}

export interface MonthlyCommits {
    month: string;
    count: number;
}

export interface CollaborationData {
    pullRequestsAuthored: number;
    pullRequestsReviewed: number;
    issuesClosed: number;
    comments: number;
}

export interface RateLimit {
    remaining: number;
    resetAt: string;
    cost: number;
}

export interface TechStackMatrix {
    primary: LanguageStats[];
    secondary: LanguageStats[];
    familiar: LanguageStats[];
}

export interface LanguageStats {
    language: string;
    bytes: number;
    percentage: number;
    color: string;
}

export interface DisciplineScore {
    score: number;
    breakdown: {
        testCoverage: number;
        documentationQuality: number;
        projectMaturity: number;
    };
}

export interface CollaborationIndex {
    ratio: number;
    level: 'Junior' | 'Mid-Level' | 'Senior' | 'Lead';
    details: {
        codeWritten: number;
        codeReviewed: number;
        reviewPercentage: number;
    };
}

export interface ActivityVelocity {
    commitsPerMonth: number;
    peakPeriod: string;
    consistency: number;
    trend: 'Increasing' | 'Stable' | 'Decreasing';
}

export interface ProjectHighlight {
    name: string;
    description: string;
    stars: number;
    primaryLanguage: string;
    complexity: number;
    url: string;
}

export interface GrowthTrend {
    newLanguages: string[];
    emergingStacks: string[];
    evolution: string;
}

export interface SkillReport {
    metadata: {
        username: string;
        generatedAt: string;
        analysisWindow: string;
    };
    executiveSummary: string;
    skillRadar: TechStackMatrix;
    scores: {
        discipline: DisciplineScore;
        collaboration: CollaborationIndex;
        velocity: ActivityVelocity;
    };
    projectHighlights: ProjectHighlight[];
    growthTrend: GrowthTrend;
    rawMetrics: {
        totalRepositories: number;
        totalCommits: number;
        totalStars: number;
        totalForks: number;
    };
}
