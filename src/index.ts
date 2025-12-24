#!/usr/bin/env node

import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import { Command } from 'commander';
import readline from 'readline';
import { getConfig, validateConfig } from './config.js';
import { GitHubClient } from './github-client.js';
import { AnalyticsEngine } from './analytics-engine.js';
import { ReportGenerator } from './report-generator.js';
import { HTMLReportGenerator } from './html-report-generator.js';
import { SkillReport } from './types.js';

const program = new Command();

// Helper function to prompt for input
async function promptUsername(): Promise<string> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question(chalk.cyan('👤 Enter GitHub username to analyze: '), (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

program
    .name('gitskill-insights')
    .description('🎯 GitSkill Insights - Automated Developer Competency Profiling Engine')
    .version('1.0.0');

program
    .command('analyze')
    .description('Analyze a GitHub profile and generate competency report')
    .option('-u, --username <username>', 'GitHub username to analyze')
    .option('-o, --output <dir>', 'Output directory for reports', './reports')
    .option('--json-only', 'Generate only JSON report')
    .option('--markdown-only', 'Generate only Markdown report')
    .action(async (options) => {
        console.clear();
        console.log(chalk.cyan.bold('\n🎯 GitSkill Insights - Developer Profiling Engine\n'));

        try {
            // Load configuration (token from .env)
            const config = getConfig();

            // Get username - priority: CLI arg > prompt user
            let username = options.username;

            if (!username) {
                username = await promptUsername();
            }

            if (!username) {
                throw new Error('Username is required');
            }

            config.username = username;
            validateConfig(config);

            // Initialize GitHub client
            const client = new GitHubClient(config);

            // Step 1: Fetch repositories
            const spinner1 = ora('Fetching repository data...').start();
            const repositories = await client.fetchRepositories();
            spinner1.succeed(chalk.green(`Fetched ${repositories.length} repositories`));

            if (repositories.length === 0) {
                throw new Error('No repositories found for this user');
            }

            // Step 2: Fetch commit activity
            const spinner2 = ora('Analyzing commit activity...').start();
            const commitCalendar = await client.fetchCommitActivity(config.analysisMonths);
            spinner2.succeed(chalk.green('Commit activity analyzed'));

            // Step 3: Fetch collaboration data
            const spinner3 = ora('Fetching collaboration metrics...').start();
            const collaborationData = await client.fetchCollaborationData();
            spinner3.succeed(chalk.green('Collaboration data fetched'));

            // Step 4: Fetch user profile
            const spinner4 = ora('Fetching user profile...').start();
            const userProfile = await client.fetchUserProfile();
            spinner4.succeed(chalk.green('User profile fetched'));

            // Step 5: Calculate analytics
            const spinner5 = ora('Running analytics engine...').start();

            const techStack = AnalyticsEngine.calculateTechStack(repositories);
            const discipline = AnalyticsEngine.calculateDisciplineScore(repositories);
            const collaboration = AnalyticsEngine.calculateCollaborationIndex(repositories, collaborationData);
            const velocity = AnalyticsEngine.calculateActivityVelocity(commitCalendar, config.analysisMonths);
            const projectHighlights = AnalyticsEngine.identifyProjectHighlights(repositories);
            const growthTrend = AnalyticsEngine.analyzeGrowthTrend(repositories);

            const totalCommits = repositories.reduce(
                (sum, repo) => sum + (repo.defaultBranchRef?.target?.history?.totalCount || 0),
                0
            );

            const executiveSummary = AnalyticsEngine.generateExecutiveSummary(
                techStack,
                discipline,
                collaboration,
                totalCommits
            );

            spinner5.succeed(chalk.green('Analytics complete'));

            // Step 6: Build report
            const report: SkillReport = {
                metadata: {
                    username: config.username,
                    generatedAt: new Date().toISOString(),
                    analysisWindow: `Last ${config.analysisMonths} months`,
                },
                executiveSummary,
                skillRadar: techStack,
                scores: {
                    discipline,
                    collaboration,
                    velocity,
                },
                projectHighlights,
                growthTrend,
                rawMetrics: {
                    totalRepositories: repositories.length,
                    totalCommits,
                    totalStars: repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0),
                    totalForks: repositories.reduce((sum, repo) => sum + repo.forkCount, 0),
                },
            };

            // Step 7: Display in console
            ReportGenerator.displayConsole(report);

            // Step 8: Generate output files
            const spinner6 = ora('Generating reports...').start();

            const outputDir = options.output;
            const files: string[] = [];

            if (!options.markdownOnly) {
                const jsonPath = await ReportGenerator.generateJSON(report, outputDir);
                files.push(jsonPath);
            }

            if (!options.jsonOnly) {
                const mdPath = await ReportGenerator.generateMarkdown(report, outputDir);
                files.push(mdPath);
            }

            // Always generate interactive HTML report
            const htmlPath = await HTMLReportGenerator.generateHTML(report, outputDir);
            files.push(htmlPath);

            spinner6.succeed(chalk.green('Reports generated'));

            // Success message
            console.log(chalk.green.bold('\n✅ Success! Reports generated:\n'));
            files.forEach(file => {
                const ext = file.split('.').pop();
                const icon = ext === 'html' ? '🌐' : ext === 'json' ? '📊' : '📄';
                console.log(chalk.cyan(`   ${icon} ${file}`));
            });

            console.log(chalk.yellow('\n💡 Tip: Share these reports with recruiters and hiring managers!'));
            console.log(chalk.magenta(`🌐 Opening interactive report in browser...`));
            console.log(chalk.gray(`💡 To analyze another user, run: ${chalk.white('npm run dev analyze')}\n`));

            // Auto-open HTML report in browser
            const { exec } = await import('child_process');
            const absolutePath = path.resolve(htmlPath);

            if (process.platform === 'win32') {
                // Windows: start command needs empty title "" before the file path
                exec(`start "" "${absolutePath}"`);
            } else if (process.platform === 'darwin') {
                // macOS
                exec(`open "${absolutePath}"`);
            } else {
                // Linux
                exec(`xdg-open "${absolutePath}"`);
            }


        } catch (error: any) {
            console.error(chalk.red.bold('\n❌ Error:'), chalk.red(error.message));
            console.error(chalk.gray('\nStack trace:'), chalk.gray(error.stack));
            process.exit(1);
        }
    });

program
    .command('config')
    .description('Display current configuration')
    .action(() => {
        try {
            const config = getConfig();
            console.log(chalk.cyan.bold('\n📋 Current Configuration:\n'));
            console.log(chalk.gray('Token:'), chalk.white('*'.repeat(40)));
            console.log(chalk.gray('Rate Limit Threshold:'), chalk.white(config.rateLimitThreshold));
            console.log(chalk.gray('Analysis Months:'), chalk.white(config.analysisMonths));
            console.log(chalk.yellow('\n💡 Username will be prompted when you run analyze\n'));
        } catch (error: any) {
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    });

// Default command
if (process.argv.length === 2) {
    console.log(chalk.cyan.bold('\n🎯 GitSkill Insights - Developer Profiling Engine\n'));
    console.log('📊 Analyze ANY GitHub developer\'s competency!\n');
    console.log('Usage:');
    console.log(chalk.gray('  npm run dev analyze              ') + '- Analyze any user (will prompt for username)');
    console.log(chalk.gray('  npm run dev analyze -u username  ') + '- Analyze specific user');
    console.log(chalk.gray('  npm run dev config               ') + '- Show current configuration\n');
    console.log('Examples:');
    console.log(chalk.yellow('  npm run dev analyze -u torvalds  ') + '- Analyze Linus Torvalds');
    console.log(chalk.yellow('  npm run dev analyze -u gaearon   ') + '- Analyze Dan Abramov');
    console.log(chalk.yellow('  npm run dev analyze              ') + '- Analyze anyone (interactive)\n');
    console.log('First time setup:');
    console.log(chalk.gray('  1. Run: ') + chalk.white('./setup.ps1'));
    console.log(chalk.gray('  2. Enter your GitHub token (only needed once)'));
    console.log(chalk.gray('  3. Run: ') + chalk.white('npm run dev analyze\n'));
    process.exit(0);
}

program.parse();
