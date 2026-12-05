import type { BiWaveData, SleepDiaryEntry, AssessmentRecord, SomaticMarker } from "@/types";

const STORAGE_KEY = "biwave.sleep-toolkit.v1";

export const EMPTY_DATA: BiWaveData = {
  schemaVersion: "1.0.0",
  diaryEntries: [],
  assessmentRecords: [],
  somaticMarkers: [],
  reflections: [],
  settings: { displayName: "Bạn", disclaimerAccepted: false },
};

export function loadData(): BiWaveData {
  if (typeof window === "undefined") return EMPTY_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DATA;
    const parsed = JSON.parse(raw) as BiWaveData;
    if (parsed.schemaVersion !== "1.0.0") return EMPTY_DATA;
    return {
      ...EMPTY_DATA,
      ...parsed,
      diaryEntries: Array.isArray(parsed.diaryEntries) ? parsed.diaryEntries : [],
      assessmentRecords: Array.isArray(parsed.assessmentRecords) ? parsed.assessmentRecords : [],
      somaticMarkers: Array.isArray(parsed.somaticMarkers) ? parsed.somaticMarkers : [],
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      settings: {
        displayName: typeof parsed.settings?.displayName === "string" ? parsed.settings.displayName : EMPTY_DATA.settings.displayName,
        disclaimerAccepted: Boolean(parsed.settings?.disclaimerAccepted),
      },
    };
  } catch {
    return EMPTY_DATA;
  }
}

export function saveData(data: BiWaveData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportData(data: BiWaveData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `biwave-data-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importDataFile(file: File): Promise<BiWaveData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được tệp."));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BiWaveData;
        if (
          parsed.schemaVersion !== "1.0.0" ||
          !Array.isArray(parsed.diaryEntries) ||
          !Array.isArray(parsed.assessmentRecords) ||
          !Array.isArray(parsed.somaticMarkers) ||
          !Array.isArray(parsed.reflections) ||
          !parsed.settings || typeof parsed.settings.displayName !== "string"
        ) {
          throw new Error("File không đúng cấu trúc BiWave V1.");
        }
        for (const entry of parsed.diaryEntries) {
          if (!entry || typeof entry.id !== "string" || typeof entry.date !== "string" || typeof entry.bedTime !== "string" || typeof entry.attemptTime !== "string" || typeof entry.sleepOnsetTime !== "string" || typeof entry.finalAwakeningTime !== "string" || typeof entry.outOfBedTime !== "string" || !Number.isFinite(entry.awakeningsMinutes) || !Number.isFinite(entry.napMinutes)) {
            throw new Error("Có bản ghi nhật ký sai cấu trúc trong file.");
          }
        }
        resolve({ ...EMPTY_DATA, ...parsed });
      } catch (error) {
        reject(error instanceof Error ? error : new Error("JSON không hợp lệ."));
      }
    };
    reader.readAsText(file);
  });
}

export function upsertDiaryEntry(data: BiWaveData, entry: SleepDiaryEntry): BiWaveData {
  const exists = data.diaryEntries.some((item) => item.id === entry.id);
  return {
    ...data,
    diaryEntries: exists
      ? data.diaryEntries.map((item) => item.id === entry.id ? entry : item)
      : [...data.diaryEntries, entry],
  };
}

export function addAssessment(data: BiWaveData, record: AssessmentRecord): BiWaveData {
  return { ...data, assessmentRecords: [record, ...data.assessmentRecords] };
}

export function setSomaticMarkers(data: BiWaveData, markers: SomaticMarker[]): BiWaveData {
  return { ...data, somaticMarkers: markers };
}
