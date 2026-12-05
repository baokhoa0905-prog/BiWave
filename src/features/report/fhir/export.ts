import type { AssessmentRecord, SleepDiaryEntry } from "@/types";
import { calculateSleepMetrics } from "@/core/sleep-calculations";

const ASSESSMENT_LOINC_MAP: Record<string, { code: string; display: string }> = {
  "psqi-vi-academic": { code: "93832-4", display: "Pittsburgh Sleep Quality Index (PSQI) Global Score" },
  "isi-vi-academic": { code: "83107-3", display: "Insomnia Severity Index (ISI) Total Score" },
  "ess-vi-academic": { code: "83106-5", display: "Epworth Sleepiness Scale (ESS) Total Score" },
  "phq4-vi-academic": { code: "70272-0", display: "Patient Health Questionnaire 4 (PHQ-4) Total Score" },
  "stop-bang-vi-academic": { code: "biwave-stop-bang", display: "STOP-Bang OSA Risk Score" },
  "rmeq-vi-academic": { code: "biwave-rmeq", display: "Reduced Morningness-Eveningness Questionnaire (rMEQ) Score" },
  "kss-vi-academic": { code: "biwave-kss", display: "Karolinska Sleepiness Scale (KSS) Score" },
  "sci-8-vietnamese-working-translation": { code: "biwave-sci8", display: "Sleep Condition Indicator (SCI-8) Raw Score" },
  "biwave-monthly-sleep-experience-profile": { code: "biwave-bmsep12", display: "BMSEP-12 Exploratory Raw Score" },
};

/**
 * Builds a de-identified, FHIR R4-shaped Bundle draft from diary-derived values
 * and optionally completed clinical assessment records (with standard LOINC mappings).
 * Prototype interoperability artifact; must be validated against the target EHR/IG before clinical exchange.
 */
export function buildFhirSleepDiaryBundle(
  entries: SleepDiaryEntry[],
  assessments: AssessmentRecord[] = [],
) {
  const diaryObservations = entries.flatMap((entry) => {
    const metrics = calculateSleepMetrics(entry);
    const effectiveDateTime = `${entry.date}T12:00:00`;
    const common = {
      resourceType: "Observation",
      status: "final",
      category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "survey", display: "Survey" }] }],
      effectiveDateTime,
      note: [{ text: "Self-reported sleep diary estimate from BiWave V2.0.0. Not a physiological measurement or diagnosis." }],
    };
    const make = (code: string, display: string, value: number, unit: string, unitCode: string) => ({
      ...common,
      code: { coding: [{ system: "https://biwave.example.org/fhir/CodeSystem/sleep-diary-metric", code, display }], text: display },
      valueQuantity: { value: Number(value.toFixed(2)), unit, system: "http://unitsofmeasure.org", code: unitCode },
    });
    return [
      make("tib", "Time in bed", metrics.tibMinutes, "minutes", "min"),
      make("sol", "Sleep onset latency", metrics.solMinutes, "minutes", "min"),
      make("waso", "Wake after sleep onset", metrics.wasoMinutes, "minutes", "min"),
      make("tst", "Total sleep time", metrics.tstMinutes, "minutes", "min"),
      make("se", "Diary-estimated sleep efficiency", metrics.sleepEfficiency ?? 0, "%", "%"),
    ];
  });

  const assessmentObservations = assessments
    .filter((rec) => typeof rec.score === "number")
    .map((rec) => {
      const mapping = ASSESSMENT_LOINC_MAP[rec.instrumentId] ?? {
        code: rec.instrumentId,
        display: rec.instrumentId,
      };
      const isLoinc = /^\d+-\d$/.test(mapping.code);
      return {
        resourceType: "Observation",
        status: "final",
        category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "survey", display: "Survey" }] }],
        code: {
          coding: [
            {
              system: isLoinc ? "http://loinc.org" : "https://biwave.example.org/fhir/CodeSystem/assessment-score",
              code: mapping.code,
              display: mapping.display,
            },
          ],
          text: mapping.display,
        },
        effectiveDateTime: rec.completedAt,
        valueQuantity: {
          value: rec.score,
          unit: "{score}",
          system: "http://unitsofmeasure.org",
          code: "{score}",
        },
        interpretation: rec.clinicalBand ? [{ text: rec.clinicalBand }] : undefined,
        note: [{ text: rec.scoreLabel ?? "BiWave self-reported assessment record." }],
      };
    });

  return {
    resourceType: "Bundle",
    type: "collection",
    timestamp: new Date().toISOString(),
    meta: {
      tag: [
        {
          system: "https://biwave.example.org/fhir/CodeSystem/export-status",
          code: "prototype-draft-v2",
          display: "BiWave V2.0.0 FHIR R4 Bundle draft (diary + clinical scales); validate before clinical exchange",
        },
      ],
    },
    entry: [...diaryObservations, ...assessmentObservations].map((resource) => ({ resource })),
  };
}
