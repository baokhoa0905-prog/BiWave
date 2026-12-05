# Algorithm Specification

## 1. Diary calculation contract

Inputs (local clock times):

- bedTime: time the user gets into bed.
- attemptTime: time the user starts trying to sleep.
- sleepOnsetTime: estimated time sleep begins.
- awakeningsMinutes: total self-reported awake minutes after initial sleep onset.
- finalAwakeningTime: final awakening.
- outOfBedTime: time the user leaves bed.

The engine places each time on a monotonically increasing timeline by advancing to the next day when a time is earlier than the preceding event.

Definitions:

- TIB = outOfBed − bedTime.
- Pre-sleep awake in bed = attemptTime − bedTime.
- SOL = sleepOnset − attemptTime.
- Terminal wake = outOfBed − finalAwakening.
- WASO = self-reported awakeningsMinutes.
- TST = TIB − pre-sleep awake in bed − SOL − WASO − terminal wake.
- SE (%) = 100 × TST / TIB.

Validation:

- Times must be valid HH:mm values.
- TIB must be 1–1440 minutes.
- Components cannot exceed TIB.
- Negative wake minutes are rejected.
- The app does not fabricate values for missing fields.

Interpretation note: this is a documented BiWave diary calculation contract. It is not a medical measurement and must not be presented as PSG or actigraphy.

## 2. Summary statistics

- Average nightly TST/SOL/WASO/TIB: arithmetic mean of valid nightly records.
- Overall diary SE: sum(TST) / sum(TIB) × 100; this is a time-weighted aggregate, not the arithmetic mean of nightly SE.
- Weekly chart: most recent seven records ordered by date.

## 3. Raw social jetlag estimate

V1 calculates circular mean sleep midpoint separately for entries marked `workday` and `freeDay`. It then calculates the shortest absolute clock-time difference between the two circular means. The UI labels this `rawDifferenceMinutes` and explicitly states that it is **not MSFsc**. A minimum of two workday midpoints and one free-day midpoint is required to mark the estimate as sufficient for display.

The app does not correct for accumulated sleep debt, infer chronotype, or apply a diagnostic cutoff.

## 4. BMSEP-12 pilot scoring contract

`src/features/assessments/monthly-profile/items.ts` defines 12 original BiWave-authored Vietnamese prompts, three provisional content domains, a 28-day recall period, and five ordinal frequency categories (0–4).

`scoreBmsep()`:

- Rejects unknown item IDs and values outside integer 0–4.
- Scores a domain only when all four items in that domain are answered.
- Reports the overall raw sum only when all 12 items are answered.
- Does not impute missing data.
- Does not apply cut-offs, severity bands, norms, diagnosis or treatment recommendations.
- Labels all outputs as an unvalidated exploratory profile.

Domain raw scores range 0–16; the complete 12-item raw sum ranges 0–48. These are descriptive sums only. They are not validated clinical scores and cannot be compared with PSQI, MOS Sleep-R, SCI, ISI or another instrument.

The prompts are original BiWave content, not a translation or adaptation of an external questionnaire. They must undergo expert/content review and subsequent psychometric evaluation before any claim of validity.

## 5. Preliminary internal-consistency helper

`calculateCronbachAlpha()` computes Pearson-based Cronbach's alpha on listwise complete cases for a caller-specified item set. `calculateBmsepDomainReliability()` applies it separately to the three provisional BMSEP domains. `calculateSci8Reliability()` is a separate exploratory helper for SCI-8-VI when a prespecified study protocol calls for it. None of these functions runs in the user-facing app or sets a pass/fail rule.

The helper:

- Requires at least two unique items.
- Uses only complete cases for the selected items and reports excluded rows.
- Validates the five-category ordinal values (0–4).
- Returns `null` if total-score variance is zero or there are insufficient complete cases.
- Does not label any alpha value as pass/fail.

For ordinal items, Pearson-based alpha is exploratory. A future prespecified analysis should consider polychoric correlations, ordinal alpha and categorical omega, as well as dimensionality and confidence intervals. Alpha alone is not evidence of validity.

## 6. SCI-8 working-translation scoring contract

`src/features/assessments/sci8/items.ts` contains a BiWave Vietnamese working translation of the eight SCI items and explanatory notes. The original order and numeric direction are retained: each item is scored from 4 (more favourable) to 0 (less favourable); complete raw total is 0–32 and higher is more favourable.

- Items 1–4 refer to a typical night in the previous month.
- Items 5–7 refer to effects of poor sleep during the previous month.
- Item 8 asks how long the sleep problem has been present.
- A total is emitted only when all eight items are answered; no imputation is performed.
- The app stores raw responses and raw total only. It does not apply the original cut-off or diagnostic/screening interpretation to the unvalidated Vietnamese working translation.
- The app metadata uses 30 days only as a machine-readable approximation of “previous month”; the item wording retains the original month-based frame and item 8's duration-of-problem frame. Item 8 response bands are kept as documented in the cited SCI form: no problem/<1 month, 1–2 months, 3–6 months, 7–12 months, and >1 year.

The original SCI is licensed for non-commercial use with attribution under CC BY-NC 4.0 as identified by the instrument rights notice. The Vietnamese wording and explanatory descriptions are a BiWave working translation/adaptation and are not validated, officially endorsed, or represented as a validated Vietnamese version. The app must not be commercialized or redistributed outside the license conditions without separate rights review.

## 7. Standardized external instruments and construct boundaries

MOS Sleep-R is listed as a four-week standardized candidate, but its item text and scoring assets are not bundled. QualityMetric licensing/registration and approval of electronic display, scoring, storage/export, translation and target age group must be confirmed before activation. SCI-8 is included as a working Vietnamese translation for insomnia-symptom assessment; it is not a multidimensional replacement for MOS Sleep-R or PSQI.

## 8. Original BiWave reflection and EMA

The six-item sleep-habits reflection and two-slider EMA snapshot are BiWave-authored, exploratory content. They do not produce clinical scores and are not substitutes for CSD, KSS, ESS, ISI or other standardized instruments.

## 9. Test coverage

- Cross-midnight calculations.
- Same-day intervals.
- Impossible component totals.
- Human-readable duration formatting.
- Missing workday/free-day observations.
- Circular midpoint difference.
- BMSEP complete/partial scoring and input validation.
- SCI-8-VI complete/partial raw scoring and item validation.
- Cronbach's alpha complete-case handling and edge cases.

## 10. Future validation needs

Before research claims are made, pre-specify the target construct, measurement model, inclusion/exclusion criteria, missing-data policy, sample-size rationale, comparator, analysis plan, version control and uncertainty. Do not infer diagnostic validity from usability, correlation, internal consistency or completion rate alone.


