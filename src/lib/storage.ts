import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  region: process.env.STORAGE_REGION || 'auto',
  endpoint: process.env.STORAGE_ENDPOINT, // e.g., Cloudflare R2 endpoint URL
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || '',
  },
});

const BUCKET_NAME = process.env.STORAGE_BUCKET_NAME || 'bubbles-cloud-space';

export async function uploadToVault(fileKey: string, fileBuffer: Buffer, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fileKey,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3.send(command);

  // Return public or CDN URL format
  return `${process.env.STORAGE_PUBLIC_DOMAIN}/${fileKey}`;
}