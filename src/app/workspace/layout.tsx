import { auth, currentUser } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /*
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  let dbUser = null;
  let retries = 3;

  // 1. Check if user exists in Prisma with a resilient cold-start retry
  while (retries > 0 && !dbUser) {
    try {
      dbUser = await db.user.findUnique({
        where: { clerkId: userId },
      });
    } catch (dbError) {
      retries--;
      if (retries === 0) {
        console.error('Database connection failed after cold-start retries:', dbError);
        throw dbError;
      }
      // Wait 400ms for Supabase pooler socket to re-establish
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  // 2. Synchronously create the user if missing
  if (!dbUser) {
    try {
      const user = await currentUser();

      if (user) {
        dbUser = await db.user.create({
          data: {
            clerkId: user.id,
            email: user.emailAddresses[0]?.emailAddress || '',
            name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          },
        });
      }
    } catch (createError) {
      console.error('Failed to auto-create user in Prisma during cold start:', createError);
    }
  }
*/
  return <>{children}</>;
}