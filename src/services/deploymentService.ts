// src/services/deploymentService.ts

export class DeploymentService {
  private githubToken: string;

  constructor() {
    this.githubToken = process.env.GITHUB_TOKEN || '';
  }

  // 1. Create a public repository on GitHub (auto_init disabled to prevent SHA conflicts)
  async createGitHubRepo(repoName: string, description: string) {
    const response = await fetch('https://api.github.com/user/repos', {
      method: 'POST',
      headers: {
        Authorization: `token ${this.githubToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github.v3+json',
      },
      body: JSON.stringify({
        name: repoName,
        description: description,
        private: false,
        auto_init: false,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`GitHub Repo Creation Failed: ${errorData.message}`);
    }

    return await response.json();
  }

  // 2. Commit and upload files to GitHub repository
  async commitFileToRepo(
    owner: string,
    repo: string,
    filePath: string,
    content: string,
    commitMessage: string
  ) {
    const encodedContent = btoa(content);

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `token ${this.githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: commitMessage,
          content: encodedContent,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Commit Failed for ${filePath}: ${errorData.message}`);
    }

    return await response.json();
  }

  // 3. Trigger live build deployment on Vercel via Deploy Hook
  async triggerVercelDeploy(deployHookUrl?: string): Promise<boolean> {
    const targetUrl = deployHookUrl || process.env.VERCEL_DEPLOY_HOOK_URL;
    if (!targetUrl) {
      throw new Error('Vercel Deploy Hook URL missing.');
    }

    const response = await fetch(targetUrl, {
      method: 'POST',
    });

    return response.ok;
  }
}

export const deploymentService = new DeploymentService();