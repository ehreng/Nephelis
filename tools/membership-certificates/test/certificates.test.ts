import assert from "node:assert/strict";
import { generateKeyPairSync, sign as edSign } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { canonicalize, utf8 } from "../src/canonical.js";
import { issueCertificate, loadCertificate, verifyCertificate } from "../src/certificates.js";
import { fingerprintFromEd25519PublicKey } from "../src/encoding.js";
import { generateIssuerKeys } from "../src/keys.js";
import { resolvePaths } from "../src/paths.js";
import { loadRegistry, loadRegistryStore } from "../src/registry.js";
import type { SignedCertificate } from "../src/types.js";

const TOOL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function withTempRoot(run: (root: string) => void): void {
  const root = mkdtempSync(path.join(tmpdir(), "neph-certs-"));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function pinFor(cert: SignedCertificate) {
  return {
    fingerprint: cert.payload.publicKeyFingerprint,
    ed25519Fingerprint: cert.payload.ed25519PublicKeyFingerprint,
  };
}

function runCli(args: string[]) {
  return spawnSync("pnpm", ["cli", ...args], {
    cwd: TOOL_ROOT,
    encoding: "utf8",
  });
}

describe("membership certificates", () => {
  it("generates ML-DSA-65 issuer keys", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);
      assert.equal(existsSync(paths.mldsaSecret), true);
      assert.equal(existsSync(paths.mldsaPublic), true);
      const secret = readFileSync(paths.mldsaSecret, "utf8").trim();
      const pub = readFileSync(paths.mldsaPublic, "utf8").trim();
      assert.ok(secret.length > 20);
      assert.ok(pub.length > 20);
      assert.notEqual(secret, pub);
    });
  });

  it("issues sequentially numbered certificates and verifies signatures", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);

      const first = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-01-15",
      });
      const second = issueCertificate(paths, {
        name: "Grace Hopper",
        role: "working-group member",
        tier: "working-group",
        year: 2027,
        issuedAt: "2027-01-16",
      });

      assert.equal(first.certificate.payload.serial, "NEPH-2027-0001");
      assert.equal(second.certificate.payload.serial, "NEPH-2027-0002");
      assert.equal(first.certificate.payload.algorithm, "ML-DSA-65 (FIPS 204)");
      assert.match(first.certificate.payload.publicKeyFingerprint, /^sha256:[0-9a-f]{64}$/);
      assert.equal(existsSync(first.svgPath), true);
      assert.equal(existsSync(first.htmlPath), true);

      const svg = readFileSync(first.svgPath, "utf8");
      assert.match(svg, /Ada Lovelace/);
      assert.match(svg, /NEPH-2027-0001/);
      assert.match(svg, /ML-DSA-65 \(FIPS 204\)/);

      const verified = verifyCertificate(first.certificate, pinFor(first.certificate));
      assert.equal(verified.ok, true);
      assert.equal(verified.serial, "NEPH-2027-0001");

      const verifiedSecond = verifyCertificate(loadCertificate(second.jsonPath), pinFor(second.certificate));
      assert.equal(verifiedSecond.ok, true);
    });
  });

  it("detects payload tampering", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);
      const issued = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-01-15",
      });

      const tampered: SignedCertificate = structuredClone(issued.certificate);
      tampered.payload.memberName = "Mallory";
      const result = verifyCertificate(tampered, pinFor(issued.certificate));
      assert.equal(result.ok, false);
      assert.match(result.reason ?? "", /signature|fingerprint|verification/i);
    });
  });

  it("detects signature tampering", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);
      const issued = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "core",
        tier: "core",
        year: 2027,
        issuedAt: "2027-01-15",
      });

      const tampered: SignedCertificate = structuredClone(issued.certificate);
      const bytes = Buffer.from(tampered.signature.value, "base64");
      bytes[0] = bytes[0] ^ 0xff;
      tampered.signature.value = bytes.toString("base64");
      const result = verifyCertificate(tampered, pinFor(issued.certificate));
      assert.equal(result.ok, false);
    });
  });

  it("issues and verifies hybrid ML-DSA-65 + Ed25519 certificates", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths, { hybrid: true });
      const issued = issueCertificate(paths, {
        name: "Katherine Johnson",
        role: "observer",
        tier: "observer",
        hybrid: true,
        year: 2027,
        issuedAt: "2027-02-01",
      });
      assert.equal(issued.certificate.payload.hybrid, true);
      assert.equal(issued.certificate.payload.algorithm, "ML-DSA-65 (FIPS 204) + Ed25519");
      assert.ok(issued.certificate.hybridSignature);
      assert.match(issued.certificate.payload.ed25519PublicKeyFingerprint ?? "", /^sha256:[0-9a-f]{64}$/);
      assert.equal(
        issued.certificate.payload.ed25519PublicKeyFingerprint,
        fingerprintFromEd25519PublicKey(issued.certificate.hybridSignature.publicKey),
      );
      assert.equal(verifyCertificate(issued.certificate, pinFor(issued.certificate)).ok, true);

      const tampered: SignedCertificate = structuredClone(issued.certificate);
      tampered.payload.role = "forged-role";
      assert.equal(verifyCertificate(tampered, pinFor(issued.certificate)).ok, false);
    });
  });

  it("rejects a pinned fingerprint mismatch", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);
      const issued = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-01-15",
      });
      const result = verifyCertificate(issued.certificate, {
        fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
      });
      assert.equal(result.ok, false);
    });
  });

  it("rejects a substituted Ed25519 key even if the replacement signature verifies", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths, { hybrid: true });
      const issued = issueCertificate(paths, {
        name: "Katherine Johnson",
        role: "observer",
        tier: "observer",
        hybrid: true,
        year: 2027,
        issuedAt: "2027-02-01",
      });

      const attacker = generateKeyPairSync("ed25519");
      const attackerPem = attacker.publicKey.export({ type: "spki", format: "pem" }).toString();
      const message = utf8(canonicalize(issued.certificate.payload));
      const attackerSig = edSign(null, message, attacker.privateKey);

      const substituted: SignedCertificate = structuredClone(issued.certificate);
      substituted.hybridSignature = {
        algorithm: "Ed25519",
        publicKey: attackerPem.trim(),
        value: attackerSig.toString("base64"),
      };

      const result = verifyCertificate(substituted, pinFor(issued.certificate));
      assert.equal(result.ok, false);
      assert.match(result.reason ?? "", /Ed25519 public key fingerprint does not match payload/);
    });
  });

  it("rejects unpinned verification unless allowUnpinned is set", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths, { hybrid: true });
      const issued = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        hybrid: true,
        year: 2027,
        issuedAt: "2027-01-15",
      });

      const unpinned = verifyCertificate(issued.certificate);
      assert.equal(unpinned.ok, false);
      assert.match(unpinned.reason ?? "", /pinned ML-DSA-65 fingerprint/);

      const missingEdPin = verifyCertificate(issued.certificate, {
        fingerprint: issued.certificate.payload.publicKeyFingerprint,
      });
      assert.equal(missingEdPin.ok, false);
      assert.match(missingEdPin.reason ?? "", /pinned Ed25519 fingerprint/);

      const smoke = verifyCertificate(issued.certificate, { allowUnpinned: true });
      assert.equal(smoke.ok, true);

      const cliUnpinned = runCli(["verify", "--cert", issued.jsonPath]);
      assert.notEqual(cliUnpinned.status, 0);
      assert.match(`${cliUnpinned.stderr}${cliUnpinned.stdout}`, /pinned verification requires --fingerprint/);

      const cliSmoke = runCli(["verify", "--cert", issued.jsonPath, "--allow-unpinned"]);
      assert.equal(cliSmoke.status, 0);
      assert.match(cliSmoke.stderr, /WARNING: --allow-unpinned/);
      assert.match(cliSmoke.stdout, /VALID:/);

      const cliPinned = runCli([
        "verify",
        "--cert",
        issued.jsonPath,
        "--fingerprint",
        issued.certificate.payload.publicKeyFingerprint,
        "--ed25519-fingerprint",
        issued.certificate.payload.ed25519PublicKeyFingerprint ?? "",
      ]);
      assert.equal(cliPinned.status, 0);
      assert.match(cliPinned.stdout, /VALID:/);
    });
  });

  it("preserves prior-year registry records and does not reuse serials", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);

      const first2027 = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-01-15",
      });
      const first2028 = issueCertificate(paths, {
        name: "Grace Hopper",
        role: "contributor",
        tier: "contributor",
        year: 2028,
        issuedAt: "2028-01-15",
      });
      const second2027 = issueCertificate(paths, {
        name: "Alan Turing",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-06-01",
      });

      assert.equal(first2027.certificate.payload.serial, "NEPH-2027-0001");
      assert.equal(first2028.certificate.payload.serial, "NEPH-2028-0001");
      assert.equal(second2027.certificate.payload.serial, "NEPH-2027-0002");

      const store = loadRegistryStore(paths);
      assert.equal(store.years["2027"]?.issued.length, 2);
      assert.equal(store.years["2028"]?.issued.length, 1);
      assert.equal(store.years["2027"]?.issued[0]?.serial, "NEPH-2027-0001");
      assert.equal(store.years["2028"]?.issued[0]?.serial, "NEPH-2028-0001");
      assert.equal(loadRegistry(paths, 2027).next, 3);
      assert.equal(loadRegistry(paths, 2028).next, 2);
    });
  });

  it("rejects an invalid payload schema", () => {
    withTempRoot((root) => {
      const paths = resolvePaths(root);
      generateIssuerKeys(paths);
      const issued = issueCertificate(paths, {
        name: "Ada Lovelace",
        role: "contributor",
        tier: "contributor",
        year: 2027,
        issuedAt: "2027-01-15",
      });

      const tampered = structuredClone(issued.certificate);
      (tampered.payload as { schema: string }).schema = "nephelis.membership.v0";
      writeFileSync(issued.jsonPath, `${JSON.stringify(tampered, null, 2)}\n`, "utf8");

      const result = verifyCertificate(loadCertificate(issued.jsonPath), pinFor(issued.certificate));
      assert.equal(result.ok, false);
      assert.match(result.reason ?? "", /Unsupported payload schema/);
    });
  });
});
