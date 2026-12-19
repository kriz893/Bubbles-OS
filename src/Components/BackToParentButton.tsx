'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

type NavVariant = 'back' | 'home' | 'dashboard' | 'brand' | 'legal' | 'breadcrumb';

interface BackToParentButtonProps {
  /** Which recommended navigation style to render */
  variant?: NavVariant;
  /** Override the destination route */
  parentHref?: string;
  /** Override the button/link text */
  label?: string;
  /** Use browser history before falling back to parentHref */
  useHistory?: boolean;
  /** Used when variant="breadcrumb" (e.g. "Workspace" or "Billing") */
  currentLabel?: string;
  className?: string;
}

const DEFAULT_STYLES: Record<NavVariant, string> = {
  back: 'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white',
  home: 'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white',
  dashboard:
    'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white',
  brand:
    'inline-flex items-center gap-2 text-lg font-bold text-emerald-400 transition hover:opacity-90',
  legal:
    'inline-flex items-center gap-1 text-xs font-medium text-neutral-500 transition hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100',
  breadcrumb:
    'inline-flex items-center gap-1.5 text-xs font-medium text-slate-400',
};

export function BackToParentButton({
  variant = 'back',
  parentHref,
  label,
  useHistory = false,
  currentLabel,
  className,
}: BackToParentButtonProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Smart fallback route based on the current page if parentHref isn't provided
  const resolvedHref =
    parentHref ??
    (variant === 'dashboard'
      ? '/dashboard'
      : variant === 'home' || variant === 'brand'
        ? '/'
        : pathname?.startsWith('/workspace')
          ? '/dashboard'
          : '/');

  const resolvedLabel =
    label ??
    (variant === 'dashboard'
      ? '← Dashboard'
      : variant === 'home'
        ? '← Home'
        : variant === 'legal'
          ? '← Back to Bubbles OS'
          : '← Back');

  const styles = className ?? DEFAULT_STYLES[variant];

  // 1. Clickable Brand Logo (🫧 Bubbles-AI)
  if (variant === 'brand') {
    return (
      <Link href={resolvedHref} className={styles}>
        <span className="text-xl">🫧</span>
        <span>{label ?? 'Bubbles-AI'}</span>
      </Link>
    );
  }

  // 2. Breadcrumb trail (e.g. Home / Workspace)
  if (variant === 'breadcrumb') {
    const parentName = resolvedHref === '/dashboard' ? 'Dashboard' : 'Home';
    const pageName =
      currentLabel ??
      (pathname?.replace('/', '').replace(/-/g, ' ') || 'Current Page');

    return (
      <nav aria-label="Breadcrumb" className={styles}>
        <Link href="/" className="transition hover:text-white">
          Home
        </Link>
        {resolvedHref !== '/' && (
          <>
            <span className="text-slate-600">/</span>
            <Link href={resolvedHref} className="transition hover:text-white">
              {parentName}
            </Link>
          </>
        )}
        <span className="text-slate-600">/</span>
        <span className="capitalize text-slate-200">{pageName}</span>
      </nav>
    );
  }

  // 3. History-aware back button (great for /privacy and /terms)
  if (useHistory || variant === 'legal') {
    return (
      <button
        type="button"
        onClick={() => {
          if (typeof window !== 'undefined' && window.history.length > 1) {
            router.back();
          } else {
            router.push(resolvedHref);
          }
        }}
        className={styles}
      >
        {resolvedLabel}
      </button>
    );
  }

  // 4. Standard parent link (home / dashboard / back)
  return (
    <Link href={resolvedHref} className={styles}>
      {resolvedLabel}
    </Link>
  );
}