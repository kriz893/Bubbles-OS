import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Only run auth checks on protected pages and protected API routes
const isProtectedRoute = createRouteMatcher([
  '/projects(.*)',
  '/dashboard(.*)',
  '/api/projects(.*)',
  '/api/ai(.*)',
  '/api/action-dispatcher(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  // Fast path: public/unmatched routes pass straight through
  if (!isProtectedRoute(req)) {
    return NextResponse.next();
  }

  // Fast path: custom session cookie bypasses Clerk session resolution
  if (req.cookies.get('bubbles_session_token')?.value) {
    return NextResponse.next();
  }

  // Enforce Clerk auth only on protected routes without a custom session token
  await auth.protect();

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals, manifest, and static files
    '/((?!_next|manifest\\.webmanifest|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Run on protected/action API routes (skipping /api/health if you add one later)
    '/(api(?!/health)|trpc)(.*)',
  ],
};