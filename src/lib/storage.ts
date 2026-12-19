import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

/**
 * Private receipt storage. Files live OUTSIDE /public and are only ever served through
 * the admin-key-protected route /api/admin/receipts/[id]. To use S3/R2 instead, implement
 * the same three functions against your bucket (private ACL, signed URLs for admins).
 */
const dir = () => path.resolve(".data", "receipts");

export type DetectedType = { mime: "image/jpeg" | "image/png" | "application/pdf"; ext: "jpg" | "png" | "pdf" };

/** Detect by magic bytes, never by trusting the browser-supplied MIME type or filename. */
export function detectType(buf: Buffer): DetectedType | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { mime: "image/png", ext: "png" };
  if (buf.length > 5 && buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", ext: "pdf" };
  return null;
}

export async function saveReceipt(buf: Buffer, ext: string): Promise<string> {
  await fs.mkdir(dir(), { recursive: true, mode: 0o700 });
  const key = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir(), key), buf, { mode: 0o600 });
  return key;
}

export async function readReceipt(key: string): Promise<Buffer> {
  if (!/^[a-f0-9-]{36}\.(jpg|png|pdf)$/.test(key)) throw new Error("Invalid key");
  return fs.readFile(path.join(dir(), key));
}
