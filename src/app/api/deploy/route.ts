import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { repoName, files, htmlContent } = await req.json();

    const vercelToken = process.env.VERCEL_TOKEN;
    const projectId = process.env.VERCEL_PROJECT_ID;

    // Validate environment variable configurations
    if (!vercelToken) {
      return NextResponse.json(
        { success: false, error: 'VERCEL_TOKEN is missing in environment variables.' },
        { status: 400 }
      );
    }

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'VERCEL_PROJECT_ID is missing in environment variables.' },
        { status: 400 }
      );
    }

    // Process files payload or fall back to single HTML file string
    let vercelFiles: Array<{ file: string; data: string }> = [];

    if (Array.isArray(files) && files.length > 0) {
      vercelFiles = files.map((file: { path?: string; file?: string; content?: string; data?: string }) => ({
        file: file.path || file.file || 'index.html',
        data: file.content || file.data || '',
      }));
    } else if (htmlContent) {
      vercelFiles = [
        {
          file: 'index.html',
          data: htmlContent,
        },
      ];
    } else {
      return NextResponse.json(
        { success: false, error: 'No files or htmlContent provided for deployment.' },
        { status: 400 }
      );
    }

    // Trigger Vercel Direct File Deployment API tied explicitly to project ID
    const vercelRes = await fetch(
      `https://api.vercel.com/v13/deployments?projectId=${projectId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vercelToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: repoName || 'bubbles-build-preview-app',
          target: 'production',
          files: vercelFiles,
          projectSettings: {
            framework: null,
          },
        }),
      }
    );

    const vercelData = await vercelRes.json();

    if (!vercelRes.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: vercelData.error?.message || 'Vercel Deployment Failed',
          details: vercelData.error || null 
        },
        { status: vercelRes.status }
      );
    }

    // Verify deployment URL formatting
    const rawUrl = vercelData.url || vercelData.alias?.[0];
    const formattedUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;

    return NextResponse.json({
      success: true,
      deployUrl: formattedUrl,
      deploymentId: vercelData.id,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}