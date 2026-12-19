// Get the crypto object safely for both browser and server environments
const getCrypto = () => {
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto;
  }
  return globalThis.crypto || require('crypto').webcrypto;
};

// Generate a secure local encryption key for your vault
export async function generateVaultKey() {
  const cryptoObj = getCrypto();
  return cryptoObj.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

// Encrypt a file buffer before uploading
export async function encryptFile(file, cryptoKey) {
  try {
    console.log('Starting encryption: generating IV...');
    const cryptoObj = getCrypto();
    const iv = cryptoObj.getRandomValues(new Uint8Array(12));
    
    console.log('Reading file buffer...');
    let fileBuffer;
    if (file instanceof ArrayBuffer) {
      fileBuffer = file;
    } else if (file && typeof file.arrayBuffer === 'function') {
      fileBuffer = await file.arrayBuffer();
    } else if (file instanceof Uint8Array) {
      fileBuffer = file.buffer;
    } else {
      fileBuffer = new Uint8Array(file).buffer;
    }

    console.log('Running crypto subtle.encrypt...');
    const encryptedContent = await cryptoObj.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      cryptoKey,
      fileBuffer
    );

    const combined = new Uint8Array(iv.byteLength + encryptedContent.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(encryptedContent), iv.byteLength);

    console.log('Encryption completed successfully!');
    return combined;
  } catch (error) {
    console.error('Encryption failed inside encryptFile:', error);
    throw error;
  }
}

// Decrypt the file buffer after downloading from S3
export async function decryptFile(encryptedData, cryptoKey) {
  try {
    const cryptoObj = getCrypto();
    const iv = encryptedData.slice(0, 12);
    const data = encryptedData.slice(12);

    const decryptedContent = await cryptoObj.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      cryptoKey,
      data
    );

    return decryptedContent;
  } catch (error) {
    console.error('Decryption failed inside decryptFile:', error);
    throw error;
  }
}