import crypto from "crypto";
import { getSecrets } from "./secrets";

function secret(): string {
  return getSecrets().orderTokenSecret;
}

/** Unguessable access token bound to one order reference (HMAC-SHA256). */
export function signOrder(reference: string): string {
  return crypto.createHmac("sha256", secret()).update(reference).digest("base64url");
}

export function verifyOrderToken(reference: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const a = Buffer.from(signOrder(reference));
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyAdminKey(req: Request): boolean {
  const key = getSecrets().adminKey;
  const given = req.headers.get("x-admin-key");
  if (!given) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
