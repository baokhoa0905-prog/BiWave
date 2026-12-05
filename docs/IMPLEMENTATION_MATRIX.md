# BiWave V1.2.2 Implementation Matrix

This document maps the visible product modules to their implementation locations. It is intended to help the team maintain traceability between the interface, algorithms, and evidence.

| Product area | Route | Main implementation | Validation / notes |
|---|---|---|---|
| Overview dashboard | `/dashboard` | `src/components/Dashboard.tsx` | Derived only from locally stored diary and reflection records |
| Sleep diary | `/diary` | `src/components/DiaryApp.tsx` | `src/core/sleep-calculations.ts`; cross-midnight validation |
| Assessments | `/assessments` | `src/components/AssessmentApp.tsx` | Registry distinguishes original, pilot-unvalidated, licensed-pending and protocol-review instruments |
| SCI-8 Vietnamese working translation | `/assessments` | `src/features/assessments/sci8/`, `src/components/Sci8Assessment.tsx` | 8 items; 4–0 original scoring direction; raw 0–32 only; no cut-off applied to unvalidated translation; CC BY-NC 4.0 attribution |
| BMSEP-12 four-week profile | `/assessments` | `src/features/assessments/monthly-profile/` | 12 original Vietnamese prompts, three provisional domains, 28-day recall, descriptive raw scores only; no cut-offs |
| Research psychometrics helpers | Code module | `src/features/assessments/research/` | Exploratory Cronbach alpha, ordinal item distributions, missingness, corrected item-rest correlations; no pass/fail interpretation |
| MOS Sleep-R candidate | Registry only | `src/features/assessments/instrument-registry.ts` | 4-week standardized candidate; item content/scoring not bundled pending QualityMetric license and translation approval |
| SCI-8 translation governance | `src/features/assessments/instrument-registry.ts` | Working Vietnamese translation under CC BY-NC 4.0 attribution; translation not validated; adult evidence does not establish adolescent validity |
| CBT-I education | `/cbti` | `src/components/CbtiApp.tsx` | Content in `src/features/cbti/lessons.ts`; educational, not individualized treatment |
| Virtual spaces | `/virtual` | `src/components/VirtualApp.tsx`, `SceneCanvas.tsx` | Three procedural scenes; 3D is dynamically loaded and has a fallback |
| Sleep Profile | `/report` | `src/components/ReportApp.tsx` | JSON, print/PDF via browser, FHIR-shaped draft only |
| Knowledge library | `/library` | `src/components/LibraryApp.tsx` | Curated educational content with references |
| Local data controls | `/settings` | `src/components/SettingsApp.tsx` | Export/import/delete; browser localStorage only |
| Health check | `/api/health` | `src/app/api/health/route.ts` | Confirms app endpoint, not external clinical-service connectivity |
| Future AI interface | Not active in V1 | `src/features/ai-extension/contracts.ts` | Provider-neutral interface only; no API keys or live AI calls |

## Deterministic calculation contract

- Time fields use local `HH:mm` values and are rolled forward across midnight in the order recorded.
- `TIB` is get-into-bed to out-of-bed.
- `Pre-sleep awake` is get-into-bed to attempt-to-sleep.
- `SOL` is attempt-to-sleep to estimated sleep onset.
- `WASO` is the user's total estimated awake minutes after initial sleep onset.
- `Terminal wake` is final awakening to out-of-bed.
- `TST` is TIB minus pre-sleep awake, SOL, WASO, and terminal wake.
- `SE` is diary-estimated TST divided by TIB multiplied by 100.
- Nap minutes are kept as a separate daytime variable and are not added to the main nocturnal TST.

All time values are self-reported estimates, not physiological measurements. A complete overnight record must be checked for chronological consistency and impossible component totals.

## What V1.2.2 intentionally does not do

- No disease diagnosis, treatment recommendation, or automatic CBT-I prescription.
- No sleep restriction/sleep compression schedule generator.
- No PSQI item content or unofficial translation.
- No MOS Sleep-R item content, scoring assets or norms until license/authorization is confirmed.
- SCI-8 working translation is non-commercial only and must retain attribution; no original cut-off or interpretation is applied to the unvalidated translation.
- BMSEP-12 is explicitly labelled an unvalidated BiWave-developed pilot measure.
- No server-side patient database, account system, or cloud sync.
- No Gemini, Pinecone, or Supabase calls.
- No claim that a FHIR-shaped JSON draft is a validated clinical interoperability implementation.

## Measurement and validation boundary

BMSEP-12 has no normative data, cut-off, diagnostic interpretation or evidence of measurement invariance. SCI-8-VI is a working translation and has no Vietnamese measurement validation; do not apply the original SCI cut-off to it. Its three domain scores are provisional descriptive summaries. Do not present the raw total as a clinical severity score. The Pearson-based alpha and corrected item-rest helpers are preliminary research utilities, not validation certificates. For ordinal items, plan appropriate polychoric/ordinal methods and inspect dimensionality before interpreting internal consistency.

## Upgrade boundary for AI V2

Add provider adapters only under `src/features/ai-extension/` and server routes under `src/app/api/ai/`. Keep all deterministic scoring and calculations in `src/core/` and the assessment feature modules. AI may explain verified outputs; it must not recompute licensed scale scores or invent a diagnosis.
