import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { getConfig } from './config.js';
import { GitHubClient } from './github-client.js';
import { AnalyticsEngine } from './analytics-engine.js';
import { HTMLReportGenerator } from './html-report-generator.js';
import { ReportGenerator } from './report-generator.js';
import { SkillReport } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use('/reports', express.static(path.join(__dirname, '../reports')));

// Serve landing page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Check rate limit endpoint
app.get('/rate-limit', async (req, res) => {
    try {
        const config = getConfig();
        const client = new GitHubClient(config);
        const rateLimit = await client.checkRateLimit();

        res.json({
            remaining: rateLimit.remaining,
            resetAt: rateLimit.resetAt,
            isLow: rateLimit.remaining < 100
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Analyze endpoint
app.post('/analyze', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    console.log(`\n🔍 Analyzing user: ${username}...`);

    try {
        // Load configuration
        const config = getConfig();
        config.username = username;

        // Initialize GitHub client
        const client = new GitHubClient(config);

        // Fetch data
        console.log('📦 Fetching repositories...');
        const repositories = await client.fetchRepositories();

        if (repositories.length === 0) {
            return res.status(404).json({ error: 'No repositories found for this user' });
        }

        console.log('📊 Fetching commit activity...');
        const commitCalendar = await client.fetchCommitActivity(config.analysisMonths);

        console.log('🤝 Fetching collaboration data...');
        const collaborationData = await client.fetchCollaborationData();

        console.log('👤 Fetching user profile...');
        const userProfile = await client.fetchUserProfile();

        // Calculate analytics
        console.log('⚡ Running analytics engine...');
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

        // Build report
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

        // Generate reports
        console.log('📄 Generating reports...');
        const outputDir = './reports';

        await ReportGenerator.generateJSON(report, outputDir);
        await ReportGenerator.generateMarkdown(report, outputDir);
        const htmlPath = await HTMLReportGenerator.generateHTML(report, outputDir);

        // Get relative URL for the HTML report
        const reportFilename = path.basename(htmlPath);
        const reportUrl = `/reports/${reportFilename}`;

        console.log(`✅ Analysis complete for ${username}!`);
        console.log(`   Report: ${reportUrl}\n`);

        res.json({
            success: true,
            username,
            reportUrl,
            message: 'Analysis complete!'
        });

    } catch (error: any) {
        console.error(`❌ Error analyzing ${username}:`, error.message);
        res.status(500).json({
            error: error.message || 'Analysis failed'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║   🎯 GitSkill Insights - Web Interface                   ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');
    console.log(`🌐 Server running at: http://localhost:${PORT}`);
    console.log(`📊 Open in browser to start analyzing developers!\n`);
    console.log('Press Ctrl+C to stop the server\n');

    // Auto-open browser
    const url = `http://localhost:${PORT}`;
    const command = process.platform === 'win32' ? `start "" "${url}"` :
        process.platform === 'darwin' ? `open "${url}"` :
            `xdg-open "${url}"`;
    exec(command);
});
