# Build and Verification Record — BiWave V1.2.2

## Scope of this revision

- Added SCI-8 as a working Vietnamese translation under its stated non-commercial attribution licence; original item scoring direction retained, but no clinical cut-off or screening interpretation is applied to the unvalidated translation.
- Kept MOS Sleep-R as a multidimensional standardized four-week candidate with the item content/scoring assets locked pending QualityMetric authorization and an accepted Vietnamese translation process.
- Kept BMSEP-12 as an original BiWave 28-day exploratory questionnaire, explicitly not validated and not equivalent to PSQI/MOS/SCI.
- Added SCI-8 raw scoring, local record saving and CSV export, plus unit tests. Corrected item 8 duration bands to the cited SCI form (no problem/<1 month; 1–2; 3–6; 7–12 months; >1 year) and added a regression test.
- Added ordinal item descriptives (category distributions, missingness, mean/SD) and corrected item-rest Pearson correlations as exploratory research utilities.
- Strengthened Cronbach-alpha input validation so malformed observed values are rejected rather than silently counted as missing.
- Retained domain-level BMSEP reliability helpers; no unsubstantiated single 12-item alpha is calculated.

## Included automated tests

- Cross-midnight and same-day sleep diary calculations, component-total validation and duration formatting.
- Workday/free-day midpoint availability and circular difference.
- BMSEP complete/partial scoring and input validation.
- SCI-8 complete/partial raw scoring and input validation.
- Cronbach alpha example, listwise complete-case handling, zero variance, duplicate IDs, range validation and malformed-value rejection.
- BMSEP domain-specific exploratory reliability helper.
- Ordinal item category summaries, missingness and corrected item-rest correlations.

## Checks performed in this packaging environment

- Standalone strict TypeScript compilation of core calculation, BMSEP scoring/export, Cronbach-alpha, item-analysis and SCI-8 scoring/export modules.
- TypeScript/TSX syntax transpilation across source and test files.
- Runtime unit-test harness: 25 tests passed, 0 failed across sleep calculations, Social Jetlag, BMSEP scoring/reliability, SCI-8 scoring/reliability, Cronbach alpha and ordinal item analysis. This used a temporary TypeScript transpile hook because the project dependencies could not be installed; it is not a claim that `npm test` via the package script was executed.
- Manual runtime checks on overnight calculations, BMSEP scoring/missing-data behavior, SCI-8 raw score direction, and Cronbach-alpha edge cases.

## Full application build status

A full Next.js production build is **not certified in this packaging environment** because `npm install` could not complete: the environment encountered a network/DNS failure while reaching `registry.npmjs.org`. Standalone core compilation and syntax transpilation do not replace full application typecheck, test execution or production build.

## Required local verification

Use Node.js 22.x (package engine: `>=22 <25`):

```bash
node -v
npm -v
npm install
npm run typecheck
npm test
npm run build
```

Commit the generated `package-lock.json` after a successful install. Do not declare production readiness until all four project commands finish successfully and browser QA is complete.
