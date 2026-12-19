import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { url, targetSelector } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'Target URL is required.' }, { status: 400 });
    }

    // Format URL protocol
    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    const targetOrigin = new URL(formattedUrl).origin;

    // Server-side fetch to bypass client CORS, X-Frame-Options, and auth redirects
    const response = await fetch(formattedUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch target URL. Status code: ${response.status}` },
        { status: response.status }
      );
    }

    let html = await response.text();

    // Inject <base> tag so relative assets (CSS, images, JS) load from origin domain
    if (!html.includes('<base')) {
      html = html.replace('<head>', `<head><base href="${targetOrigin}/">`);
    }

    // Strip frame-busting scripts, meta redirects, and SSO security blocks
    html = html
      .replace(/<meta[^>]*http-equiv=["']?refresh["']?[^>]*>/gi, '')
      .replace(/if\s*\(top\s*!==\s*self\)[^}]*/gi, '');

    return NextResponse.json({
      success: true,
      html,
      targetSelector: targetSelector || 'body',
    });
  } catch (error: any) {
    console.error('Universal Proxy Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process target URL.' },
      { status: 500 }
    );
  }
}