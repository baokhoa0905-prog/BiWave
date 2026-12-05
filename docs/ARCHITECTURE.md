# Architecture

## Architectural choice: modular monolith

V1 is one Next.js App Router application. Feature boundaries are explicit, but packages are not split into a workspace yet. This avoids unnecessary monorepo/build complexity before the competition prototype is stable.

## Layer responsibilities

- `app/`: route composition only.
- `components/`: presentation and user interaction.
- `core/`: deterministic calculations and browser storage.
- `features/assessments/`: instrument metadata, original BiWave checklist and authorized-score helpers.
- `features/cbti/`: reviewed education content, not individual treatment.
- `features/virtual/`: scene and interaction metadata.
- `features/report/`: derived, non-diagnostic profile.
- `features/ai-extension/`: stable provider-neutral contract; no live model in V1.

## Data flow

User input → typed feature form → validated domain object → pure TypeScript calculation → local browser storage → dashboard/report. The report reads derived metrics from the diary; no AI is needed to calculate scores.

## Storage

V1 uses browser `localStorage`. Data is scoped to a browser profile and device; it is not synchronized. Export/import uses versioned JSON. Clearing browser storage can erase the data. Shared-device risk is called out in Settings.

## Future database boundary

When a backend is needed, introduce a `SleepDataRepository` interface and implement local and remote adapters. Do not let feature components call Supabase directly. Remote storage should not be added until consent, retention, access control, deletion, encryption, and research protocol are specified.

## Future AI boundary

AI receives a minimized `SleepProfileSnapshot`, not direct access to the whole browser store. The provider returns educational observations with citations and explicit limitations. Deterministic scores remain authoritative for their defined formula; AI must never invent or reinterpret a score.

## 3D strategy

React Three Fiber is loaded only on the Virtual route using a client-side dynamic import. The V1 scenes use procedural geometry so no external 3D model hosting is required. A static interaction list remains available alongside the canvas. Production models may later be supplied as optimized local GLB assets with a non-3D fallback.
