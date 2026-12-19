import { S3Client, PutObjectCommand, PutObjectCommandInput } from '@aws-sdk/client-s3';

// Supabase is hosted in eu-central-1 (Frankfurt), while Garage defaults to garage / us-east-1 locally.
// We make the region fallback configurable via environment variables.
const s3Region = process.env.NEXT_PUBLIC_GARAGE_REGION || process.env.GARAGE_REGION || 'us-east-1';

// Configure S3 client for local Garage instance
export const s3Client = new S3Client({
  region: s3Region, 
  endpoint: process.env.NEXT_PUBLIC_GARAGE_ENDPOINT || 'http://localhost:3900', 
  forcePathStyle: true, 
  credentials: {
    accessKeyId: process.env.NEXT_PUBLIC_GARAGE_ACCESS_KEY_ID || 'your-garage-access-key',
    secretAccessKey: process.env.GARAGE_SECRET_ACCESS_KEY || 'your-garage-secret-key',
  },
});

export async function uploadEncryptedFileToS3(
  bucketName: string,
  fileName: string,
  encryptedBuffer: ArrayBuffer | Uint8Array,
  encryptionMetadata?: Record<string, string>
) {
  try {
    const uploadParams: PutObjectCommandInput = {
      Bucket: bucketName,
      Key: fileName,
      Body: encryptedBuffer as any,
      ContentType: 'application/octet-stream',
      Metadata: {
        'encryption': 'aes-gcm',
        ...encryptionMetadata,
      },
    };

    const command = new PutObjectCommand(uploadParams);
    const response = await s3Client.send(command);
    
    return { success: true, response };
  } catch (error) {
    console.error('Error uploading encrypted blob to Garage S3:', error);
    throw error;
  }
}