"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

function isPrivateOpsUrl(url: string): boolean {
  try {
    const pathname = new URL(url, "https://www.nephelisindustries.com").pathname;
    return pathname === "/ops" || pathname.startsWith("/ops/");
  } catch {
    return false;
  }
}

export default function SiteAnalytics() {
  return (
    <>
      <Analytics
        beforeSend={(event) => (isPrivateOpsUrl(event.url) ? null : event)}
      />
      <SpeedInsights
        beforeSend={(event) => (isPrivateOpsUrl(event.url) ? null : event)}
      />
    </>
  );
}
