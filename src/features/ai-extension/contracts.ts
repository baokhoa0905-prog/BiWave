/**
 * Provider-neutral AI Extension Contracts (BiWave V3.0.0).
 *
 * Keeps deterministic psychometric scoring and sleep diary calculations
 * completely decoupled from future LLM/RAG adapters (e.g., Gemini + Pinecone).
 * AI adapters consume verified SleepProfile outputs and generate educational
 * explanations only — never recomputing clinical scores or diagnosing disease.
 */

export interface SleepProfilePayload {
  profileId: string;
  schemaVersion: string;
  assessment: {
    instrumentId: string;
    instrumentVersion: string;
    score?: number;
    clinicalBand?: string;
    completedAt: string;
  }[];
  sleepDiary: {
    date: string;
    dayType: "workday" | "freeDay";
    bedtime?: string;
    sleepOnset?: string;
    finalAwakening?: string;
    outOfBed?: string;
    solMinutes?: number;
    wasoMinutes?: number;
    terminalWakeMinutes?: number;
    tstMinutes?: number;
    tibMinutes?: number;
    sleepEfficiency?: number | null;
  }[];
  contextualData: {
    daytimeSleepiness?: number;
    perceivedArousal?: number;
    somaticRegions?: string[];
    environmentalFactors?: string[];
  };
}

export interface AdaptiveEducationalInsight {
  generatedAt: string;
  provider: string;
  summary: string;
  suggestedEducationalModules: string[];
  safetyDisclaimer: string;
  citations: string[];
}

export interface AiExtensionAdapter {
  readonly providerId: string;
  readonly active: boolean;
  generateEducationalInsights(
    profile: SleepProfilePayload,
  ): Promise<AdaptiveEducationalInsight>;
}
