import { graphql } from '@octokit/graphql';
import { Repository, RateLimit, CollaborationData, GitHubConfig } from './types.js';

export class GitHubClient {
    private client: typeof graphql;
    private username: string;
    private rateLimitThreshold: number;

    constructor(config: GitHubConfig) {
        this.client = graphql.defaults({
            headers: {
                authorization: `token ${config.token}`,
            },
        });
        this.username = config.username;
        this.rateLimitThreshold = config.rateLimitThreshold;
    }

    /**
     * Check GitHub API rate limit status
     */
    async checkRateLimit(): Promise<RateLimit> {
        try {
            const result: any = await this.client(`
        query {
          rateLimit {
            remaining
            resetAt
            cost
          }
        }
      `);

            const rateLimit = result.rateLimit;

            if (rateLimit.remaining < this.rateLimitThreshold) {
                const resetTime = new Date(rateLimit.resetAt).toLocaleString();
                console.warn(`⚠️  Rate limit low: ${rateLimit.remaining} remaining. Resets at ${resetTime}`);

                if (rateLimit.remaining < 10) {
                    throw new Error(`❌ Rate limit critically low (${rateLimit.remaining}). Please wait until ${resetTime}`);
                }
            }

            return rateLimit;
        } catch (error: any) {
            throw new Error(`Failed to check rate limit: ${error.message}`);
        }
    }

    /**
     * Fetch user's repositories with comprehensive data
     */
    async fetchRepositories(): Promise<Repository[]> {
        await this.checkRateLimit();

        const query = `
      query($username: String!, $cursor: String) {
        user(login: $username) {
          repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, orderBy: {field: UPDATED_AT, direction: DESC}) {
            pageInfo {
              hasNextPage
              endCursor
            }
            nodes {
              name
              description
              stargazerCount
              forkCount
              isFork
              createdAt
              updatedAt
              languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
                edges {
                  size
                  node {
                    name
                    color
                  }
                }
              }
              defaultBranchRef {
                target {
                  ... on Commit {
                    history {
                      totalCount
                    }
                  }
                }
              }
              pullRequests {
                totalCount
              }
              issues(states: CLOSED) {
                totalCount
              }
              tests: object(expression: "HEAD:tests") {
                id
              }
              docs: object(expression: "HEAD:docs") {
                id
              }
              readme: object(expression: "HEAD:README.md") {
                id
              }
            }
          }
        }
      }
    `;

        let allRepositories: Repository[] = [];
        let hasNextPage = true;
        let cursor: string | null = null;

        console.log('📦 Fetching repositories...');

        while (hasNextPage) {
            try {
                const result: any = await this.client(query, {
                    username: this.username,
                    cursor,
                });

                const repos = result.user.repositories;

                // Transform repository data
                const transformedRepos = repos.nodes.map((repo: any) => ({
                    name: repo.name,
                    description: repo.description,
                    stargazerCount: repo.stargazerCount,
                    forkCount: repo.forkCount,
                    isFork: repo.isFork,
                    languages: repo.languages.edges,
                    defaultBranchRef: repo.defaultBranchRef,
                    hasTestsFolder: !!repo.tests,
                    hasDocsFolder: !!repo.docs,
                    hasReadme: !!repo.readme,
                    pullRequests: repo.pullRequests,
                    issues: repo.issues,
                    createdAt: repo.createdAt,
                    updatedAt: repo.updatedAt,
                }));

                allRepositories = [...allRepositories, ...transformedRepos];

                hasNextPage = repos.pageInfo.hasNextPage;
                cursor = repos.pageInfo.endCursor;

                console.log(`  ✓ Fetched ${allRepositories.length} repositories...`);
            } catch (error: any) {
                throw new Error(`Failed to fetch repositories: ${error.message}`);
            }
        }

        // Filter out forked repositories
        const ownRepos = allRepositories.filter(repo => !repo.isFork);
        console.log(`✅ Found ${ownRepos.length} original repositories (${allRepositories.length - ownRepos.length} forks excluded)\n`);

        return ownRepos;
    }

    /**
     * Fetch commit activity for the last N months
     */
    async fetchCommitActivity(months: number = 12): Promise<any> {
        await this.checkRateLimit();

        const since = new Date();
        since.setMonth(since.getMonth() - months);

        const query = `
      query($username: String!, $from: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from) {
            contributionCalendar {
              totalContributions
              months {
                name
                year
                totalWeeks
              }
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
          }
        }
      }
    `;

        try {
            const result: any = await this.client(query, {
                username: this.username,
                from: since.toISOString(),
            });

            console.log('📊 Fetched commit activity data\n');
            return result.user.contributionsCollection.contributionCalendar;
        } catch (error: any) {
            throw new Error(`Failed to fetch commit activity: ${error.message}`);
        }
    }

    /**
     * Fetch collaboration metrics (PRs, reviews, issues)
     */
    async fetchCollaborationData(): Promise<CollaborationData> {
        await this.checkRateLimit();

        const query = `
      query($username: String!) {
        user(login: $username) {
          pullRequests(first: 1) {
            totalCount
          }
          contributionsCollection {
            pullRequestReviewContributions(first: 1) {
              totalCount
            }
            issueContributions(first: 1) {
              totalCount
            }
          }
          issueComments(first: 1) {
            totalCount
          }
        }
      }
    `;

        try {
            const result: any = await this.client(query, {
                username: this.username,
            });

            const data = {
                pullRequestsAuthored: result.user.pullRequests.totalCount,
                pullRequestsReviewed: result.user.contributionsCollection.pullRequestReviewContributions.totalCount,
                issuesClosed: result.user.contributionsCollection.issueContributions.totalCount,
                comments: result.user.issueComments.totalCount,
            };

            console.log('🤝 Fetched collaboration data\n');
            return data;
        } catch (error: any) {
            throw new Error(`Failed to fetch collaboration data: ${error.message}`);
        }
    }

    /**
     * Fetch user profile information
     */
    async fetchUserProfile(): Promise<any> {
        const query = `
      query($username: String!) {
        user(login: $username) {
          name
          bio
          location
          company
          websiteUrl
          twitterUsername
          followers {
            totalCount
          }
          following {
            totalCount
          }
        }
      }
    `;

        try {
            const result: any = await this.client(query, {
                username: this.username,
            });

            console.log('👤 Fetched user profile\n');
            return result.user;
        } catch (error: any) {
            throw new Error(`Failed to fetch user profile: ${error.message}`);
        }
    }
}
