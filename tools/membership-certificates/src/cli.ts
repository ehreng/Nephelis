#!/usr/bin/env node
import { fingerprintFromPublicKey, fromBase64 } from "./encoding.js";
import { generateIssuerKeys } from "./keys.js";
import { issueCertificate, verifyCertificateFile } from "./certificates.js";
import { resolvePaths } from "./paths.js";
import { readFileSync } from "node:fs";

type Args = {
  _: string[];
  flags: Record<string, string | boolean>;
};

function parseArgs(argv: string[]): Args {
  const _: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      _.push(token);
    }
  }
  return { _, flags };
}

function flagString(flags: Record<string, string | boolean>, name: string): string | undefined {
  const value = flags[name];
  return typeof value === "string" ? value : undefined;
}

function usage(): never {
  console.error(`Nephelis membership certificates (prototype)

Usage:
  pnpm cli keygen [--hybrid] [--force] [--root <dir>]
  pnpm cli issue --name <name> --role <role> --tier <tier> [--hybrid] [--year 2027] [--root <dir>]
  pnpm cli verify --cert <file> [--fingerprint sha256:<hex>]

Private keys are written only under <root>/keys and must never be committed.
`);
  process.exit(1);
}

function main(): void {
  const { _, flags } = parseArgs(process.argv.slice(2));
  const command = _[0];
  if (!command || flags.help) usage();

  const root = flagString(flags, "root");
  const paths = resolvePaths(root);

  if (command === "keygen") {
    const result = generateIssuerKeys(paths, {
      hybrid: Boolean(flags.hybrid),
      force: Boolean(flags.force),
    });
    const publicKey = fromBase64(readFileSync(paths.mldsaPublic, "utf8").trim());
    console.log(`Wrote ML-DSA-65 issuer keys to ${paths.keysDir}`);
    console.log(`Public key fingerprint: ${fingerprintFromPublicKey(publicKey)}`);
    if (result.hybrid) {
      console.log("Also wrote Ed25519 hybrid keys.");
    }
    console.log("Private keys stay in keys/ and are gitignored. Do not commit them.");
    return;
  }

  if (command === "issue") {
    const name = flagString(flags, "name");
    const role = flagString(flags, "role");
    const tier = flagString(flags, "tier");
    if (!name || !role || !tier) usage();
    const yearFlag = flagString(flags, "year");
    const issued = issueCertificate(paths, {
      name,
      role,
      tier,
      hybrid: Boolean(flags.hybrid),
      year: yearFlag ? Number(yearFlag) : 2027,
    });
    console.log(`Issued ${issued.certificate.payload.serial}`);
    console.log(`JSON: ${issued.jsonPath}`);
    console.log(`SVG:  ${issued.svgPath}`);
    console.log(`HTML: ${issued.htmlPath}`);
    console.log(`Fingerprint: ${issued.certificate.payload.publicKeyFingerprint}`);
    return;
  }

  if (command === "verify") {
    const cert = flagString(flags, "cert");
    if (!cert) usage();
    const result = verifyCertificateFile(cert, {
      fingerprint: flagString(flags, "fingerprint"),
    });
    if (!result.ok) {
      console.error(`INVALID: ${result.reason ?? "verification failed"}`);
      process.exit(2);
    }
    console.log(`VALID: ${result.serial}`);
    console.log(`Fingerprint: ${result.fingerprint}`);
    return;
  }

  usage();
}

main();
