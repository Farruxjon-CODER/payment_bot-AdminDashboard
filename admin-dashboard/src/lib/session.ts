// Signed admin session tokens: "<adminId>.<expiresAtMs>.<hmac>".
// Uses Web Crypto so it works both in proxy.ts and in server code.

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 1 week

const encoder = new TextEncoder();

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or too short (min 32 characters). Set it in .env."
    );
  }
  return secret;
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  let binary = "";
  for (const byte of new Uint8Array(sig)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(adminId: number): Promise<string> {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `${adminId}.${expiresAt}`;
  return `${payload}.${await hmac(payload)}`;
}

/** Returns the admin id if the token is authentic and not expired, otherwise null. */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<number | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, expiresAt, sig] = parts;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(expiresAt)) return null;
  if (Number(expiresAt) < Date.now()) return null;
  if (!safeEqual(sig, await hmac(`${id}.${expiresAt}`))) return null;
  return Number(id);
}
