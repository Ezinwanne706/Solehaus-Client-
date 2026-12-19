import fs from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Secrets are generated automatically on first run and saved to ./.data/secrets.json
 * (git-ignored). Nothing to configure. Back this file up: deleting it invalidates old
 * order-tracking links and changes the admin key.
 */
type Secrets = { orderTokenSecret: string; adminKey: string };
let cache: Secrets | null = null;

export function getSecrets(): Secrets {
  if (cache) return cache;
  const file = path.resolve(".data", "secrets.json");
  try {
    cache = JSON.parse(fs.readFileSync(file, "utf8")) as Secrets;
  } catch {
    cache = { orderTokenSecret: crypto.randomBytes(48).toString("base64url"), adminKey: crypto.randomBytes(32).toString("base64url") };
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    fs.writeFileSync(file, JSON.stringify(cache, null, 2), { mode: 0o600 });
  }
  return cache;
}
