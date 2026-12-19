import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const VALID_TEAM_SIZES = new Set(['1-5', '6-20', '20+']);
const VALID_REFERRAL_SOURCES = new Set(['warm_outreach', 'landing_page', 'direct']);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeWebsiteUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > 255 || !isValidEmail(email)) {
      return NextResponse.json({ error: 'A valid work email is required' }, { status: 400 });
    }

    const name =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim().slice(0, 120)
        : null;

    const agencyName =
      typeof body.agencyName === 'string' && body.agencyName.trim()
        ? body.agencyName.trim().slice(0, 160)
        : null;

    const websiteUrl = normalizeWebsiteUrl(body.websiteUrl);
    if (body.websiteUrl && !websiteUrl) {
      return NextResponse.json({ error: 'Please enter a valid website URL' }, { status: 400 });
    }

    const teamSize =
      typeof body.teamSize === 'string' && VALID_TEAM_SIZES.has(body.teamSize.trim())
        ? body.teamSize.trim()
        : null;

    const needsWhiteLabel = Boolean(body.needsWhiteLabel);

    const referralSource =
      typeof body.referralSource === 'string' &&
      VALID_REFERRAL_SOURCES.has(body.referralSource.trim())
        ? body.referralSource.trim()
        : 'warm_outreach';

    const existing = await prisma.waitlistEntry.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        status: true,
        createdAt: true,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          ok: true,
          alreadyRegistered: true,
          entry: existing,
          message: 'This email is already on the Bubbles OS pilot waitlist.',
        },
        { status: 200 }
      );
    }

    const entry = await prisma.waitlistEntry.create({
      data: {
        email,
        name,
        agencyName,
        websiteUrl,
        teamSize,
        needsWhiteLabel,
        referralSource,
        status: 'PENDING',
      },
      select: {
        id: true,
        email: true,
        agencyName: true,
        teamSize: true,
        needsWhiteLabel: true,
        status: true,
        referralSource: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        alreadyRegistered: false,
        entry,
        message: 'Added to the Bubbles OS free-trial pilot waitlist.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Waitlist POST Error]:', err);
    return NextResponse.json({ error: 'Failed to join waitlist' }, { status: 500 });
  }
}