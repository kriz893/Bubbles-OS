// app/api/assets/upload/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { uploadEncryptedFileToS3 } from '@/utils/s3';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const projectId = formData.get('projectId') as string;
    const userId = formData.get('userId') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const bucketName = process.env.NEXT_PUBLIC_GARAGE_BUCKET_NAME || 'bubbles-vault';
    const fileKey = `assets/${projectId || 'global'}/${Date.now()}-${file.name || 'encrypted.enc'}`;

    console.log('Attempting S3 upload to Garage...');
    
    // Upload binary stream to local Garage S3 cluster
    await uploadEncryptedFileToS3(bucketName, fileKey, buffer, {
      'original-name': file.name || 'unknown',
    });
    
    console.log('S3 upload successful!');

    const fileUrl = `http://localhost:3900/${bucketName}/${fileKey}`;

    // Save record reference in Prisma CloudVaultAsset table
    const savedAsset = await db.cloudVaultAsset.create({
      data: {
        projectId: projectId || null,
        userId: userId || null,
        assetKey: fileKey,
      fileUrl,
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
      },
    });

    return NextResponse.json({ success: true, asset: savedAsset });
  } catch (error: any) {
    console.error('Asset Upload Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error?.message || 'Internal Server Error' 
      }, 
      { status: 500 }
    );
  }
}