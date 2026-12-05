import type { BiWaveData } from "@/types";
import { summarizeDiary } from "@/core/sleep-calculations";
import { calculateRawSocialJetlag } from "@/core/circadian";
import { buildClinicalSynthesis } from "@/features/assessments/clinical-synthesis";
import { evaluateSleepScheduleEducation } from "@/features/cbti/sleep-restriction-engine";

export function buildSleepProfile(data: BiWaveData) {
  const diary = summarizeDiary(data.diaryEntries);
  const socialJetlag = calculateRawSocialJetlag(data.diaryEntries);
  const clinicalSynthesis = buildClinicalSynthesis(data);
  const sleepScheduleEducation = evaluateSleepScheduleEducation(data.diaryEntries);

  return {
    reportType: "BiWave Sleep Profile (Structured Sleep Profile)",
    generatedAt: new Date().toISOString(),
    schemaVersion: data.schemaVersion,
    diarySummary: {
      nightsRecorded: diary.nights,
      averageTib: diary.averageTib,
      averageTotalSleepMinutes: diary.averageTst,
      averagePreSleepAwakeMinutes: diary.averagePreSleepAwake,
      averageSleepOnsetLatencyMinutes: diary.averageSol,
      averageAwakeAfterSleepOnsetMinutes: diary.averageWaso,
      averageTerminalWakeMinutes: diary.averageTerminalWake,
      overallSleepEfficiencyPercent: diary.overallSleepEfficiency,
    },
    rawSocialJetlag: socialJetlag,
    sleepScheduleEducation,
    clinicalSynthesis,
    assessmentRecords: data.assessmentRecords,
    limitations: [
      "BiWave Sleep Profile là bản tóm tắt phi chẩn đoán từ dữ liệu tự báo cáo, không thay thế đa ký giấc ngủ (PSG) hay chẩn đoán của bác sĩ.",
      "Core Item Pool chỉ phục vụ Nhật ký và biểu đồ; tuyệt đối không tự động điền hoặc thay thế các mục câu hỏi của thang đo chuẩn hóa.",
      "Mô-đun Cửa sổ nằm giường (nguyên lý Spielman) luôn ở chế độ giáo dục có rào chắn (autoPrescriptionDisabled = true), không tự kê lịch hạn chế giấc ngủ cho người dùng công khai hoặc vị thành niên (<18 tuổi).",
      "Khi có cờ cảnh báo từ Clinical Safety Gatekeeper (STOP-Bang nguy cơ cao, IRLSSG 4/4 tiêu chí cốt lõi, PHQ-4 cao), CBT-I đơn thuần không đủ và cần đánh giá chuyên khoa.",
    ],
  };
}
