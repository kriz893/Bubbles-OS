import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { voiceTranscript, targetSelector, existingHtml } = await req.json();

    // Isolated element patching without breaking state
    let patchedHtml = existingHtml || '<div id="hero">Base Hero</div>';
    
    if (targetSelector && patchedHtml.includes(targetSelector.replace('#', ''))) {
      patchedHtml = patchedHtml.replace(
        new RegExp(`<div id="${targetSelector.replace('#', '')}">.*?</div>`, 's'),
        `<div id="${targetSelector.replace('#', '')}" class="p-6 bg-slate-900 border border-emerald-500/50 rounded-xl">
          <!-- Voice Feature Injected: ${voiceTranscript} -->
          <h2 class="text-xl font-bold text-emerald-400">Dynamic Voice Feature</h2>
          <p class="text-xs text-slate-300">Updated via audio stream query.</p>
         </div>`
      );
    }

    return NextResponse.json({
      success: true,
      modifiedHtml: patchedHtml,
      voiceResponse: `Successfully applied feature update to target ${targetSelector}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}