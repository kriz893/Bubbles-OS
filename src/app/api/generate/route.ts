import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getAutoSyncedDb } from '@/lib/db';
import { checkSubscription } from '@/lib/subscription';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface GeneratedPayload {
  projectName?: string;
  pitchProposal?: string;
  files: Record<string, string>;
}

export async function POST(req: Request) {
  try {
    // 1. Check if user has an active Pro subscription before proceeding
    const isPro = await checkSubscription();

    if (!isPro) {
      return NextResponse.json(
        { error: 'Pro subscription required to generate and deploy applications on Bubbles AI.' },
        { status: 403 }
      );
    }

    // 2. Trigger auto-sync connection before processing the payload
    const db = await getAutoSyncedDb();

    // Extract optional multi-tenancy identifiers and prompt details
    const { prompt, existingCode, targetSelector, userId, organizationId } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Supported production model
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const editInstruction = existingCode
      ? targetSelector
        ? `TARGETED ELEMENT EDIT:
Focus specifically on modifying the element matching the CSS selector "${targetSelector}".
Modify its styles, text content, or attributes according to this instruction: "${prompt}".
Preserve all other existing sections, JS route scripts, and Tailwind CDNs intact.`
        : `GENERAL REFINEMENT:
Modify the existing HTML code below based on this instruction: "${prompt}".
Keep existing layout structure intact and retain all head script tags.`
      : `New build prompt: ${prompt}`;

    const systemPrompt = `
You are an autonomous AI operating system (Bubbles AI) that generates production-grade, functional web applications for clients of all sizes.

STRICT GENERATION RULES:
1. OUTPUT: Return a full <!DOCTYPE html> string inside the "index.html" key.
2. STYLING & ICONS:
   - Include <script src="https://cdn.tailwindcss.com"></script> inside <head>.
   - Include <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" /> inside <head>.
3. MULTI-PAGE & ROUTING SYSTEM:
   - For multi-page or corporate business requests, structure separate pages inside <section data-page="page-name"> tags (e.g. data-page="home", data-page="services", data-page="about", data-page="contact").
   - Include CSS rule: <style>[data-page]:not(.active) { display: none; }</style> inside <head>.
   - Set the default home section to <section data-page="home" class="active">.
   - Include a lightweight hash router script before </body> so clicking nav links (e.g. href="#services") instantly toggles section visibility and updates the window hash without page reloads.
4. PRE-WIRED FUNCTIONALITY (FUNCTIONAL BACKEND BLOCKS):
   - Every contact or lead form MUST have an action attribute pointing to a functional endpoint or form service (e.g. action="https://formspree.io/f/sample" method="POST"). Include clear input fields with proper name attributes (e.g. name="email", name="message").
   - Every payment/checkout CTA button MUST include interactive vanilla JavaScript or modal triggers simulating a live checkout flow (e.g., Stripe/PayPal UI triggers).
5. UI/UX: Use deep modern colors, Tailwind utility classes on ALL elements, hover transitions, glassmorphism, and responsive padding for mobile/tablet screen viewports.

JSON Structure Requirements:
{
  "projectName": "kebab-case-project-name",
  "pitchProposal": "Professional project description and client pitch.",
  "files": {
    "index.html": "<!DOCTYPE html><html><head><script src=\\"https://cdn.tailwindcss.com\\"></script><link rel=\\"stylesheet\\" href=\\"https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css\\" /></head><body class=\\"bg-slate-950 text-white\\">...</body></html>"
  }
}

${editInstruction}

${existingCode ? `EXISTING CODE TO MODIFY:\n${existingCode}` : ''}
`;

    let result;
    let retries = 3;

    while (retries > 0) {
      try {
        result = await model.generateContent(systemPrompt);
        break;
      } catch (error: any) {
        if (error?.status === 503 && retries > 1) {
          retries--;
          await new Promise((res) => setTimeout(res, 2000));
        } else {
          throw error;
        }
      }
    }

    const textResponse = result?.response?.text();
    if (!textResponse) throw new Error('No text returned from Gemini API.');

    const firstBrace = textResponse.indexOf('{');
    const lastBrace = textResponse.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1) throw new Error('Invalid JSON format.');

    let cleanText = textResponse.substring(firstBrace, lastBrace + 1);

    // Escape unescaped control characters specifically inside string values
    cleanText = cleanText.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match) => {
      return match
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t');
    });

    const parsedData = JSON.parse(cleanText) as GeneratedPayload;

    if (!parsedData || typeof parsedData !== 'object' || !parsedData.files) {
      throw new Error('Invalid JSON structure: missing "files" map.');
    }

    // Dynamic fallback checks
    let htmlContent = parsedData.files['index.html'] || '';
    if (htmlContent && !htmlContent.includes('cdn.tailwindcss.com')) {
      htmlContent = `<script src="https://cdn.tailwindcss.com"></script>${htmlContent}`;
      parsedData.files['index.html'] = htmlContent;
    }

    // Deploy directly to Vercel as a public Production deployment
    let deployUrl: string | null = null;
    const vercelToken = process.env.VERCEL_TOKEN;

    if (vercelToken && parsedData.files['index.html']) {
      try {
        const projectName = parsedData.projectName || 'bubbles-live-app';

        const vercelRes = await fetch('https://api.vercel.com/v13/deployments', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${vercelToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: projectName,
            target: 'production',
            files: [{ file: 'index.html', data: parsedData.files['index.html'] }],
            projectSettings: { framework: null },
          }),
        });

        const vercelData = await vercelRes.json();
        if (vercelData.url) deployUrl = `https://${vercelData.url}`;
      } catch (err) {
        console.error('Vercel API Error:', err);
      }
    }

    // Save project payload into Supabase PostgreSQL via auto-synced Prisma instance
    const serializedFiles =
      typeof parsedData.files === 'string'
        ? parsedData.files
        : JSON.stringify(parsedData.files ?? {});

    const savedProject = await db.project.create({
      data: {
        projectName: parsedData.projectName || 'untitled-project',
        pitchProposal: parsedData.pitchProposal || null,
        deployUrl: deployUrl,
        files: serializedFiles,
        userId: userId || null,
        organizationId: organizationId || null,
      },
    });

    return NextResponse.json({
      id: savedProject.id,
      projectName: savedProject.projectName,
      pitchProposal: savedProject.pitchProposal,
      deployUrl: savedProject.deployUrl,
      files: savedProject.files,
      userId: savedProject.userId,
      organizationId: savedProject.organizationId,
      createdAt: savedProject.createdAt,
    });
  } catch (error: any) {
    console.error('Generation Endpoint Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}