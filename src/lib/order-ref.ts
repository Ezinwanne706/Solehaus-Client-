import crypto from "crypto";
import { db } from "./db";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

export async function generateReference(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    let s = "";
    for (let j = 0; j < 8; j++) s += ALPHABET[crypto.randomInt(ALPHABET.length)];
    const ref = `SH-${s}`;
    if (!(await db.order.findUnique({ where: { reference: ref }, select: { id: true } }))) return ref;
  }
  throw new Error("Could not generate a unique order reference");
}
