import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export class AuthError extends Error {
  constructor(
    message: string,
    public status: 401 | 403 = 401
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function requireDbUser() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    throw new AuthError('Unauthorized', 401);
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUserId },
    select: {
      id: true,
      clerkId: true,
      organizationId: true,
    },
  });

  if (!dbUser) {
    throw new AuthError('User account not provisioned', 403);
  }

  return dbUser;
}

export async function requireOwnedProject(projectId: string) {
  const dbUser = await requireDbUser();

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { userId: dbUser.id },
        ...(dbUser.organizationId ? [{ organizationId: dbUser.organizationId }] : []),
      ],
    },
    select: {
      id: true,
      userId: true,
      organizationId: true,
    },
  });

  if (!project) {
    throw new AuthError('Project not found or access denied', 403);
  }

  return { dbUser, project };
}