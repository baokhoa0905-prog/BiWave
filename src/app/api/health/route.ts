import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "BiWave Sleep Science & Interactive Toolkit",
    version: "3.0.0",
    mode: "local-first",
    temporalTiers: ["T1-Acute", "T2-Circadian", "T3-SubAcute-CBTI", "T4-Monthly", "T5-Safety-Triage"],
    unlockedScales: [
      "PSQI",
      "ISI",
      "DBAS-16",
      "ESS",
      "STOP-Bang",
      "IRLSSG",
      "PHQ-4",
      "rMEQ",
      "KSS",
      "SCI-8",
      "BMSEP-12",
    ],
    externalServicesRequired: false,
    timestamp: new Date().toISOString(),
  });
}
