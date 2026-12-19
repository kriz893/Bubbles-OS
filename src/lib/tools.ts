import { Octokit } from '@octokit/rest';
import axios from 'axios';

// Initialize GitHub client (requires process.env.GITHUB_TOKEN in production)
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN || '' });

export const agentTools = [
  // PATHWAY 1: GitHub Codebase Commits (Next.js / React / Vue)
  {
    name: 'github_commit_patch',
    description: 'Pushes code changes or fixes directly to a client GitHub repository.',
    parameters: {
      owner: 'GitHub username or org',
      repo: 'Repository name',
      path: 'File path (e.g. src/app/page.tsx)',
      content: 'New file content',
      commitMessage: 'Commit summary description',
    },
  },
  
  // PATHWAY 2: CMS & Headless APIs (Shopify / WordPress / Webflow)
  {
    name: 'cms_api_update',
    description: 'Updates site content or styles via CMS REST API endpoints.',
    parameters: {
      endpointUrl: 'Target CMS API endpoint URL',
      apiKey: 'Client API access token',
      payload: 'JSON update payload',
    },
  },

  // PATHWAY 3: Live Site URL Scraper (HTML/CSS Extraction for visual edits)
  {
    name: 'scrape_live_site',
    description: 'Fetches raw HTML/CSS from a live public URL to prepare visual design edits.',
    parameters: {
      targetUrl: 'Target website URL (e.g. https://client.com)',
    },
  },
];

// Unified Tool Executor
export async function executeTool(toolName: string, args: any) {
  switch (toolName) {
    
    // PATHWAY 1 EXECUTION: GitHub API
    case 'github_commit_patch': {
      try {
        console.log(`[GitHub Path] Fetching file SHA for ${args.path}...`);
        
        // 1. Get current file SHA (if it exists)
        let sha: string | undefined;
        try {
          const { data } = await octokit.repos.getContent({
            owner: args.owner,
            repo: args.repo,
            path: args.path,
          });
          if (!Array.isArray(data) && 'sha' in data) {
            sha = data.sha;
          }
        } catch {
          console.log(`[GitHub Path] File ${args.path} does not exist yet. Creating new file.`);
        }

        // 2. Commit updated code to GitHub
        const response = await octokit.repos.createOrUpdateFileContents({
          owner: args.owner,
          repo: args.repo,
          path: args.path,
          message: args.commitMessage || 'AI Agent Code Patch',
          content: Buffer.from(args.content).toString('base64'),
          sha,
        });

        return {
          success: true,
          message: `Successfully pushed live patch to GitHub: ${response.data.commit.html_url}`,
        };
      } catch (err: any) {
        return { success: false, error: `GitHub API error: ${err.message}` };
      }
    }

    // PATHWAY 2 EXECUTION: CMS REST APIs
    case 'cms_api_update': {
      try {
        console.log(`[CMS Path] Sending update request to ${args.endpointUrl}...`);
        const response = await axios.post(args.endpointUrl, args.payload, {
          headers: {
            Authorization: `Bearer ${args.apiKey}`,
            'Content-Type': 'application/json',
          },
        });
        return { success: true, message: 'CMS updated successfully', data: response.data };
      } catch (err: any) {
        return { success: false, error: `CMS API error: ${err.message}` };
      }
    }

    // PATHWAY 3 EXECUTION: Live Site Scraper
    case 'scrape_live_site': {
      try {
        console.log(`[Scraper Path] Fetching DOM from ${args.targetUrl}...`);
        const response = await axios.get(args.targetUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (BubblesAI Agent)' },
        });
        const htmlSnippet = response.data.substring(0, 500); // Preview sample
        return {
          success: true,
          message: `Scraped HTML successfully from ${args.targetUrl}`,
          preview: htmlSnippet,
        };
      } catch (err: any) {
        return { success: false, error: `Web Scraping error: ${err.message}` };
      }
    }

    default:
      throw new Error(`Unknown tool execution request: ${toolName}`);
  }
}