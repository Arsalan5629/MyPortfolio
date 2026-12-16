 






 


function getSubtle(): SubtleCrypto {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error('Web Crypto API (crypto.subtle) is not available in this environment.');
}

 


export function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return hex;
}

 



export async function deriveChannelId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const encoder = new TextEncoder();
  const data = encoder.encode(`portfolio-os:p2p:channel:${normalized}`);
  const subtle = getSubtle();
  const hash = await subtle.digest('SHA-256', data);
   
  return bufferToHex(hash).slice(0, 32);
}



async function importHmacKey(secretKey: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const subtle = getSubtle();
  return subtle.importKey(
    'raw',
    encoder.encode(`portfolio-os:p2p:secret:${secretKey}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}



export async function generateHostProof(
  email: string,
  secretKey: string,
  timestamp: number = Date.now()
): Promise<{ signature: string; timestamp: number }> {
  const key = await importHmacKey(secretKey);
  const encoder = new TextEncoder();
  const message = encoder.encode(`${email.trim().toLowerCase()}:${timestamp}`);
  const subtle = getSubtle();
  const signatureBuffer = await subtle.sign('HMAC', key, message);
  return {
    signature: bufferToHex(signatureBuffer),
    timestamp,
  };
}



export async function verifyHostProof(
  email: string,
  secretKey: string,
  signatureHex: string,
  timestamp: number,
  maxAgeMs: number = 300_000  
): Promise<boolean> {
  const now = Date.now();
  if (Math.abs(now - timestamp) > maxAgeMs) {
    return false;  
  }

  try {
    const key = await importHmacKey(secretKey);
    const encoder = new TextEncoder();
    const message = encoder.encode(`${email.trim().toLowerCase()}:${timestamp}`);
    const subtle = getSubtle();

     
    const matches = signatureHex.match(/.{1,2}/g);
    if (!matches) return false;
    const signatureBytes = new Uint8Array(matches.map((byte) => parseInt(byte, 16)));

    return subtle.verify('HMAC', key, signatureBytes, message);
  } catch {
    return false;
  }
}



const STORAGE_KEY = 'portfolio_p2p_host_credentials';

export function getStoredHostCredentials(): { email: string; secretKey: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function storeHostCredentials(email: string, secretKey: string, remember: boolean = true): void {
  if (typeof window === 'undefined') return;
  const data = JSON.stringify({ email: email.trim().toLowerCase(), secretKey });
  if (remember) {
    localStorage.setItem(STORAGE_KEY, data);
  } else {
    sessionStorage.setItem(STORAGE_KEY, data);
  }
}

export function clearHostCredentials(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}
