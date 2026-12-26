import { generateKeyPairSync } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { fromBase64, toBase64 } from "./encoding.js";
import type { ToolPaths } from "./paths.js";

export type IssuerKeys = {
  mldsaSecret: Uint8Array;
  mldsaPublic: Uint8Array;
  ed25519SecretPem?: string;
  ed25519PublicPem?: string;
};

export function generateIssuerKeys(
  paths: ToolPaths,
  options: { hybrid?: boolean; force?: boolean } = {},
): { hybrid: boolean; fingerprintHint: string } {
  mkdirSync(paths.keysDir, { recursive: true, mode: 0o700 });

  if (!options.force) {
    const existing = [paths.mldsaSecret, paths.mldsaPublic].filter((file) => existsSync(file));
    if (existing.length > 0) {
      throw new Error(
        `Issuer keys already exist in ${paths.keysDir}. Re-run with --force only if you intend to rotate.`,
      );
    }
  }

  const pair = ml_dsa65.keygen();
  writeSecret(paths.mldsaSecret, toBase64(pair.secretKey));
  writePublic(paths.mldsaPublic, toBase64(pair.publicKey));

  if (options.hybrid) {
    const ed = generateKeyPairSync("ed25519");
    writeSecret(paths.ed25519Secret, ed.privateKey.export({ type: "pkcs8", format: "pem" }).toString());
    writePublic(paths.ed25519Public, ed.publicKey.export({ type: "spki", format: "pem" }).toString());
  }

  return {
    hybrid: Boolean(options.hybrid),
    fingerprintHint: paths.mldsaPublic,
  };
}

export function loadIssuerKeys(paths: ToolPaths, hybrid: boolean): IssuerKeys {
  if (!existsSync(paths.mldsaSecret) || !existsSync(paths.mldsaPublic)) {
    throw new Error(`Missing ML-DSA-65 keys in ${paths.keysDir}. Run keygen first.`);
  }

  const keys: IssuerKeys = {
    mldsaSecret: fromBase64(readFileSync(paths.mldsaSecret, "utf8").trim()),
    mldsaPublic: fromBase64(readFileSync(paths.mldsaPublic, "utf8").trim()),
  };

  if (hybrid) {
    if (!existsSync(paths.ed25519Secret) || !existsSync(paths.ed25519Public)) {
      throw new Error(`Hybrid issuance requires Ed25519 keys. Run: keygen --hybrid`);
    }
    keys.ed25519SecretPem = readFileSync(paths.ed25519Secret, "utf8");
    keys.ed25519PublicPem = readFileSync(paths.ed25519Public, "utf8");
  }

  return keys;
}

function writeSecret(file: string, contents: string): void {
  writeFileSync(file, `${contents.trim()}\n`, { encoding: "utf8", mode: 0o600 });
  chmodSync(file, 0o600);
}

function writePublic(file: string, contents: string): void {
  writeFileSync(file, `${contents.trim()}\n`, { encoding: "utf8", mode: 0o644 });
}
