import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { repoUrl } = await req.json();

    if (!repoUrl) {
      return NextResponse.json({ error: 'Repository URL is required.' }, { status: 400 });
    }

    // Extract owner and repo name from URL
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    const owner = match ? match[1] : '';
    const repo = match ? match[2].replace('.git', '') : '';

    const targetUrl = owner && repo 
      ? `https://api.github.com/repos/${owner}/${repo}`
      : repoUrl;

    const response = await fetch(targetUrl, {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'Bubbles-AI-App',
        ...(process.env.NEXT_PUBLIC_GITHUB_TOKEN && {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_GITHUB_TOKEN}`,
        }),
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || 'GitHub repository request failed.' },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, repoData: data });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'GitHub pathway failed.' },
      { status: 500 }
    );
  }
}