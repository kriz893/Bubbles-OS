// src/app/api/agent/route.ts

import { NextResponse } from 'next/server';
import { deploymentService } from '@/services/deploymentService';

export async function POST(req: Request) {
  try {
    const { prompt, repoName, files } = await req.json();

    // 1. Detect if the user intent is deployment
    const isDeployIntent = prompt.toLowerCase().includes('deploy') || prompt.toLowerCase().includes('github');

    if (isDeployIntent && repoName && files) {
      // Execute continuous deployment tool call
      const repoData = await deploymentService.createGitHubRepo(repoName, 'Deployed via Bubbles AI Voice');
      
      for (const file of files) {
        await deploymentService.commitFileToRepo(
          repoData.owner.login,
          repoName,
          file.path,
          file.content,
          `Automated commit via Bubbles AI`
        );
      }

      if (process.env.VERCEL_DEPLOY_HOOK_URL) {
        await deploymentService.triggerVercelDeploy();
      }

      return NextResponse.json({
        speechResponse: `I have created the GitHub repository ${repoName} and deployed your files successfully.`,
        repoUrl: repoData.html_url,
        status: 'deployed',
      });
    }

    return NextResponse.json({
      speechResponse: "I am ready. Ask me to generate code or deploy your project.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { speechResponse: "Sorry, I encountered an error during deployment.", error: error.message },
      { status: 500 }
    );
  }
}