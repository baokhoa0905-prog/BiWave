/**
 * BiWave Monthly Sleep Experience Profile (BMSEP-12)
 * Original, project-developed exploratory item set.
 * NOT a validated or licensed clinical instrument.
 * Recall window: previous 28 days (four weeks).
 */

export const BMSEP_ID = "biwave-monthly-sleep-experience-profile";
export const BMSEP_VERSION = "0.1.0-pilot";
export const BMSEP_RECALL_DAYS = 28;

export type BmsepDomainId =
  | "sleep_initiation_continuity"
  | "perceived_restoration"
  | "daytime_function";

export interface BmsepItem {
  id: string;
  domain: BmsepDomainId;
  prompt: string;
  description: string;
}

export const BMSEP_DOMAINS: Record<
  BmsepDomainId,
  { label: string; description: string }
> = {
  sleep_initiation_continuity: {
    label: "Bắt đầu và duy trì giấc ngủ",
    description:
      "Ghi nhận khó khăn khi bắt đầu ngủ, các lần thức giấc và việc ngủ lại.",
  },
  perceived_restoration: {
    label: "Cảm nhận chất lượng và sự hồi phục",
    description:
      "Ghi nhận cảm giác giấc ngủ có yên, đủ và giúp bạn tỉnh táo khi thức dậy hay không.",
  },
  daytime_function: {
    label: "Ảnh hưởng đến hoạt động ban ngày",
    description:
      "Ghi nhận buồn ngủ, mệt mỏi và ảnh hưởng mà bạn tự cảm nhận trong sinh hoạt.",
  },
};

/**
 * Wording below is authored for BiWave; it is not a translation or adaptation
 * of PSQI, MOS Sleep-R, SCI, Jenkins Sleep Scale, or another proprietary tool.
 */
export const BMSEP_ITEMS: readonly BmsepItem[] = [
  {
    id: "bmsep_01_sleep_onset",
    domain: "sleep_initiation_continuity",
    prompt: "Bạn mất nhiều thời gian hơn mong muốn để bắt đầu ngủ.",
    description:
      "Chỉ tính khoảng thời gian bạn đã cố gắng ngủ nhưng vẫn còn tỉnh; không tính thời gian đọc sách hay làm việc trước đó.",
  },
  {
    id: "bmsep_02_night_awakening",
    domain: "sleep_initiation_continuity",
    prompt: "Bạn bị thức giấc một hoặc nhiều lần trong khoảng thời gian ngủ.",
    description:
      "Tập trung vào những lần bạn tỉnh giấc sau khi đã bắt đầu ngủ, không tính lần thức dậy cuối cùng vào buổi sáng.",
  },
  {
    id: "bmsep_03_return_to_sleep",
    domain: "sleep_initiation_continuity",
    prompt: "Sau khi thức giấc giữa đêm, bạn gặp khó khăn khi ngủ trở lại.",
    description:
      "Chỉ ghi nhận khi việc tỉnh giấc khiến bạn khó quay lại giấc ngủ; không cần tự ước lượng chính xác số phút.",
  },
  {
    id: "bmsep_04_early_awakening",
    domain: "sleep_initiation_continuity",
    prompt: "Bạn thức dậy sớm hơn thời điểm dự định và không ngủ lại được.",
    description:
      "Nói đến lần thức dậy cuối cùng sớm hơn kế hoạch, không phải chủ động dậy sớm theo lịch.",
  },
  {
    id: "bmsep_05_restless_sleep",
    domain: "perceived_restoration",
    prompt: "Bạn cảm thấy giấc ngủ chập chờn hoặc không yên.",
    description:
      "Đây là cảm nhận chủ quan về độ yên ổn của giấc ngủ, không phải kết quả đo các giai đoạn ngủ bằng thiết bị.",
  },
  {
    id: "bmsep_06_unrefreshed_waking",
    domain: "perceived_restoration",
    prompt: "Khi thức dậy, bạn vẫn cảm thấy chưa được nghỉ ngơi đầy đủ.",
    description:
      "Đánh giá cảm giác sau khi thức dậy, không chỉ dựa vào số giờ đã nằm trên giường.",
  },
  {
    id: "bmsep_07_sleep_not_enough",
    domain: "perceived_restoration",
    prompt: "Bạn cảm thấy thời lượng ngủ của mình chưa đáp ứng nhu cầu nghỉ ngơi.",
    description:
      "Đây là cảm nhận của bạn về mức độ đủ giấc; nhu cầu ngủ có thể khác nhau theo độ tuổi và từng cá nhân.",
  },
  {
    id: "bmsep_08_unsatisfactory_sleep",
    domain: "perceived_restoration",
    prompt: "Nhìn chung, bạn không hài lòng với trải nghiệm giấc ngủ của mình.",
    description:
      "Hãy cân nhắc cả cảm giác trước khi ngủ, trong lúc ngủ và sau khi thức dậy.",
  },
  {
    id: "bmsep_09_daytime_sleepiness",
    domain: "daytime_function",
    prompt: "Bạn cảm thấy buồn ngủ vào ban ngày khi cần tỉnh táo.",
    description:
      "Ví dụ: trong giờ học, làm việc, đọc sách hoặc khi tham gia hoạt động thường ngày.",
  },
  {
    id: "bmsep_10_daytime_fatigue",
    domain: "daytime_function",
    prompt: "Bạn cảm thấy mệt mỏi hoặc thiếu năng lượng trong các hoạt động ban ngày.",
    description:
      "Chỉ ghi nhận mức độ bạn tự nhận thấy; bảng hỏi không xác định nguyên nhân của mệt mỏi.",
  },
  {
    id: "bmsep_11_concentration",
    domain: "daytime_function",
    prompt: "Bạn gặp khó khăn khi duy trì sự tập trung và cho rằng điều này có liên quan đến giấc ngủ.",
    description:
      "Ví dụ: khó theo dõi bài học, đọc nội dung hoặc hoàn thành một việc cần chú ý.",
  },
  {
    id: "bmsep_12_daily_interference",
    domain: "daytime_function",
    prompt: "Những khó khăn về giấc ngủ ảnh hưởng đến việc học, công việc hoặc sinh hoạt của bạn.",
    description:
      "Chọn theo ảnh hưởng bạn tự cảm nhận; đây không phải đánh giá khách quan về năng lực học tập hay làm việc.",
  },
] as const;

export const BMSEP_RESPONSE_OPTIONS = [
  { value: 0, label: "0 ngày", detail: "Không xảy ra" },
  { value: 1, label: "1–3 ngày", detail: "Rất ít" },
  { value: 2, label: "4–7 ngày", detail: "Thỉnh thoảng" },
  { value: 3, label: "8–14 ngày", detail: "Khá thường xuyên" },
  { value: 4, label: "15–28 ngày", detail: "Thường xuyên" },
] as const;

export type BmsepResponses = Record<string, number | undefined>;
