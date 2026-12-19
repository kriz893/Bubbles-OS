import { Webhook, WebhookRequiredHeaders } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent, UserJSON } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env');
  }

  // Get headers for Svix verification
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If any header is missing, stop early
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Missing Svix headers', { status: 400 });
  }

  // Get raw text body directly for accurate Svix verification signature check
  const body = await req.text();

  const svixHeaders: WebhookRequiredHeaders = {
    'svix-id': svix_id,
    'svix-timestamp': svix_timestamp,
    'svix-signature': svix_signature,
  };

  const wh = new Webhook(SIGNING_SECRET);
  let evt: WebhookEvent;

  try {
    // Cast via unknown to eliminate the line 39 red underline
    evt = wh.verify(body, svixHeaders) as unknown as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error: Verification failed', { status: 400 });
  }

  const eventType = evt.type;

  // Handle User Creation & Updates via atomic upsert
  if (eventType === 'user.created' || eventType === 'user.updated') {
    // Explicitly cast evt.data as UserJSON to eliminate the line 55 red underline
    const { id, email_addresses, first_name, last_name } = evt.data as UserJSON;
    const email = email_addresses?.[0]?.email_address;
    const firstName = first_name ?? '';
    const lastName = last_name ?? '';
    const name = `${firstName} ${lastName}`.trim() || null;

    if (email && id) {
      await prisma.user.upsert({
        where: { clerkId: id },
        update: { 
          email, 
          name 
        },
        create: { 
          clerkId: id, 
          email, 
          name 
        },
      });
    }
  }

  // Handle User Deletion
  if (eventType === 'user.deleted') {
    const { id } = evt.data;
    if (id) {
      await prisma.user.deleteMany({
        where: { clerkId: id },
      });
    }
  }

  return new Response('Webhook processed successfully', { status: 200 });
}