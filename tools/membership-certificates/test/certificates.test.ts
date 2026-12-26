import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { issueCertificate, loadCertificate, verifyCertificate } from "../src/certificates.js";
import { generateIssuerKeys } from "../src/keys.js";
import { resolvePaths } from "../src/paths.js";
import type { SignedCertificate } from "../src/types.js";

function withTempRoot(run: (root: string) => void): void {
  const root = mkdtempSync(path.join(tmpdir(), "neph-certs-"));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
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

      const verified = verifyCertificate(first.certificate);
      assert.equal(verified.ok, true);
      assert.equal(verified.serial, "NEPH-2027-0001");

      const verifiedSecond = verifyCertificate(loadCertificate(second.jsonPath));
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
      const result = verifyCertificate(tampered);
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
      const result = verifyCertificate(tampered);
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
      assert.equal(verifyCertificate(issued.certificate).ok, true);

      const tampered: SignedCertificate = structuredClone(issued.certificate);
      tampered.payload.role = "forged-role";
      assert.equal(verifyCertificate(tampered).ok, false);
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
});
