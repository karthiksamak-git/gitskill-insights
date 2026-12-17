<picture><img src=".github/cover.svg" width="100%" alt="GitSkill Insights"></picture>

**GitSkill Insights** turns GitHub repository metadata into a language breakdown, activity summary and collaboration report. Use the CLI for repeatable exports or the web interface to explore a profile.

[CLI](src/index.ts) · [Analytics](src/analytics-engine.ts) · [GitHub client](src/github-client.ts) · [Report formats](src/report-generator.ts)

## Quick start

Use Node.js and npm from the repository root.

```sh
npm install
npm run build
```

Copy [.env.example](.env.example) to a local `.env`. Set `GITHUB_TOKEN` for the repositories you are authorized to analyze and `GITHUB_USERNAME` for the account. Keep the token local. The optional `ANALYSIS_MONTHS` and `RATE_LIMIT_THRESHOLD` settings control the analysis window and request budget.

```sh
npm run analyze -- --username karthiksamak-git --output ./reports
```

Open the generated HTML report and compare the repository list with the expected original projects. The CLI also generates JSON and Markdown. The `--json-only` and `--markdown-only` switches select the text export while the HTML report is still generated.

## Web interface

Run `npm run web` and visit `http://localhost:3000/`. The [Express server](src/web-server.ts) handles analysis, serves generated reports and exposes a rate-limit check. Keep the server local when results include nonpublic repository information.

| Profile lookup | Dashboard |
| --- | --- |
| ![Profile entry form](screenshots/landing-page.png) | ![Analytics dashboard](screenshots/dashboard.png) |

## Interpret the report

- **Repository selection.** The client excludes forks when collecting original projects. Access permissions affect the visible sample.
- **Project structure.** A tests folder, documentation and repository activity contribute to the discipline score. A folder alone cannot establish code coverage.
- **Languages and collaboration.** Language proportions and review activity describe the repositories analyzed. They cannot establish individual skill or work done outside GitHub.

## Verification

Run the build and generate a report for a known account. Compare the JSON and HTML summaries and verify that a fork is excluded. The current `npm test` script prints a placeholder message. Inspect the output directly until automated tests are added.
