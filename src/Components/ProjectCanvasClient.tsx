// src/components/ProjectCanvasClient.tsx
'use client';

import dynamic from 'next/dynamic';

const SelfHealingErrorBoundary = dynamic(
  () => import('./SelfHealingErrorBoundary').then((mod) => mod.SelfHealingErrorBoundary),
  { ssr: false }
);

interface ProjectCanvasClientProps {
  projectId: string;
  initialFiles?: Record<string, string>;
  children: React.ReactNode;
}

export default function ProjectCanvasClient({
  projectId,
  initialFiles,
  children,
}: ProjectCanvasClientProps) {
  return (
    <SelfHealingErrorBoundary projectId={projectId}>
      {children}
    </SelfHealingErrorBoundary>
  );
}