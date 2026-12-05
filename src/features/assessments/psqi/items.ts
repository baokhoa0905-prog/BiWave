export const PSQI_ID = "psqi-vi-academic";
export const PSQI_VERSION = "2.0.0-buysse1989";
export const PSQI_RECALL_DAYS = 30;
export const PSQI_CITATION =
  "Buysse DJ, Reynolds CF 3rd, Monk TH, Berman SR, Kupfer DJ. The Pittsburgh Sleep Quality Index: a new instrument for psychiatric practice and research. Psychiatry Res. 1989;28(2):193-213. doi:10.1016/0165-1781(89)90047-4.";
export const PSQI_SOURCE_URL = "https://doi.org/10.1016/0165-1781(89)90047-4";

export type PsqiFrequencyValue = 0 | 1 | 2 | 3;

export interface PsqiOption {
  value: PsqiFrequencyValue;
  label: string;
  detail: string;
}

export const PSQI_FREQUENCY_OPTIONS: PsqiOption[] = [
  { value: 0, label: "Không lần nào", detail: "0 lần trong tháng qua" },
  { value: 1, label: "< 1 lần / tuần", detail: "Ít hơn 1 lần mỗi tuần" },
  { value: 2, label: "1 – 2 lần / tuần", detail: "Một đến hai lần mỗi tuần" },
  { value: 3, label: "≥ 3 lần / tuần", detail: "Ba lần trở lên mỗi tuần" },
];

export const PSQI_QUALITY_OPTIONS: PsqiOption[] = [
  { value: 0, label: "Rất tốt", detail: "0 điểm" },
  { value: 1, label: "Khá tốt", detail: "1 điểm" },
  { value: 2, label: "Khá kém", detail: "2 điểm" },
  { value: 3, label: "Rất kém", detail: "3 điểm" },
];

export const PSQI_ENTHUSIASM_OPTIONS: PsqiOption[] = [
  { value: 0, label: "Không phải vấn đề", detail: "0 điểm" },
  { value: 1, label: "Vấn đề rất nhỏ", detail: "1 điểm" },
  { value: 2, label: "Vấn đề mức độ vừa", detail: "2 điểm" },
  { value: 3, label: "Vấn đề rất lớn", detail: "3 điểm" },
];

export interface PsqiDisturbanceItem {
  id: "q5a" | "q5b" | "q5c" | "q5d" | "q5e" | "q5f" | "q5g" | "q5h" | "q5i" | "q5j";
  code: string;
  prompt: string;
  description: string;
  optional?: boolean;
}

export const PSQI_DISTURBANCE_ITEMS: PsqiDisturbanceItem[] = [
  {
    id: "q5a",
    code: "5a",
    prompt: "Không thể đi vào giấc ngủ trong vòng 30 phút",
    description:
      "Tính từ lúc bạn nằm xuống tắt đèn và thực sự cố gắng ngủ, mất hơn 30 phút mới thiếp đi được (được dùng để tính Thành phần C2 – Thời gian vào giấc).",
  },
  {
    id: "q5b",
    code: "5b",
    prompt: "Thức giấc giữa đêm hoặc thức dậy quá sớm vào buổi sáng",
    description:
      "Bị tỉnh giấc nửa chừng trong đêm hoặc dậy sớm hơn giờ dự định và khó ngủ lại.",
  },
  {
    id: "q5c",
    code: "5c",
    prompt: "Phải thức dậy để đi vệ sinh",
    description:
      "Tỉnh giấc vào ban đêm do nhu cầu tiểu tiện (nocturia) làm gián đoạn mạch ngủ.",
  },
  {
    id: "q5d",
    code: "5d",
    prompt: "Không thể thở một cách thoải mái",
    description:
      "Cảm giác nghẹt mũi, khó thở, tức ngực hoặc hụt hơi khi đang nằm ngủ.",
  },
  {
    id: "q5e",
    code: "5e",
    prompt: "Ho hoặc ngáy to",
    description:
      "Ho về đêm hoặc ngáy thành tiếng lớn (do bản thân nhận thấy hoặc người ngủ cùng phản ánh).",
  },
  {
    id: "q5f",
    code: "5f",
    prompt: "Cảm thấy quá lạnh",
    description:
      "Nhiệt độ phòng hoặc cơ thể lạnh khiến bạn khó ngủ sâu hoặc tỉnh giấc.",
  },
  {
    id: "q5g",
    code: "5g",
    prompt: "Cảm thấy quá nóng",
    description:
      "Cảm thấy oi bức, đổ mồ hôi đêm hoặc nóng bức làm gián đoạn giấc ngủ.",
  },
  {
    id: "q5h",
    code: "5h",
    prompt: "Gặp ác mộng",
    description:
      "Mơ thấy những giấc mơ gây sợ hãi, căng thẳng hoặc làm bạn giật mình tỉnh giấc.",
  },
  {
    id: "q5i",
    code: "5i",
    prompt: "Bị đau nhức cơ thể",
    description:
      "Đau đầu, đau cổ vai gáy, đau lưng, đau khớp hoặc bất kỳ cơn đau thực thể nào cản trở giấc ngủ.",
  },
  {
    id: "q5j",
    code: "5j",
    prompt: "Lý do khác làm bạn khó ngủ (tùy chọn)",
    description:
      "Ví dụ: tiếng ồn bên ngoài, lo âu thi cử/công việc, chăm sóc người thân, ánh sáng phòng ngủ… Nếu không có, chọn 'Không lần nào' (0 điểm).",
    optional: true,
  },
];

export interface PsqiResponses {
  q1_bedTime?: string; // HH:mm
  q2_latencyMinutes?: number; // minutes
  q3_wakeTime?: string; // HH:mm
  q4_sleepHours?: number; // hours
  q5a?: PsqiFrequencyValue;
  q5b?: PsqiFrequencyValue;
  q5c?: PsqiFrequencyValue;
  q5d?: PsqiFrequencyValue;
  q5e?: PsqiFrequencyValue;
  q5f?: PsqiFrequencyValue;
  q5g?: PsqiFrequencyValue;
  q5h?: PsqiFrequencyValue;
  q5i?: PsqiFrequencyValue;
  q5j?: PsqiFrequencyValue;
  q5j_reason?: string;
  q6_quality?: PsqiFrequencyValue;
  q7_medication?: PsqiFrequencyValue;
  q8_stayAwake?: PsqiFrequencyValue;
  q9_enthusiasm?: PsqiFrequencyValue;
}
