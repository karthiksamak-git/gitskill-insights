# 🎯 GitSkill Insights – Automated Developer Competency Profiling Engine

> **Turn Github Data into Professional Competency Reports**

GitSkill Insights is a powerful analytics engine that transforms raw GitHub repository data into professional **Skill Competency Reports**. It evaluates code quality, collaboration habits, technical depth, and consistency to provide a comprehensive profile of any developer.

---

## 📸 **Screenshots**

### **Landing Page**
*(Add screenshot of the landing page here)*
`screenshots/landing-page.png`

### **Report Dashboard**
*(Add screenshot of the HTML dashboard here)*
`screenshots/dashboard.png`

---

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)

---

## 🌟 Features

### Data-Driven Analytics
- **📊 Tech Stack Matrix**: Categorizes languages into Primary (>15%), Secondary (5-15%), and Familiar (<5%)
- **🎓 Development Discipline Score**: Weighted analysis of test coverage, documentation quality, and project maturity
- **🤝 Collaboration Index**: Evaluates code review participation and leadership potential
- **⚡ Activity Velocity**: Analyzes commit patterns, peak productivity periods, and consistency
- **📈 Growth Trend**: Tracks tech stack evolution over time

### Industry-Ready Reports
- **Executive Summary**: Auto-generated 3-sentence professional bio
- **Project Highlights**: Top 3 repositories ranked by complexity and impact
- **Multiple Formats**: JSON and Markdown output for maximum flexibility
- **Beautiful Console Output**: Real-time progress with color-coded metrics

### Robust Architecture
- **Rate Limit Management**: Intelligent API cost tracking with auto-pause
- **Secure Authentication**: Environment-based token handling (never hardcoded)
- **Privacy First**: Public data only (or aggregate statistics for private repos)
- **TypeScript**: Fully typed for reliability and developer experience

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18.0.0 or higher
- **npm** or **yarn**
- **GitHub Personal Access Token** (see setup below)

### Installation

1. **Clone the repository**
\`\`\`bash
git clone <repository-url>
cd "GitSkill Insights – Automated Developer Competency Profiling Engine"
\`\`\`

2. **Install dependencies**
\`\`\`bash
npm install
\`\`\`

3. **Configure environment**
\`\`\`bash
# Copy the example environment file
cp .env.example .env
\`\`\`

4. **Add your GitHub credentials to `.env`**
\`\`\`env
GITHUB_TOKEN=ghp_your_actual_token_here
GITHUB_USERNAME=your_github_username
\`\`\`

### Generating a GitHub Token

1. Go to [GitHub Settings → Developer Settings → Personal Access Tokens](https://github.com/settings/tokens)
2. Click **"Generate new token (classic)"**
3. Select the following scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `read:user` (Read user profile data)
   - ✅ `read:org` (Read organization data)
4. Copy the generated token and paste it into your `.env` file

---

## 📖 Usage

### Run Analysis
\`\`\`bash
npm run dev
\`\`\`

This will:
1. Fetch all your repositories (excluding forks)
2. Analyze language distributions
3. Calculate discipline, collaboration, and velocity scores
4. Generate comprehensive reports in `./reports/`

### Advanced Options
\`\`\`bash
# Analyze a different user (overrides .env)
npm run dev analyze -- -u octocat

# Custom output directory
npm run dev analyze -- -o ./custom-reports

# Generate only JSON
npm run dev analyze -- --json-only

# Generate only Markdown
npm run dev analyze -- --markdown-only
\`\`\`

### View Current Config
\`\`\`bash
npm run dev config
\`\`\`

---

## 📊 Report Structure

### JSON Report
\`\`\`json
{
  "metadata": {
    "username": "your-username",
    "generatedAt": "2024-12-24T...",
    "analysisWindow": "Last 12 months"
  },
  "executiveSummary": "Experienced developer specializing in...",
  "skillRadar": {
    "primary": [...],
    "secondary": [...],
    "familiar": [...]
  },
  "scores": {
    "discipline": { "score": 85, "breakdown": {...} },
    "collaboration": { "level": "Senior", ... },
    "velocity": { "commitsPerMonth": 42, ... }
  },
  "projectHighlights": [...],
  "growthTrend": {...}
}
\`\`\`

### Markdown Report
Beautiful, human-readable format with:
- Executive summary
- Tech stack breakdown with percentages
- Performance scores with analysis
- Top projects with complexity ratings
- Growth trends and evolution summary

---

## 🧮 Scoring Algorithms

### Tech Stack Matrix
- **Primary Skills**: Languages representing >15% of total codebase
- **Secondary Skills**: 5-15% of codebase
- **Familiar**: <5% exposure

### Development Discipline Score (0-100)
\`\`\`
Score = (TestCoverage × 0.4) + (Documentation × 0.3) + (Maturity × 0.3)
\`\`\`
- **Test Coverage**: Presence of `/tests` directory
- **Documentation**: `/docs` folder + README quality
- **Maturity**: Commit count, descriptions, issues/PRs

### Collaboration Index
\`\`\`
Review % = (PRs Reviewed / Total Commits) × 100
\`\`\`
- **Lead**: >50% review participation
- **Senior**: 20-50%
- **Mid-Level**: 5-20%
- **Junior**: <5%

### Activity Velocity
- **Commits/Month**: Average over analysis window
- **Peak Period**: Month with highest activity
- **Consistency**: Inverse of standard deviation
- **Trend**: Recent 3 months vs. first 3 months

---

## 🛠️ Technical Details

### Architecture
\`\`\`
src/
├── index.ts              # CLI entry point
├── config.ts             # Environment configuration
├── types.ts              # TypeScript definitions
├── github-client.ts      # GraphQL API client
├── analytics-engine.ts   # Scoring algorithms
└── report-generator.ts   # Output formatting
\`\`\`

### Technologies
- **Runtime**: Node.js with TypeScript
- **API**: GitHub GraphQL API v4
- **CLI**: Commander.js
- **UI**: Chalk (colors) + Ora (spinners)

### Rate Limit Management
- Checks remaining quota before each query
- Warns when <100 requests remain
- Errors when <10 (prevents lockout)
- Displays reset time

---

## 🔒 Security & Privacy

✅ **Secure Token Handling**
- Tokens stored in `.env` (gitignored)
- Never logged or exposed
- Supports OAuth2 tokens

✅ **Data Privacy**
- Public repositories analyzed by default
- Private repo data aggregated (no raw code)
- All processing happens locally
- No data sent to third parties

---

## 📈 Sample Output

\`\`\`
🎯 GitSkill Insights - Developer Competency Report
================================================================================

👤 Username: @johndoe
📅 Generated: 12/24/2024, 11:30:00 PM
⏱️  Analysis Window: Last 12 months

📊 Executive Summary:
   Experienced developer specializing in TypeScript, Python, JavaScript with 
   1,247 commits across professional projects. Demonstrates strong engineering 
   discipline with 78% test coverage and 85% documentation quality. Senior-level 
   contributor with proven track record of code reviews and technical leadership.

💻 Top Skills:
   • TypeScript - 42.3%
   • Python - 28.7%
   • JavaScript - 18.2%

📈 Scores:
   🎓 Discipline: 82/100
   🤝 Collaboration: Senior
   ⚡ Activity: 103.9 commits/month (Increasing)

🏆 Top Projects:
   1. awesome-devtools (⭐ 234)
   2. ml-pipeline (⭐ 89)
   3. react-dashboard (⭐ 56)
\`\`\`

---

## 🤝 Contributing

Contributions are welcome! This is a data-driven tool, so improvements to scoring algorithms are particularly valuable.

### Areas for Enhancement
- Additional metrics (code review turnaround time, bug fix rate)
- Language-specific expertise depth
- Framework/library detection
- Team collaboration patterns
- Historical trend visualization

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

Built with:
- [Octokit GraphQL](https://github.com/octokit/graphql.js) - GitHub API client
- [Commander](https://github.com/tj/commander.js) - CLI framework
- [Chalk](https://github.com/chalk/chalk) - Terminal styling
- [Ora](https://github.com/sindresorhus/ora) - Loading spinners

---

## 📧 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

---

**⭐ If this tool helped you land a job or showcase your skills, consider giving it a star!**
