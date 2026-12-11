const ANON_PREFIXES = [
  'Cove',
  'Tide',
  'Pine',
  'Wren',
  'Mist',
  'Reed',
  'Vale',
  'Fern',
  'Dune',
  'Lark',
  'Bay',
  'Sage',
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSalt(lengthBytes = 16): string {
  const bytes = new Uint8Array(lengthBytes);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const payload = encoder.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', payload);
  return bytesToHex(new Uint8Array(digest));
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  const candidate = await hashPassword(password, salt);
  if (candidate.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}

export function generateAnonymousId(existingIds: string[]): string {
  const existingSet = new Set(existingIds);
  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = new Uint32Array(2);
    crypto.getRandomValues(rand);
    const word = ANON_PREFIXES[rand[0] % ANON_PREFIXES.length];
    const num = 1000 + (rand[1] % 9000);
    const candidate = `${word}_${num}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }
  return `Cove_${Date.now().toString().slice(-4)}`;
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
