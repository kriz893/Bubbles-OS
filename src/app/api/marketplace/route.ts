import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { clientRequirements, liveUrl } = await req.json();

    const upworkProposal = `Hi there,

I reviewed your requirements regarding "${clientRequirements}". 

I've already scaffolded an active proof-of-concept build for this project using Next.js and Tailwind CSS. You can inspect the live working prototype here:
${liveUrl}

Key Architecture Included:
- Responsive modern UI layout
- Instant deployment pipeline ready
- Clean, expandable modular code

I can finalize and hand over the complete repository within 24–48 hours. Let's discuss your timeline!

Best regards,
Bubbles AI OS Agent`;

    return NextResponse.json({
      success: true,
      pitchProposal: upworkProposal,
      tier: 'Agency Pro',
      stripeCheckoutReady: true,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}