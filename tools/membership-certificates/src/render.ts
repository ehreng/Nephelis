import type { SignedCertificate } from "./types.js";

export function renderSvg(cert: SignedCertificate): string {
  const p = cert.payload;
  const hybridNote = p.hybrid ? "Hybrid: ML-DSA-65 + Ed25519" : "Post-quantum signature";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="780" viewBox="0 0 1100 780" role="img" aria-labelledby="title desc">
  <title id="title">Nephelis membership certificate ${escapeXml(p.serial)}</title>
  <desc id="desc">Digitally signed membership certificate for ${escapeXml(p.memberName)}</desc>
  <rect width="1100" height="780" fill="#0b0d10"/>
  <rect x="28" y="28" width="1044" height="724" fill="none" stroke="#00F0FF" stroke-width="2"/>
  <rect x="40" y="40" width="1020" height="700" fill="none" stroke="#1f6f78" stroke-width="1"/>
  <text x="550" y="110" text-anchor="middle" fill="#00F0FF" font-family="Georgia, serif" font-size="22" letter-spacing="6">NEPHELIS INDUSTRIES</text>
  <text x="550" y="148" text-anchor="middle" fill="#d7dee6" font-family="Georgia, serif" font-size="16" letter-spacing="3">PROJECT AETHER</text>
  <text x="550" y="220" text-anchor="middle" fill="#f4f7fa" font-family="Georgia, serif" font-size="42">Membership Certificate</text>
  <text x="550" y="270" text-anchor="middle" fill="#9aa7b2" font-family="Georgia, serif" font-size="16">This certifies that</text>
  <text x="550" y="330" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="36">${escapeXml(p.memberName)}</text>
  <text x="550" y="380" text-anchor="middle" fill="#d7dee6" font-family="Georgia, serif" font-size="18">is recognized as ${escapeXml(p.role)}</text>
  <text x="550" y="412" text-anchor="middle" fill="#9aa7b2" font-family="Georgia, serif" font-size="16">Track: ${escapeXml(p.tier)}</text>
  <text x="120" y="500" fill="#9aa7b2" font-family="ui-monospace, monospace" font-size="14">Serial</text>
  <text x="120" y="524" fill="#00F0FF" font-family="ui-monospace, monospace" font-size="18">${escapeXml(p.serial)}</text>
  <text x="420" y="500" fill="#9aa7b2" font-family="ui-monospace, monospace" font-size="14">Issued</text>
  <text x="420" y="524" fill="#f4f7fa" font-family="ui-monospace, monospace" font-size="18">${escapeXml(p.issuedAt)}</text>
  <text x="700" y="500" fill="#9aa7b2" font-family="ui-monospace, monospace" font-size="14">Algorithm</text>
  <text x="700" y="524" fill="#f4f7fa" font-family="ui-monospace, monospace" font-size="16">${escapeXml(p.algorithm)}</text>
  <text x="120" y="580" fill="#9aa7b2" font-family="ui-monospace, monospace" font-size="14">Public key fingerprint</text>
  <text x="120" y="604" fill="#d7dee6" font-family="ui-monospace, monospace" font-size="13">${escapeXml(p.publicKeyFingerprint)}</text>
  <text x="120" y="650" fill="#9aa7b2" font-family="Georgia, serif" font-size="14">${escapeXml(hybridNote)} · Verify offline with the membership-certificates CLI</text>
  <text x="120" y="678" fill="#6d7a86" font-family="Georgia, serif" font-size="13">Recognition artifact only — not employment, clearance, or export authorization.</text>
  <text x="120" y="710" fill="#6d7a86" font-family="ui-monospace, monospace" font-size="12">Issuer: ${escapeXml(p.issuer)}</text>
</svg>
`;
}

export function renderHtml(cert: SignedCertificate): string {
  const p = cert.payload;
  const svg = renderSvg(cert);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Membership certificate ${escapeHtml(p.serial)}</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; background: #07090b; color: #e8eef3; font-family: Georgia, serif; }
    main { max-width: 1100px; margin: 0 auto; padding: 24px; }
    .meta { font-family: ui-monospace, monospace; font-size: 13px; color: #9aa7b2; line-height: 1.6; }
    h1 { font-weight: normal; letter-spacing: 0.04em; }
    @media print { body { background: white; color: black; } }
  </style>
</head>
<body>
  <main>
    ${svg}
    <h1>Verification metadata</h1>
    <div class="meta">
      <div>Serial: ${escapeHtml(p.serial)}</div>
      <div>Member: ${escapeHtml(p.memberName)}</div>
      <div>Role / tier: ${escapeHtml(p.role)} / ${escapeHtml(p.tier)}</div>
      <div>Issued: ${escapeHtml(p.issuedAt)}</div>
      <div>Algorithm: ${escapeHtml(p.algorithm)}</div>
      <div>Fingerprint: ${escapeHtml(p.publicKeyFingerprint)}</div>
      ${p.ed25519PublicKeyFingerprint ? `<div>Ed25519 fingerprint: ${escapeHtml(p.ed25519PublicKeyFingerprint)}</div>` : ""}
      <div>Schema: ${escapeHtml(p.schema)}</div>
      <div>Hybrid: ${p.hybrid ? "yes" : "no"}</div>
      <div>Verify: pnpm cli verify --cert issued/${escapeHtml(p.serial)}.json --fingerprint ${escapeHtml(p.publicKeyFingerprint)}${p.ed25519PublicKeyFingerprint ? ` --ed25519-fingerprint ${escapeHtml(p.ed25519PublicKeyFingerprint)}` : ""}</div>
    </div>
  </main>
</body>
</html>
`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function escapeHtml(value: string): string {
  return escapeXml(value);
}
