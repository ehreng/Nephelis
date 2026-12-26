import { sign as edSign, verify as edVerify, createPrivateKey, createPublicKey } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { canonicalize, utf8 } from "./canonical.js";
import {
  fingerprintFromEd25519PublicKey,
  fingerprintFromPublicKey,
  fromBase64,
  toBase64,
} from "./encoding.js";
import { loadIssuerKeys } from "./keys.js";
import type { ToolPaths } from "./paths.js";
import { allocateSerial, recordIssuance, saveRegistry } from "./registry.js";
import { renderHtml, renderSvg } from "./render.js";
import {
  ALGORITHM_LABEL,
  CERT_SCHEMA,
  HYBRID_ALGORITHM_LABEL,
  ISSUER_NAME,
  MLDSA_CONTEXT,
  PAYLOAD_SCHEMA,
  TIERS,
  type CertificatePayload,
  type SignedCertificate,
  type Tier,
} from "./types.js";

const CONTEXT_BYTES = utf8(MLDSA_CONTEXT);

export type IssueOptions = {
  name: string;
  role: string;
  tier: string;
  hybrid?: boolean;
  year?: number;
  issuedAt?: string;
};

export type IssueResult = {
  certificate: SignedCertificate;
  jsonPath: string;
  svgPath: string;
  htmlPath: string;
};

export type VerifyOptions = {
  fingerprint?: string;
  ed25519Fingerprint?: string;
  allowUnpinned?: boolean;
};

export type VerifyResult = {
  ok: boolean;
  reason?: string;
  serial?: string;
  fingerprint?: string;
  ed25519Fingerprint?: string;
};

export function parseTier(value: string): Tier {
  if ((TIERS as readonly string[]).includes(value)) {
    return value as Tier;
  }
  throw new Error(`Invalid tier "${value}". Use one of: ${TIERS.join(", ")}`);
}

export function issueCertificate(paths: ToolPaths, options: IssueOptions): IssueResult {
  const memberName = options.name.trim();
  const role = options.role.trim();
  if (!memberName) throw new Error("Member name is required");
  if (!role) throw new Error("Role is required");

  const tier = parseTier(options.tier);
  const hybrid = Boolean(options.hybrid);
  const year = options.year ?? 2027;
  const issuedAt = options.issuedAt ?? new Date().toISOString().slice(0, 10);
  const keys = loadIssuerKeys(paths, hybrid);
  const fingerprint = fingerprintFromPublicKey(keys.mldsaPublic);
  const { serial, registry } = allocateSerial(paths, year);

  const payload: CertificatePayload = {
    schema: PAYLOAD_SCHEMA,
    serial,
    memberName,
    role,
    tier,
    issuedAt,
    issuer: ISSUER_NAME,
    algorithm: hybrid ? HYBRID_ALGORITHM_LABEL : ALGORITHM_LABEL,
    publicKeyFingerprint: fingerprint,
    hybrid,
  };

  if (hybrid) {
    if (!keys.ed25519PublicPem) {
      throw new Error("Hybrid keys missing");
    }
    payload.ed25519PublicKeyFingerprint = fingerprintFromEd25519PublicKey(keys.ed25519PublicPem);
  }

  const message = utf8(canonicalize(payload));
  const mldsaSig = ml_dsa65.sign(message, keys.mldsaSecret, { context: CONTEXT_BYTES });

  const certificate: SignedCertificate = {
    schema: CERT_SCHEMA,
    payload,
    signature: {
      algorithm: "ML-DSA-65",
      context: MLDSA_CONTEXT,
      publicKey: toBase64(keys.mldsaPublic),
      value: toBase64(mldsaSig),
    },
  };

  if (hybrid) {
    if (!keys.ed25519SecretPem || !keys.ed25519PublicPem) {
      throw new Error("Hybrid keys missing");
    }
    const edSig = edSign(null, message, createPrivateKey(keys.ed25519SecretPem));
    certificate.hybridSignature = {
      algorithm: "Ed25519",
      publicKey: keys.ed25519PublicPem.trim(),
      value: toBase64(edSig),
    };
  }

  mkdirSync(paths.issuedDir, { recursive: true, mode: 0o700 });
  const jsonPath = path.join(paths.issuedDir, `${serial}.json`);
  const svgPath = path.join(paths.issuedDir, `${serial}.svg`);
  const htmlPath = path.join(paths.issuedDir, `${serial}.html`);
  writeFileSync(jsonPath, `${JSON.stringify(certificate, null, 2)}\n`, "utf8");
  writeFileSync(svgPath, renderSvg(certificate), "utf8");
  writeFileSync(htmlPath, renderHtml(certificate), "utf8");

  recordIssuance(registry, { serial, issuedAt, tier, fingerprint });
  saveRegistry(paths, registry);

  return { certificate, jsonPath, svgPath, htmlPath };
}

export function loadCertificate(file: string): SignedCertificate {
  return JSON.parse(readFileSync(file, "utf8")) as SignedCertificate;
}

export function verifyCertificate(cert: SignedCertificate, options: VerifyOptions = {}): VerifyResult {
  try {
    if (cert.schema !== CERT_SCHEMA) {
      return { ok: false, reason: "Unsupported certificate schema" };
    }
    if (!cert.payload || !cert.signature) {
      return { ok: false, reason: "Certificate is missing payload or signature" };
    }
    if (cert.payload.schema !== PAYLOAD_SCHEMA) {
      return { ok: false, reason: "Unsupported payload schema", serial: cert.payload.serial };
    }
    if (cert.signature.algorithm !== "ML-DSA-65") {
      return { ok: false, reason: "Unexpected ML-DSA algorithm label" };
    }
    if (cert.signature.context !== MLDSA_CONTEXT) {
      return { ok: false, reason: "Unexpected ML-DSA context" };
    }

    if (!options.allowUnpinned) {
      if (!options.fingerprint) {
        return {
          ok: false,
          reason: "Verification requires a pinned ML-DSA-65 fingerprint (--fingerprint). Pass --allow-unpinned only for local self-consistency smoke tests.",
          serial: cert.payload.serial,
        };
      }
      if (cert.payload.hybrid && !options.ed25519Fingerprint) {
        return {
          ok: false,
          reason: "Hybrid verification requires a pinned Ed25519 fingerprint (--ed25519-fingerprint). Pass --allow-unpinned only for local self-consistency smoke tests.",
          serial: cert.payload.serial,
        };
      }
    }

    const publicKey = fromBase64(cert.signature.publicKey);
    const fingerprint = fingerprintFromPublicKey(publicKey);
    if (cert.payload.publicKeyFingerprint !== fingerprint) {
      return { ok: false, reason: "Public key fingerprint does not match payload", serial: cert.payload.serial };
    }
    if (options.fingerprint && options.fingerprint !== fingerprint) {
      return { ok: false, reason: "Fingerprint does not match the pinned issuer fingerprint", serial: cert.payload.serial };
    }

    const expectedAlgorithm = cert.payload.hybrid ? HYBRID_ALGORITHM_LABEL : ALGORITHM_LABEL;
    if (cert.payload.algorithm !== expectedAlgorithm) {
      return { ok: false, reason: "Payload algorithm label does not match hybrid flag", serial: cert.payload.serial };
    }

    const message = utf8(canonicalize(cert.payload));
    const mldsaOk = ml_dsa65.verify(fromBase64(cert.signature.value), message, publicKey, {
      context: CONTEXT_BYTES,
    });
    if (!mldsaOk) {
      return { ok: false, reason: "ML-DSA-65 signature verification failed", serial: cert.payload.serial, fingerprint };
    }

    let ed25519Fingerprint: string | undefined;
    if (cert.payload.hybrid) {
      if (!cert.hybridSignature || cert.hybridSignature.algorithm !== "Ed25519") {
        return { ok: false, reason: "Hybrid certificate is missing an Ed25519 signature", serial: cert.payload.serial };
      }
      if (!cert.payload.ed25519PublicKeyFingerprint) {
        return {
          ok: false,
          reason: "Hybrid certificate payload is missing the Ed25519 public key fingerprint",
          serial: cert.payload.serial,
        };
      }

      ed25519Fingerprint = fingerprintFromEd25519PublicKey(cert.hybridSignature.publicKey);
      if (cert.payload.ed25519PublicKeyFingerprint !== ed25519Fingerprint) {
        return {
          ok: false,
          reason: "Ed25519 public key fingerprint does not match payload",
          serial: cert.payload.serial,
          fingerprint,
        };
      }
      if (options.ed25519Fingerprint && options.ed25519Fingerprint !== ed25519Fingerprint) {
        return {
          ok: false,
          reason: "Ed25519 fingerprint does not match the pinned issuer fingerprint",
          serial: cert.payload.serial,
          fingerprint,
          ed25519Fingerprint,
        };
      }

      const edOk = edVerify(
        null,
        message,
        createPublicKey(cert.hybridSignature.publicKey),
        Buffer.from(cert.hybridSignature.value, "base64"),
      );
      if (!edOk) {
        return { ok: false, reason: "Ed25519 hybrid signature verification failed", serial: cert.payload.serial, fingerprint };
      }
    }

    return { ok: true, serial: cert.payload.serial, fingerprint, ed25519Fingerprint };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Verification error";
    return { ok: false, reason };
  }
}

export function verifyCertificateFile(file: string, options: VerifyOptions = {}): VerifyResult {
  return verifyCertificate(loadCertificate(file), options);
}
