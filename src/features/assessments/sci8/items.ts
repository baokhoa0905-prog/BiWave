/**
 * Sleep Condition Indicator (SCI-8) Vietnamese working translation for
 * non-commercial educational/research-prototype use.
 *
 * Original instrument: Espie et al. (2014), BMJ Open 4:e004183.
 * Instrument copyright: Sleepio Limited; licensed for non-commercial use
 * with attribution under CC BY-NC 4.0 (verify the licence before redistribution).
 *
 * This is a BiWave working translation, not an officially validated Vietnamese
 * version. It must not inherit the original-language cut-off or diagnostic
 * interpretation until linguistic and psychometric validation supports that use.
 * Items 1-7 use the previous month/typical night in the previous month;
 * item 8 records duration of the sleep concern.
 */

export const SCI8_ID = "sci-8-vietnamese-working-translation";
export const SCI8_VERSION = "0.2.0-working-translation";
export const SCI8_RECALL_PERIOD_DAYS = 30;

export interface Sci8Option {
  /** Original SCI scoring direction: 4 = more favourable, 0 = less favourable. */
  value: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export interface Sci8Item {
  id: string;
  section: string;
  prompt: string;
  description: string;
  options: readonly Sci8Option[];
}

const durationOptions = [
  { value: 4, label: "0–15 phút" },
  { value: 3, label: "16–30 phút" },
  { value: 2, label: "31–45 phút" },
  { value: 1, label: "46–60 phút" },
  { value: 0, label: "Từ 61 phút trở lên" },
] as const satisfies readonly Sci8Option[];

const impactOptions = [
  { value: 4, label: "Không ảnh hưởng" },
  { value: 3, label: "Ảnh hưởng nhẹ" },
  { value: 2, label: "Ảnh hưởng ở mức vừa phải" },
  { value: 1, label: "Ảnh hưởng nhiều" },
  { value: 0, label: "Ảnh hưởng rất nhiều" },
] as const satisfies readonly Sci8Option[];

export const SCI8_ITEMS: readonly Sci8Item[] = [
  {
    id: "sci8_01_sleep_onset",
    section: "Một đêm điển hình trong tháng vừa qua",
    prompt: "Thông thường, bạn mất bao lâu để đi vào giấc ngủ?",
    description:
      "Ước tính khoảng thời gian từ khi bạn bắt đầu cố gắng ngủ đến khi bạn nghĩ mình đã ngủ. Không tính thời gian đọc sách, dùng thiết bị hoặc chuẩn bị trước khi cố gắng ngủ.",
    options: durationOptions,
  },
  {
    id: "sci8_02_awake_after_onset",
    section: "Một đêm điển hình trong tháng vừa qua",
    prompt:
      "Nếu thức giấc trong đêm, tổng thời gian bạn tỉnh táo trong tất cả những lần thức giấc đó là bao lâu?",
    description:
      "Cộng thời gian của các lần thức giấc sau khi đã ngủ. Không tính khoảng tỉnh táo cuối cùng vào buổi sáng sau khi bạn quyết định thức dậy.",
    options: durationOptions,
  },
  {
    id: "sci8_03_problem_nights_per_week",
    section: "Một đêm điển hình trong tháng vừa qua",
    prompt:
      "Trong một tuần điển hình của tháng vừa qua, bạn gặp vấn đề về giấc ngủ vào bao nhiêu đêm?",
    description:
      "Chọn số đêm trung bình trong một tuần mà bạn cảm thấy việc ngủ gặp khó khăn; không cần cộng tổng số đêm của cả tháng.",
    options: [
      { value: 4, label: "0–1 đêm" },
      { value: 3, label: "2 đêm" },
      { value: 2, label: "3 đêm" },
      { value: 1, label: "4 đêm" },
      { value: 0, label: "5–7 đêm" },
    ],
  },
  {
    id: "sci8_04_sleep_quality",
    section: "Một đêm điển hình trong tháng vừa qua",
    prompt: "Bạn đánh giá chất lượng giấc ngủ của mình như thế nào?",
    description:
      "Đánh giá trải nghiệm giấc ngủ nói chung trong tháng vừa qua, không chỉ dựa vào số giờ ngủ.",
    options: [
      { value: 4, label: "Rất tốt" },
      { value: 3, label: "Tốt" },
      { value: 2, label: "Trung bình" },
      { value: 1, label: "Kém" },
      { value: 0, label: "Rất kém" },
    ],
  },
  {
    id: "sci8_05_mood_energy_relationships",
    section: "Ảnh hưởng trong tháng vừa qua",
    prompt:
      "Việc ngủ không tốt ảnh hưởng đến tâm trạng, mức năng lượng hoặc các mối quan hệ của bạn ở mức độ nào?",
    description:
      "Hãy cân nhắc ảnh hưởng mà bạn tự nhận thấy đối với cảm xúc, sinh lực hoặc tương tác với người khác.",
    options: impactOptions,
  },
  {
    id: "sci8_06_concentration_performance_alertness",
    section: "Ảnh hưởng trong tháng vừa qua",
    prompt:
      "Việc ngủ không tốt ảnh hưởng đến khả năng tập trung, hiệu quả học tập/công việc hoặc khả năng duy trì tỉnh táo của bạn ở mức độ nào?",
    description:
      "Ví dụ: khó tập trung khi học hoặc làm việc, giảm hiệu quả thực hiện nhiệm vụ, hoặc khó giữ tỉnh táo khi cần.",
    options: impactOptions,
  },
  {
    id: "sci8_07_general_distress",
    section: "Ảnh hưởng trong tháng vừa qua",
    prompt:
      "Nhìn chung, vấn đề giấc ngủ khiến bạn phiền lòng hoặc bận tâm ở mức độ nào?",
    description:
      "Chọn mức độ bận tâm hoặc khó chịu do vấn đề giấc ngủ gây ra; đây không phải câu hỏi chẩn đoán.",
    options: impactOptions,
  },
  {
    id: "sci8_08_duration_of_problem",
    section: "Thời gian kéo dài của vấn đề giấc ngủ",
    prompt: "Bạn đã gặp vấn đề về giấc ngủ trong khoảng thời gian bao lâu?",
    description:
      "Chọn khoảng thời gian từ khi vấn đề giấc ngủ bắt đầu đến hiện tại. Mục này hỏi về thời gian kéo dài, không chỉ riêng tháng vừa qua.",
    options: [
      { value: 4, label: "Không có vấn đề / dưới 1 tháng" },
      { value: 3, label: "1–2 tháng" },
      { value: 2, label: "3–6 tháng" },
      { value: 1, label: "7–12 tháng" },
      { value: 0, label: "Trên 1 năm" },
    ],
  },
] as const;

export type Sci8Responses = Record<string, number | undefined>;

export const SCI8_ATTRIBUTION =
  "Adapted into Vietnamese by BiWave as a working translation from Espie et al. (2014), The Sleep Condition Indicator: a clinical screening tool to evaluate insomnia disorder, BMJ Open 4:e004183, https://doi.org/10.1136/bmjopen-2013-004183. The original SCI is copyrighted by Sleepio Limited and licensed for non-commercial use with attribution under CC BY-NC 4.0. This translation has not been validated in Vietnamese. No endorsement by the original authors or rights holder is implied.";

export const SCI8_LICENSE_URL = "https://creativecommons.org/licenses/by-nc/4.0/";
