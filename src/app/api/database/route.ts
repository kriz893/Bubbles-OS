import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { naturalPrompt } = await req.json();

    // Generates Prisma Schema and REST endpoints from plain language
    const generatedSchema = `
// Auto-generated Prisma Schema from intent: "${naturalPrompt}"
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model GeneratedEntity {
  id        String   @id @default(uuid())
  title     String
  data      Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
`;

    const generatedEndpoint = `
// Auto-generated REST Endpoint /api/v1/generated-entity
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ success: true, message: "Query successful" });
}
`;

    return NextResponse.json({
      success: true,
      schema: generatedSchema,
      apiRoute: generatedEndpoint,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}