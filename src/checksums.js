import { createHash } from "node:crypto";

export function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function verifySha256(bytes, expected) {
  return sha256(bytes) === expected.toLowerCase();
}
