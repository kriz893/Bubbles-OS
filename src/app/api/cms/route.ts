import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { endpointUrl } = await req.json();

    if (!endpointUrl) {
      return NextResponse.json({ error: 'CMS Endpoint URL is required.' }, { status: 400 });
    }

    const response = await fetch(endpointUrl, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: 'CMS API returned an error status.' },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, cmsData: data });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'CMS pathway failed.' },
      { status: 500 }
    );
  }
}