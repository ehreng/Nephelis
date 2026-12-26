import { createHash, createPublicKey } from "node:crypto";

export function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

export function fromBase64(value: string): Uint8Array {
  return new Uint8Array(Buffer.from(value, "base64"));
}

export function fingerprintFromPublicKey(publicKey: Uint8Array): string {
  return `sha256:${createHash("sha256").update(publicKey).digest("hex")}`;
}

/** SHA-256 fingerprint of an Ed25519 public key in SPKI PEM form. */
export function fingerprintFromEd25519PublicKey(publicKeyPem: string): string {
  const der = createPublicKey(publicKeyPem).export({ type: "spki", format: "der" });
  return fingerprintFromPublicKey(der);
}
