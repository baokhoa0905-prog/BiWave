# BiWave Sleep Science & Clinical Assessment Toolkit (V2.0.0 — Sleep Science & Interactive Toolkit)

A local-first, modular Next.js + TypeScript sleep medicine toolkit integrating a cross-midnight Sleep Diary, **9 unlocked clinical & research sleep assessment instruments** in medical Vietnamese with `* description` guidance notes, deterministic multi-domain synthesis, interactive 3D CBT-I spaces, and structured FHIR R4 / JSON / CSV exports.

**V2.0.0 does not require Gemini, Pinecone, Supabase, database credentials, or paid API keys to deploy.** All user data stay in browser `localStorage` by default and can be exported/imported locally.

## What is included (V2.0.0 Official Upgrade)

- **9 Unlocked Sleep & Comorbidity Assessment Scales** (with medical Vietnamese translation, `* description` helper notes, exact peer-reviewed scoring algorithms, DOI attribution, and UTF-8 CSV export):
  1. **PSQI** (*Pittsburgh Sleep Quality Index*, Buysse et al., 1989) — 19 self-rated items, exact **7-component algorithm (C1–C7)**, cross-midnight Habitual Sleep Efficiency (`HSE%`), Global 0–21, clinical cutoff `> 5`.
  2. **ISI** (*Insomnia Severity Index*, Bastien et al., 2001) — 7 items, 2-week recall, 0–28 severity bands.
  3. **ESS** (*Epworth Sleepiness Scale*, Johns, 1991) — 8 situations, 0–24 daytime sleepiness bands + Item 8 traffic safety alert.
  4. **STOP-Bang** (Chung et al., 2016) — 8 criteria, built-in **BMI auto-calculator**, and official **2-step OSA risk stratification** (`Total ≥ 5` OR `STOP ≥ 2 + Male / BMI > 35 / Neck > 40 cm`).
  5. **PHQ-4** (Kroenke et al., 2009) — 4 items, 2-week recall, separate **GAD-2** (`≥ 3`) and **PHQ-2** (`≥ 3`) subscales + safety support notice.
  6. **rMEQ** (Adan & Almirall, 1991) — 5 items with exact non-uniform weights (4–25) for Chronotype classification.
  7. **KSS** (*Karolinska Sleepiness Scale*, Åkerstedt & Gillberg, 1990) — 9-point anchored state sleepiness (`≥ 7` microsleep risk threshold).
  8. **SCI-8** (*Sleep Condition Indicator*, Espie et al., 2014) — CC BY-NC 4.0 Vietnamese working translation (0–32 raw score).
  9. **BMSEP-12** — Original BiWave 28-day exploratory 3-domain profile with Cronbach's alpha and ordinal item analysis helpers.
- **Deterministic Multi-Domain Clinical Synthesis Engine** (`src/features/assessments/clinical-synthesis.ts`) combining Diary + all completed scales across 6 sleep medicine domains (Quality, Insomnia, Sleepiness, OSA Risk, Circadian Alignment, Mood Comorbidity).
- **Nightly Sleep Diary** (`/diary`) with cross-midnight rollover and deterministic TIB, Pre-sleep awake, SOL, WASO, Terminal Wake, TST, SE%, and Raw Social Jetlag.
- **Interactive 3D CBT-I Spaces** (`/virtual`), **CBT-I Education Modules** (`/cbti`), **24h Radial Sleep Clock**, **Somatic Arousal Map**, **EMA Snapshot**, and **Knowledge Library** (`/library`).
- **BiWave Sleep Profile** (`/report`) with Print/PDF, JSON Export, and upgraded **FHIR R4 Bundle** including standard LOINC mappings (`93832-4` PSQI, `83107-3` ISI, `83106-5` ESS, `70272-0` PHQ-4).
- **10 Automated Unit Test Suites** (`tests/`).

## Run locally

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

Open `http://localhost:3000`.

## Deploy to GitHub + Vercel (Zero-Config)

1. Unzip `biwave-sleep-toolkit-v2.0.0.zip`.
2. Push the **contents** of `biwave-sleep-toolkit/` to a GitHub repository (ensure `package.json`, `src/`, `public/`, `docs/`, and `tests/` are at the repository root).
3. Import the GitHub repository in **Vercel**:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Node.js Version: **22.x**
   - Environment Variables: **None required**
4. Click **Deploy**.

## Clinical & Research Guardrails

BiWave V2.0.0 is designed for education, structured self-monitoring, and academic research preparation (y học giấc ngủ). It does not replace formal clinical diagnosis, polysomnography (PSG), or clinician-directed treatment. Human-participant studies must follow applicable IRB/SRC review protocols.
