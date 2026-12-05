export type ProtocolGroup = "circadian" | "drive_pharma" | "cbti_cognitive" | "autonomic_env";

export type ContraindicationFlag =
  | "heart_condition"
  | "severe_anxiety"
  | "after_15pm"
  | "bipolar_history";

export interface SymptomVector {
  SOL: number; // 0..10 (difficulty falling asleep)
  WASO: number; // 0..10 (night awakenings)
  Anxiety: number; // 0..10 (pre-sleep cognitive/somatic arousal)
  Daytime_Fatigue: number; // 0..10 (daytime sleepiness / exam fatigue)
}

export interface SleepProtocolItem {
  id: string;
  code: number;
  group: ProtocolGroup;
  groupLabel: string;
  title: string;
  shortAction: string;
  weights: SymptomVector; // 0..1 clinical impact vector
  contraindications: ContraindicationFlag[];
  pairsWith: string[];
  conflictsWith: string[];
}

export interface RankedProtocol {
  protocol: SleepProtocolItem;
  matchPct: number;
  blockedReason: string | null;
}

export const TWENTY_SLEEP_PROTOCOLS: SleepProtocolItem[] = [
  // Nhóm 1: Điều hòa Nhịp sinh học & Ánh sáng
  {
    id: "wake_anchor",
    code: 1,
    group: "circadian",
    groupLabel: "Nhịp sinh học & Ánh sáng",
    title: "Neo giữ Giờ Thức dậy Cố định (Wake-time Anchoring)",
    shortAction: "Thức dậy cùng một khung giờ mỗi ngày (kể cả cuối tuần, lệch < 45 phút) để đồng bộ nhân trên giao thị (SCN).",
    weights: { SOL: 0.85, WASO: 0.65, Anxiety: 0.25, Daytime_Fatigue: 0.7 },
    contraindications: [],
    pairsWith: ["morning_sun", "mid_sleep_rule"],
    conflictsWith: [],
  },
  {
    id: "morning_sun",
    code: 2,
    group: "circadian",
    groupLabel: "Nhịp sinh học & Ánh sáng",
    title: "Tắm nắng sớm 10–30 phút (Morning Phototherapy)",
    shortAction: "Tiếp xúc ánh sáng tự nhiên trong 30 phút sau khi thức để kích hoạt đỉnh Cortisol sáng và hẹn giờ tiết Melatonin sau 14–16 tiếng.",
    weights: { SOL: 0.8, WASO: 0.4, Anxiety: 0.35, Daytime_Fatigue: 0.8 },
    contraindications: [],
    pairsWith: ["wake_anchor", "blue_curfew"],
    conflictsWith: [],
  },
  {
    id: "blue_curfew",
    code: 3,
    group: "circadian",
    groupLabel: "Nhịp sinh học & Ánh sáng",
    title: "Ngưỡng Cắt Ánh sáng Xanh (Blue-Light Curfew)",
    shortAction: "Hạ cường độ ánh sáng xanh (<480 nm) và đèn phòng xuống <30 lux trong 90 phút trước giờ ngủ.",
    weights: { SOL: 0.85, WASO: 0.3, Anxiety: 0.3, Daytime_Fatigue: 0.35 },
    contraindications: [],
    pairsWith: ["morning_sun", "warm_bath"],
    conflictsWith: [],
  },
  {
    id: "mid_sleep_rule",
    code: 4,
    group: "circadian",
    groupLabel: "Nhịp sinh học & Ánh sáng",
    title: "Quy tắc Điểm Giữa Giấc Ngủ (Chống Social Jetlag)",
    shortAction: "Giữ chênh lệch điểm giữa giấc ngủ ngày học và cuối tuần dưới 60 phút để tránh rối loạn pha sinh học.",
    weights: { SOL: 0.65, WASO: 0.45, Anxiety: 0.2, Daytime_Fatigue: 0.85 },
    contraindications: [],
    pairsWith: ["wake_anchor", "power_nap"],
    conflictsWith: [],
  },
  {
    id: "warm_bath",
    code: 5,
    group: "circadian",
    groupLabel: "Nhịp sinh học & Ánh sáng",
    title: "Tối ưu hóa Thân nhiệt (Tắm ấm 60–90 phút trước ngủ)",
    shortAction: "Tắm nước ấm 40–42°C trước ngủ 60–90 phút giúp giãn mạch ngoại vi và hạ thân nhiệt lõi nhanh hơn.",
    weights: { SOL: 0.78, WASO: 0.45, Anxiety: 0.55, Daytime_Fatigue: 0.25 },
    contraindications: [],
    pairsWith: ["blue_curfew", "pmr_relax"],
    conflictsWith: [],
  },

  // Nhóm 2: Áp lực Giấc ngủ & Dược lý Hành vi
  {
    id: "caffeine_nap",
    code: 6,
    group: "drive_pharma",
    groupLabel: "Áp lực ngủ & Dược lý",
    title: "Chiến thuật Caffeine Nap (15–20 phút)",
    shortAction: "Uống lượng caffeine tính theo cân nặng ngay trước khi chợp mắt 20 phút để triệt tiêu uể oải đầu giờ chiều.",
    weights: { SOL: 0.05, WASO: 0.0, Anxiety: 0.0, Daytime_Fatigue: 0.95 },
    contraindications: ["heart_condition", "severe_anxiety", "after_15pm"],
    pairsWith: ["caffeine_curfew"],
    conflictsWith: ["resonance_breath"],
  },
  {
    id: "caffeine_curfew",
    code: 7,
    group: "drive_pharma",
    groupLabel: "Áp lực ngủ & Dược lý",
    title: "Giờ Giới nghiêm Caffeine theo Thời gian Bán rã",
    shortAction: "Ngừng caffeine trước giờ ngủ tối thiểu 1–1.5 chu kỳ bán rã (thường 8–10 giờ) để nồng độ máu xuống dưới 50 mg.",
    weights: { SOL: 0.85, WASO: 0.75, Anxiety: 0.6, Daytime_Fatigue: 0.3 },
    contraindications: [],
    pairsWith: ["caffeine_nap", "late_sugar_cutoff"],
    conflictsWith: [],
  },
  {
    id: "power_nap",
    code: 8,
    group: "drive_pharma",
    groupLabel: "Áp lực ngủ & Dược lý",
    title: "Giới hạn Giấc ngủ Trưa (20 phút hoặc 90 phút)",
    shortAction: "Chỉ chợp mắt 15–20 phút trước 14:00 (hoặc trọn 1 chu kỳ 90 phút) để tránh quán tính giấc ngủ N3 và bảo toàn áp lực ngủ đêm.",
    weights: { SOL: 0.55, WASO: 0.3, Anxiety: 0.2, Daytime_Fatigue: 0.85 },
    contraindications: [],
    pairsWith: ["mid_sleep_rule"],
    conflictsWith: [],
  },
  {
    id: "srt_education",
    code: 9,
    group: "drive_pharma",
    groupLabel: "Áp lực ngủ & Dược lý",
    title: "Nén Cửa sổ Giấc ngủ (SRT — Tham khảo cùng chuyên gia)",
    shortAction: "Điều chỉnh thời gian nằm trên giường sát thời lượng ngủ thực tế (không < 5.5h) để tăng Hiệu quả giấc ngủ SE > 85%.",
    weights: { SOL: 0.85, WASO: 0.92, Anxiety: 0.2, Daytime_Fatigue: 0.3 },
    contraindications: ["bipolar_history"],
    pairsWith: ["stimulus_20m", "wake_anchor"],
    conflictsWith: [],
  },
  {
    id: "late_sugar_cutoff",
    code: 10,
    group: "drive_pharma",
    groupLabel: "Áp lực ngủ & Dược lý",
    title: "Ngưỡng Ngừng Bữa ăn Nhiều Đường / Tinh bột Muộn",
    shortAction: "Tránh bữa ăn nặng hoặc nhiều đường trong 3 giờ trước ngủ để ngăn dao động đường huyết gây thức giấc vi mô.",
    weights: { SOL: 0.45, WASO: 0.7, Anxiety: 0.25, Daytime_Fatigue: 0.35 },
    contraindications: [],
    pairsWith: ["caffeine_curfew"],
    conflictsWith: [],
  },

  // Nhóm 3: Giải tỏa Nhận thức & Lo âu (CBT-I)
  {
    id: "stimulus_20m",
    code: 11,
    group: "cbti_cognitive",
    groupLabel: "Nhận thức & CBT-I",
    title: "Quy tắc 20 Phút (Stimulus Control)",
    shortAction: "Nếu trằn trọc quá ~15–20 phút, rời giường sang ghế ánh sáng ấm làm việc nhẹ đến khi buồn ngủ quay lại.",
    weights: { SOL: 0.92, WASO: 0.88, Anxiety: 0.55, Daytime_Fatigue: 0.25 },
    contraindications: [],
    pairsWith: ["hide_clock", "srt_education"],
    conflictsWith: [],
  },
  {
    id: "constructive_worry",
    code: 12,
    group: "cbti_cognitive",
    groupLabel: "Nhận thức & CBT-I",
    title: "Thời gian Lo âu Có Cấu trúc (Constructive Worry)",
    shortAction: "Dành 15 phút buổi chiều tối viết mọi nỗi lo + 1 bước xử lý nhỏ ra giấy rồi gấp sổ lại trước khi lên giường.",
    weights: { SOL: 0.75, WASO: 0.45, Anxiety: 0.95, Daytime_Fatigue: 0.25 },
    contraindications: [],
    pairsWith: ["brain_dump", "cognitive_shuffling"],
    conflictsWith: [],
  },
  {
    id: "cognitive_shuffling",
    code: 13,
    group: "cbti_cognitive",
    groupLabel: "Nhận thức & CBT-I",
    title: "Xáo trộn Nhận thức (Cognitive Shuffling)",
    shortAction: "Hình dung các hình ảnh ngẫu nhiên không liên quan theo chữ cái (Cái cốc → Con mèo → Đám mây) để ngắt mạch suy nghĩ logic.",
    weights: { SOL: 0.85, WASO: 0.55, Anxiety: 0.82, Daytime_Fatigue: 0.15 },
    contraindications: [],
    pairsWith: ["constructive_worry", "paradoxical_intent"],
    conflictsWith: [],
  },
  {
    id: "paradoxical_intent",
    code: 14,
    group: "cbti_cognitive",
    groupLabel: "Nhận thức & CBT-I",
    title: "Nghịch lý Ý định (Paradoxical Intention)",
    shortAction: "Giữ mắt mở nhẹ nhàng trong bóng tối và tự nhủ chỉ cần nằm nghỉ không ép ngủ — triệt tiêu lo âu hiệu suất.",
    weights: { SOL: 0.82, WASO: 0.35, Anxiety: 0.8, Daytime_Fatigue: 0.1 },
    contraindications: [],
    pairsWith: ["cognitive_shuffling"],
    conflictsWith: [],
  },
  {
    id: "brain_dump",
    code: 15,
    group: "cbti_cognitive",
    groupLabel: "Nhận thức & CBT-I",
    title: "Trút bỏ Tâm trí (Brain Dump 2 giờ trước ngủ)",
    shortAction: "Ghi danh sách 3 việc ưu tiên cho ngày mai để giải phóng trí nhớ làm việc trước khi tắt đèn.",
    weights: { SOL: 0.7, WASO: 0.35, Anxiety: 0.85, Daytime_Fatigue: 0.3 },
    contraindications: [],
    pairsWith: ["constructive_worry"],
    conflictsWith: [],
  },

  // Nhóm 4: Điều hòa Hệ thần kinh Tự chủ & Môi trường
  {
    id: "resonance_breath",
    code: 16,
    group: "autonomic_env",
    groupLabel: "Thần kinh Tự chủ & Môi trường",
    title: "Nhịp thở Cộng hưởng (~5.5 nhịp/phút)",
    shortAction: "Hít vào và thở ra đều quanh 5.5 giây để tối ưu hóa biến thiên nhịp tim (HRV) và kích hoạt dây thần kinh phế vị.",
    weights: { SOL: 0.75, WASO: 0.55, Anxiety: 0.94, Daytime_Fatigue: 0.3 },
    contraindications: [],
    pairsWith: ["physio_sigh", "pmr_relax"],
    conflictsWith: [],
  },
  {
    id: "physio_sigh",
    code: 17,
    group: "autonomic_env",
    groupLabel: "Thần kinh Tự chủ & Môi trường",
    title: "Thở Dài Sinh Lý (Physiological Sigh)",
    shortAction: "Hít 2 hơi liên tiếp bằng mũi (1 hơi sâu + 1 hơi nhấp thêm mở phế nang) rồi thở ra thật dài bằng miệng để hạ nhịp tim tức thì.",
    weights: { SOL: 0.65, WASO: 0.5, Anxiety: 0.92, Daytime_Fatigue: 0.2 },
    contraindications: [],
    pairsWith: ["resonance_breath"],
    conflictsWith: [],
  },
  {
    id: "pmr_relax",
    code: 18,
    group: "autonomic_env",
    groupLabel: "Thần kinh Tự chủ & Môi trường",
    title: "Thư giãn Cơ bắp Tiến triển (PMR)",
    shortAction: "Căng nhẹ từng nhóm cơ 5 giây rồi thả lỏng hoàn toàn 10–15 giây từ bàn chân lên trán.",
    weights: { SOL: 0.72, WASO: 0.5, Anxiety: 0.86, Daytime_Fatigue: 0.25 },
    contraindications: [],
    pairsWith: ["warm_bath", "resonance_breath"],
    conflictsWith: [],
  },
  {
    id: "acoustic_mask",
    code: 19,
    group: "autonomic_env",
    groupLabel: "Thần kinh Tự chủ & Môi trường",
    title: "Che phủ Âm thanh Nền (Pink Noise 40–50 dB)",
    shortAction: "Dùng lớp ồn hồng hoặc mưa êm ở mức nhỏ để làm phẳng tiếng động đột ngột trong phòng ngủ.",
    weights: { SOL: 0.6, WASO: 0.85, Anxiety: 0.45, Daytime_Fatigue: 0.2 },
    contraindications: [],
    pairsWith: ["hide_clock"],
    conflictsWith: [],
  },
  {
    id: "hide_clock",
    code: 20,
    group: "autonomic_env",
    groupLabel: "Thần kinh Tự chủ & Môi trường",
    title: "Giấu Đồng Hồ Ban Đêm (Bỏ Clock Watching)",
    shortAction: "Xoay mặt đồng hồ và úp điện thoại ra xa tầm mắt để tránh kích hoạt phản xạ đếm ngược khi tỉnh giữa đêm.",
    weights: { SOL: 0.75, WASO: 0.82, Anxiety: 0.8, Daytime_Fatigue: 0.2 },
    contraindications: [],
    pairsWith: ["stimulus_20m", "acoustic_mask"],
    conflictsWith: [],
  },
];

const CONTRA_LABELS: Record<ContraindicationFlag, string> = {
  heart_condition: "Có lưu ý tim mạch (tránh nạp caffeine kích thích)",
  severe_anxiety: "Đang lo âu cao (caffeine có thể làm tăng hồi hộp)",
  after_15pm: "Đã sau 15:00 chiều (dễ phá giấc ngủ đêm)",
  bipolar_history: "Tiền sử rối loạn lưỡng cực (không tự hạn chế giấc ngủ)",
};

/**
 * Multi-Criteria Decision Matrix (MCDM) Dot-Product Protocol Ranker.
 */
export function rankProtocolsMcdm(
  userSymptoms: SymptomVector,
  activeContraindications: ContraindicationFlag[]
): RankedProtocol[] {
  const userNorm =
    userSymptoms.SOL + userSymptoms.WASO + userSymptoms.Anxiety + userSymptoms.Daytime_Fatigue;

  const ranked: RankedProtocol[] = TWENTY_SLEEP_PROTOCOLS.map((protocol) => {
    const blockedFlag = protocol.contraindications.find((c) => activeContraindications.includes(c));
    if (blockedFlag) {
      return {
        protocol,
        matchPct: 0,
        blockedReason: CONTRA_LABELS[blockedFlag],
      };
    }
    if (userNorm <= 0) {
      return { protocol, matchPct: 50, blockedReason: null };
    }

    const dot =
      userSymptoms.SOL * protocol.weights.SOL +
      userSymptoms.WASO * protocol.weights.WASO +
      userSymptoms.Anxiety * protocol.weights.Anxiety +
      userSymptoms.Daytime_Fatigue * protocol.weights.Daytime_Fatigue;

    const matchPct = Math.min(99, Math.round((dot / userNorm) * 100));
    return { protocol, matchPct, blockedReason: null };
  });

  return ranked.sort((a, b) => {
    if (a.blockedReason && !b.blockedReason) return 1;
    if (!a.blockedReason && b.blockedReason) return -1;
    return b.matchPct - a.matchPct;
  });
}

/** Calculates individualized Resonance Breathing rate (4.5–6.5 breaths/min) from height & sex. */
export function calculateResonanceBreathing(heightCm: number, gender: "male" | "female" | "other"): {
  breathsPerMin: number;
  inhaleSec: number;
  exhaleSec: number;
} {
  // Taller lung volume correlates with slightly slower resonance frequency (Lehrer & Gevirtz)
  let bpm = 6.0 - (heightCm - 165) * 0.025;
  if (gender === "female") bpm += 0.25;
  bpm = Number(Math.max(4.5, Math.min(6.5, bpm)).toFixed(1));
  const cycleSec = 60 / bpm;
  const inhaleSec = Number((cycleSec * 0.45).toFixed(1));
  const exhaleSec = Number((cycleSec * 0.55).toFixed(1));
  return { breathsPerMin: bpm, inhaleSec, exhaleSec };
}

/** Phase Response Curve (PRC) light-shift schedule for shifting weekend wake time back to Monday. */
export function calculatePrcLightShift(currentWakeHour: number, targetWakeHour: number): {
  shiftHours: number;
  morningLightStart: string;
  morningLightEnd: string;
  blueCurfewStart: string;
  daysNeeded: number;
  planSummary: string;
} {
  const diff = currentWakeHour - targetWakeHour; // positive = need to advance earlier
  const absShift = Math.abs(diff);
  const daysNeeded = Math.max(1, Math.ceil(absShift / 0.75));
  const fmt = (h: number) => {
    const n = ((h % 24) + 24) % 24;
    const hh = Math.floor(n);
    const mm = Math.round((n - hh) * 60);
    return `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
  };

  const lightStart = diff >= 0 ? targetWakeHour : currentWakeHour + 0.5;
  const lightEnd = lightStart + 0.5;
  const curfew = targetWakeHour - 9.5; // ~1.5h before 8h sleep opportunity

  const planSummary =
    diff > 0.25
      ? `Cần kéo nhịp sinh học sớm hơn ${absShift.toFixed(1)} giờ (dịch dần ~45 phút/ngày trong ${daysNeeded} ngày): đón nắng sớm ${fmt(lightStart)}–${fmt(lightEnd)} và cắt ánh sáng xanh từ ${fmt(curfew)}.`
      : `Nhịp thức hiện tại đã gần khớp mục tiêu — chỉ cần giữ giờ đón nắng sáng đều đặn quanh ${fmt(lightStart)}.`;

  return {
    shiftHours: Number(diff.toFixed(1)),
    morningLightStart: fmt(lightStart),
    morningLightEnd: fmt(lightEnd),
    blueCurfewStart: fmt(curfew),
    daysNeeded,
    planSummary,
  };
}
