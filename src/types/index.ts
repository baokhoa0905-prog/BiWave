export type DayType = "workday" | "freeDay";

export interface SleepDiaryEntry {
  id: string;
  date: string; // local calendar date, YYYY-MM-DD
  bedTime: string; // HH:mm, time the user got into bed
  attemptTime: string; // HH:mm, time the user started trying to sleep
  sleepOnsetTime: string; // HH:mm, estimated
  awakeningsMinutes: number; // total self-reported awake minutes after sleep onset
  finalAwakeningTime: string; // HH:mm
  outOfBedTime: string; // HH:mm
  napMinutes: number;
  dayType: DayType;
  caffeineAfterNoon: boolean;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SleepMetrics {
  tibMinutes: number;
  solMinutes: number;
  preSleepAwakeMinutes: number;
  wasoMinutes: number;
  terminalWakeMinutes: number;
  tstMinutes: number;
  sleepEfficiency: number | null;
  sleepMidpointMinutes: number | null;
}

export interface SomaticMarker {
  region: string;
  intensity: 1 | 2 | 3;
}

export type ClinicalRiskLevel = "low" | "moderate" | "high" | "severe" | "neutral";

export interface AssessmentRecord {
  id: string;
  instrumentId: string;
  completedAt: string;
  responses: Record<string, string | number | boolean>;
  score?: number;
  scoreLabel?: string;
  clinicalBand?: string;
  clinicalRiskLevel?: ClinicalRiskLevel;
  instrumentVersion?: string;
  recallPeriodDays?: number;
  recallPeriodLabel?: string;
  translationStatus?: "source_language" | "working_translation" | "validated_translation" | "original_unvalidated";
  completionStatus?: "complete" | "partial" | "unknown";
  scoreBreakdown?: Record<string, number | null>;
  methodologyNote?: string;
}

export interface BiWaveData {
  schemaVersion: "1.0.0";
  diaryEntries: SleepDiaryEntry[];
  assessmentRecords: AssessmentRecord[];
  somaticMarkers: SomaticMarker[];
  reflections: { id: string; prompt: string; response: string; createdAt: string }[];
  settings: { displayName: string; disclaimerAccepted: boolean };
}

export interface InstrumentRegistryItem {
  id: string;
  name: string;
  localName: string;
  recallPeriod: string;
  purpose: string;
  status:
    | "available_original"
    | "validated_reference"
    | "pilot_unvalidated"
    | "translation_working"
    | "permission_pending"
    | "protocol_review_required";
  itemsBundled: boolean;
  note: string;
  citation?: string;
  license?: string;
  sourceUrl?: string;
  ageScope?: string;
}
