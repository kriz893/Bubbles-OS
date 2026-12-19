import React from 'react';
import { prisma } from '@/lib/prisma';
import PreviewSandbox from '@/Components/PreviewSandbox';

interface PublicPreviewPageProps {
  params: Promise<{ projectId: string; slug: string }>;
  searchParams: Promise<{ brand?: string; accent?: string }>;
}

export default async function PublicClientPreviewPage({
  params,
  searchParams,
}: PublicPreviewPageProps) {
  const { projectId, slug } = await params;
  const { brand, accent } = await searchParams;

  const decodedProjectId = decodeURIComponent(projectId);
  const decodedSlug = decodeURIComponent(slug);

  let projectName = 'Client Interactive Build';
  let matchedFile = `${decodedSlug}.tsx`;
  let componentCode = '';

  if (decodedProjectId && decodedProjectId !== 'default-project') {
    try {
      const project = await prisma.project.findUnique({
        where: { id: decodedProjectId },
      });

      if (project) {
        const projRecord = project as unknown as Record<string, unknown>;
        const resolvedTitle =
          projRecord.title ?? projRecord.name ?? projRecord.label;
        if (typeof resolvedTitle === 'string' && resolvedTitle.trim()) {
          projectName = resolvedTitle.trim();
        }

        const rawFiles = projRecord.files;
        const parsedFiles: Record<string, string> =
          typeof rawFiles === 'string'
            ? (JSON.parse(rawFiles || '{}') as Record<string, string>)
            : ((rawFiles as Record<string, string>) || {});

        const foundEntry = Object.entries(parsedFiles).find(([filePath]) =>
          filePath.toLowerCase().includes(decodedSlug.toLowerCase())
        );

        if (foundEntry) {
          matchedFile = foundEntry[0];
          componentCode = foundEntry[1];
        } else {
          const fallbackEntry = Object.entries(parsedFiles).pop();
          if (fallbackEntry) {
            matchedFile = fallbackEntry[0];
            componentCode = fallbackEntry[1];
          }
        }
      }
    } catch (err) {
      console.error('[Public Client Preview Load Error]:', err);
    }
  }

  return (
    <main className="min-h-screen bg-[#070a10] p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <PreviewSandbox
          code={componentCode}
          activeFile={matchedFile}
          projectId={decodedProjectId}
          projectName={projectName}
          showSidePanel={false}
          whiteLabel={{
            brandName: brand || 'Client Review',
            accentColor: accent || '#10b981',
            clientReviewMode: true,
          }}
        />
      </div>
    </main>
  );
}