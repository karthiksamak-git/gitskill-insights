import dotenv from 'dotenv';
import { GitHubConfig } from './types.js';

dotenv.config();

export function getConfig(): GitHubConfig {
    const token = process.env.GITHUB_TOKEN;
    const username = process.env.GITHUB_USERNAME || '';

    if (!token || token === 'your_github_token_here') {
        throw new Error(
            '❌ GitHub token not configured. Please:\n' +
            '1. Run: ./setup.ps1\n' +
            '2. Add your GitHub Personal Access Token\n' +
            '3. Generate token at: https://github.com/settings/tokens\n' +
            '4. Required scopes: repo, read:user, read:org'
        );
    }

    return {
        token,
        username, // Can be empty - will be set by CLI
        rateLimitThreshold: parseInt(process.env.RATE_LIMIT_THRESHOLD || '100'),
        analysisMonths: parseInt(process.env.ANALYSIS_MONTHS || '12')
    };
}

export function validateConfig(config: GitHubConfig): void {
    if (config.token.length < 20) {
        throw new Error('❌ Invalid GitHub token format');
    }

    if (config.username.length < 1) {
        throw new Error('❌ Invalid GitHub username');
    }

    console.log('✅ Configuration validated');
    console.log(`📊 Analyzing user: ${config.username}`);
    console.log(`📅 Time window: Last ${config.analysisMonths} months\n`);
}
