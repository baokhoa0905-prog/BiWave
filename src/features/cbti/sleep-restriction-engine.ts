import type { SleepDiaryEntry } from "@/types";
import { summarizeDiary } from "@/core/sleep-calculations";

export interface SleepScheduleEducationOutput {
  nightsAnalyzed: number;
  sufficientForEducationalReview: boolean;
  averageTstMinutes: number | null;
  averageTibMinutes: number | null;
  overallSePercent: number | null;
  titrationCategory: "increase_window_zone" | "maintain_zone" | "review_compression_zone" | "insufficient_data";
  theoreticalSpielmanDeltaMinutes: number | null;
  clinicianReviewedProtocolRequired: true;
  autoPrescriptionDisabled: true;
  educationalSummary: string;
  safetyGuardrail: string;
}

/**
 * Educational Sleep Scheduling & Clinician-Reviewed Protocol Engine.
 *
 * Implements the pure deterministic Spielman (1987) SE% titration bands
 * (>=85%: +15 min; 80-84.9%: maintain; <80%: -15 min) STRICTLY as an
 * educational/research calculation module.
 *
 * SAFETY GUARDRAIL (IRB / ISEF):
 * Public self-guided users (especially minors <18 or individuals with OSA,
 * bipolar disorder, epilepsy, or severe daytime sleepiness) MUST NOT receive
 * an automated sleep restriction prescription. `autoPrescriptionDisabled` is
 * hardcoded to `true`.
 */
export function evaluateSleepScheduleEducation(
  entries: SleepDiaryEntry[],
): SleepScheduleEducationOutput {
  const summary = summarizeDiary(entries);
  const sufficient = summary.nights >= 7 && summary.overallSleepEfficiency !== null;

  if (!sufficient || summary.overallSleepEfficiency === null) {
    return {
      nightsAnalyzed: summary.nights,
      sufficientForEducationalReview: false,
      averageTstMinutes: summary.averageTst,
      averageTibMinutes: summary.averageTib,
      overallSePercent: summary.overallSleepEfficiency,
      titrationCategory: "insufficient_data",
      theoreticalSpielmanDeltaMinutes: null,
      clinicianReviewedProtocolRequired: true,
      autoPrescriptionDisabled: true,
      educationalSummary: `Hiện có ${summary.nights}/7 đêm nhật ký hợp lệ. Trong tài liệu CBT-I, chuyên gia thường xem xét tối thiểu 7 đêm nhật ký liên tiếp trước khi thảo luận về cửa sổ nằm giường (Time in Bed).`,
      safetyGuardrail:
        "BiWave không tự động kê lịch hạn chế giấc ngủ (Sleep Restriction). Ngưỡng 5.0 giờ không phải mức an toàn chung cho mọi độ tuổi, đặc biệt không áp dụng tự ý cho người dưới 18 tuổi.",
    };
  }

  const se = summary.overallSleepEfficiency;
  if (se >= 85) {
    return {
      nightsAnalyzed: summary.nights,
      sufficientForEducationalReview: true,
      averageTstMinutes: summary.averageTst,
      averageTibMinutes: summary.averageTib,
      overallSePercent: se,
      titrationCategory: "increase_window_zone",
      theoreticalSpielmanDeltaMinutes: 15,
      clinicianReviewedProtocolRequired: true,
      autoPrescriptionDisabled: true,
      educationalSummary: `Hiệu suất ngủ trung bình 7+ đêm đạt ${se.toFixed(1)}% (≥ 85%). Theo nguyên lý lý thuyết Spielman, trong phác đồ có bác sĩ giám sát, vùng này thường tương ứng khả năng nới rộng cửa sổ nằm giường thêm +15 phút mỗi tuần nếu người dùng vẫn cảm thấy buồn ngủ ban ngày.`,
      safetyGuardrail:
        "Chỉ mang tính minh họa cơ chế thuật toán CBT-I; mọi điều chỉnh lịch ngủ thực tế cần được chuyên gia y tế đánh giá theo độ tuổi và bệnh lý đi kèm.",
    };
  }

  if (se >= 80) {
    return {
      nightsAnalyzed: summary.nights,
      sufficientForEducationalReview: true,
      averageTstMinutes: summary.averageTst,
      averageTibMinutes: summary.averageTib,
      overallSePercent: se,
      titrationCategory: "maintain_zone",
      theoreticalSpielmanDeltaMinutes: 0,
      clinicianReviewedProtocolRequired: true,
      autoPrescriptionDisabled: true,
      educationalSummary: `Hiệu suất ngủ trung bình đạt ${se.toFixed(1)}% (vùng 80%–84.9%). Trong mô hình giáo dục CBT-I, vùng này thường ưu tiên giữ ổn định giờ thức dậy cố định và theo dõi tiếp 7 ngày.`,
      safetyGuardrail:
        "Không tự động thay đổi lịch ngủ khi chưa có tư vấn chuyên môn; luôn ưu tiên an toàn tỉnh táo khi học tập và di chuyển.",
    };
  }

  return {
    nightsAnalyzed: summary.nights,
    sufficientForEducationalReview: true,
    averageTstMinutes: summary.averageTst,
    averageTibMinutes: summary.averageTib,
    overallSePercent: se,
    titrationCategory: "review_compression_zone",
    theoreticalSpielmanDeltaMinutes: -15,
    clinicianReviewedProtocolRequired: true,
    autoPrescriptionDisabled: true,
    educationalSummary: `Hiệu suất ngủ trung bình đạt ${se.toFixed(1)}% (< 80%), cho thấy thời gian nằm trằn trọc trên giường còn lớn hơn đáng kể so với thời gian ngủ thực tế. Trong phác đồ lâm sàng có giám sát, chuyên gia có thể cân nhắc nén thời gian nằm giường (Sleep Compression) nhẹ nhàng thay vì cắt giảm đột ngột.`,
    safetyGuardrail:
      "Cảnh báo an toàn: BiWave chủ động khóa tính năng tự động kê đơn hạn chế giấc ngủ (autoPrescriptionDisabled = true). Hãy mang Sleep Profile trao đổi với bác sĩ chuyên khoa, đặc biệt nếu bạn dưới 18 tuổi hoặc có cờ cảnh báo STOP-Bang / ESS cao.",
  };
}
