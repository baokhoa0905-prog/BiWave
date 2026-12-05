/**
 * BiWave Core Item Pool & Data Dictionary (V3.0.0).
 *
 * ARCHITECTURAL RULE (Construct Validity Guardrail):
 * Core variables are collected ONCE for Sleep Diary, Dashboard, Circadian Analytics,
 * and Sleep Profile visualizations to eliminate survey fatigue.
 * They MUST NEVER silently substitute or auto-fill standardized psychometric items
 * (PSQI, ISI, ESS, DBAS-16, STOP-Bang, PHQ-4, rMEQ, SCI-8), which preserve their
 * exact original wording, recall period, and response anchors.
 */

export type CoreItemGroup =
  | "sleep_timing"
  | "sleep_continuity"
  | "sleep_opportunity"
  | "daytime_factors"
  | "circadian_context"
  | "somatic_cognitive_context";

export interface CoreItemDefinition {
  id: string;
  group: CoreItemGroup;
  label: string;
  unit: string;
  usedBy: string[];
  neverSubstitutes: string[];
}

export const CORE_ITEM_POOL: CoreItemDefinition[] = [
  // 1. Sleep Timing
  { id: "bedTime", group: "sleep_timing", label: "Giờ lên giường (Bedtime)", unit: "HH:mm", usedBy: ["Sleep Diary", "Radial Sleep Clock", "Waterfall Chart"], neverSubstitutes: ["PSQI Q1"] },
  { id: "attemptTime", group: "sleep_timing", label: "Giờ bắt đầu cố gắng ngủ", unit: "HH:mm", usedBy: ["Sleep Diary", "SOL Engine"], neverSubstitutes: ["PSQI Q1"] },
  { id: "sleepOnsetTime", group: "sleep_timing", label: "Ước tính thời điểm thiếp đi", unit: "HH:mm", usedBy: ["Sleep Diary", "Circadian Midpoint"], neverSubstitutes: ["PSQI Q2"] },
  { id: "finalAwakeningTime", group: "sleep_timing", label: "Giờ thức giấc cuối cùng", unit: "HH:mm", usedBy: ["Sleep Diary", "Terminal Wake Engine"], neverSubstitutes: ["PSQI Q3"] },
  { id: "outOfBedTime", group: "sleep_timing", label: "Giờ rời khỏi giường", unit: "HH:mm", usedBy: ["Sleep Diary", "TIB Engine"], neverSubstitutes: ["PSQI Q3"] },

  // 2. Sleep Continuity
  { id: "solMinutes", group: "sleep_continuity", label: "Độ trễ vào giấc (SOL)", unit: "minutes", usedBy: ["Sleep Diary", "Waterfall Chart", "7-Axis Profile"], neverSubstitutes: ["PSQI Q2", "SCI-8 Item 1"] },
  { id: "wasoMinutes", group: "sleep_continuity", label: "Tổng phút thức giữa đêm (WASO)", unit: "minutes", usedBy: ["Sleep Diary", "Waterfall Chart", "7-Axis Profile"], neverSubstitutes: ["SCI-8 Item 2"] },
  { id: "terminalWakeMinutes", group: "sleep_continuity", label: "Thời gian thức cuối trước khi rời giường (TW)", unit: "minutes", usedBy: ["Sleep Diary", "Waterfall Chart"], neverSubstitutes: ["ISI Item 1c"] },
  { id: "tstMinutes", group: "sleep_continuity", label: "Tổng thời gian ngủ ước tính (TST)", unit: "minutes", usedBy: ["Dashboard", "Sleep Profile", "7-Axis Profile"], neverSubstitutes: ["PSQI Q4"] },

  // 3. Sleep Opportunity
  { id: "tibMinutes", group: "sleep_opportunity", label: "Tổng thời gian nằm trên giường (TIB)", unit: "minutes", usedBy: ["Sleep Diary", "Waterfall Chart", "Schedule Education"], neverSubstitutes: ["PSQI C4 TIB"] },
  { id: "preSleepAwakeMinutes", group: "sleep_opportunity", label: "Thời gian thức trên giường trước khi cố ngủ", unit: "minutes", usedBy: ["Sleep Diary", "Waterfall Chart"], neverSubstitutes: ["PSQI Q2"] },
  { id: "sleepEfficiency", group: "sleep_opportunity", label: "Hiệu suất giấc ngủ từ nhật ký (SE%)", unit: "%", usedBy: ["Dashboard", "Sleep Profile", "Schedule Education"], neverSubstitutes: ["PSQI C4 HSE%"] },

  // 4. Daytime Factors
  { id: "napMinutes", group: "daytime_factors", label: "Tổng phút ngủ trưa/ngủ ngắn ban ngày", unit: "minutes", usedBy: ["Sleep Diary"], neverSubstitutes: ["ESS"] },
  { id: "caffeineAfterNoon", group: "daytime_factors", label: "Sử dụng caffeine sau buổi trưa", unit: "boolean", usedBy: ["Sleep Diary", "Stimulus Control Room"], neverSubstitutes: ["PSQI Q5"] },

  // 5. Circadian Context
  { id: "workdayMidpoint", group: "circadian_context", label: "Trung điểm ngủ ngày có lịch cố định", unit: "clock-minutes", usedBy: ["Circadian Phase Chart", "Social Jetlag"], neverSubstitutes: ["rMEQ"] },
  { id: "freeDayMidpoint", group: "circadian_context", label: "Trung điểm ngủ ngày tự do", unit: "clock-minutes", usedBy: ["Circadian Phase Chart", "Social Jetlag"], neverSubstitutes: ["rMEQ"] },
  { id: "rawSocialJetlagMinutes", group: "circadian_context", label: "Độ lệch trung điểm ngủ thô (Raw Social Jetlag)", unit: "minutes", usedBy: ["Sleep Profile", "Circadian Phase Chart"], neverSubstitutes: ["MCTQ MSFsc"] },

  // 6. Somatic & Cognitive Context
  { id: "somaticMarkers", group: "somatic_cognitive_context", label: "Vùng căng cơ / bồn chồn trên Somatic Arousal Map", unit: "region + intensity (1-3)", usedBy: ["Liminal Room PMR", "2x2 Pattern Matrix"], neverSubstitutes: ["IRLSSG"] },
  { id: "cognitiveReflections", group: "somatic_cognitive_context", label: "Suy nghĩ tái cấu trúc tại Cognitive Observatory", unit: "text", usedBy: ["Cognitive Observatory", "Sleep Profile"], neverSubstitutes: ["DBAS-16"] },
];
