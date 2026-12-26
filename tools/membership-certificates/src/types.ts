export const PAYLOAD_SCHEMA = "nephelis.membership.v1";
export const CERT_SCHEMA = "nephelis.membership.cert.v1";
export const ALGORITHM_LABEL = "ML-DSA-65 (FIPS 204)";
export const HYBRID_ALGORITHM_LABEL = "ML-DSA-65 (FIPS 204) + Ed25519";
export const MLDSA_CONTEXT = "nephelis.membership.v1";
export const ISSUER_NAME = "Nephelis Industries / Project AETHER";
export const SERIAL_PREFIX = "NEPH";

export const TIERS = ["observer", "contributor", "working-group", "core"] as const;
export type Tier = (typeof TIERS)[number];

export type CertificatePayload = {
  schema: typeof PAYLOAD_SCHEMA;
  serial: string;
  memberName: string;
  role: string;
  tier: Tier;
  issuedAt: string;
  issuer: string;
  algorithm: string;
  publicKeyFingerprint: string;
  hybrid: boolean;
};

export type MlDsaSignatureBlock = {
  algorithm: "ML-DSA-65";
  context: string;
  publicKey: string;
  value: string;
};

export type Ed25519SignatureBlock = {
  algorithm: "Ed25519";
  publicKey: string;
  value: string;
};

export type SignedCertificate = {
  schema: typeof CERT_SCHEMA;
  payload: CertificatePayload;
  signature: MlDsaSignatureBlock;
  hybridSignature?: Ed25519SignatureBlock;
};

export type Registry = {
  year: number;
  next: number;
  issued: Array<{
    serial: string;
    issuedAt: string;
    tier: Tier;
    fingerprint: string;
  }>;
};
