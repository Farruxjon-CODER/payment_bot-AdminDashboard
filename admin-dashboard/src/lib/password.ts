import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number
) => Promise<Buffer>;

const PREFIX = "scrypt";
const KEY_LENGTH = 64;

/** Hash format: "scrypt$<saltBase64>$<hashBase64>" */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `${PREFIX}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function isHashed(stored: string): boolean {
  return stored.startsWith(`${PREFIX}$`);
}

/**
 * Checks a password against a stored value. Older rows may still hold a
 * plain-text password; those are compared directly so the caller can
 * re-hash them after a successful login.
 */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  if (!isHashed(stored)) {
    const a = Buffer.from(password);
    const b = Buffer.from(stored);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const [, saltB64, hashB64] = stored.split("$");
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scryptAsync(
    password,
    Buffer.from(saltB64, "base64"),
    expected.length
  );
  return timingSafeEqual(actual, expected);
}
