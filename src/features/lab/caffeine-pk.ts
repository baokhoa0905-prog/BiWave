export interface BeveragePreset {
  id: string;
  name: string;
  defaultMg: number;
  servingLabel: string;
}

export interface CaffeineIntakeEvent {
  id: string;
  name: string;
  mg: number;
  hourOfDay: number; // 0..23.75 (e.g. 14.5 = 14:30)
}

export interface CaffeinePkProfile {
  weightKg: number;
  age: number;
  gender: "male" | "female" | "other";
  isSmoker: boolean; // CYP1A2 induction accelerates clearance (~35% shorter t1/2)
  bedtimeHour: number; // e.g. 23.0
  sensitivity: "low" | "normal" | "high";
}

export interface CaffeineCurvePoint {
  hour: number; // 0..24
  mg: number;
}

export interface CaffeinePkReport {
  halfLifeHours: number;
  safeDailyLimitMg: number;
  totalIntakeMg: number;
  bedtimeResidualMg: number;
  curfewHour: number | null; // Latest hour to drink 100mg and stay < 50mg at bedtime
  curve: CaffeineCurvePoint[];
  exceedsBedtimeThreshold: boolean;
  exceedsDailyLimit: boolean;
  summary: string;
}

export interface CaffeineNapPlan {
  recommendedMg: number;
  estimatedSolMin: number;
  alarmDurationMin: number;
  latestSafeHour: number;
  safeToUseNow: boolean;
  guidance: string;
}

export const VN_BEVERAGE_PRESETS: BeveragePreset[] = [
  { id: "phin_den", name: "Cà phê phin đen truyền thống", defaultMg: 130, servingLabel: "1 ly phin (~120 ml)" },
  { id: "phin_sua", name: "Cà phê sữa đá", defaultMg: 110, servingLabel: "1 ly vừa" },
  { id: "tra_sua", name: "Trà sữa trân châu / Ô long", defaultMg: 65, servingLabel: "1 ly size M (500 ml)" },
  { id: "energy", name: "Nước tăng lực (Bò húc / Sting)", defaultMg: 80, servingLabel: "1 lon 250 ml" },
  { id: "matcha", name: "Matcha / Trà xanh đậm", defaultMg: 45, servingLabel: "1 ly 350 ml" },
  { id: "espresso", name: "Espresso / Americano", defaultMg: 75, servingLabel: "1 shot" },
];

/**
 * Estimates individualized caffeine elimination half-life (hours) using clinical PK factors.
 */
export function estimateCaffeineHalfLife(profile: CaffeinePkProfile): number {
  let tHalf = 5.0;
  if (profile.isSmoker) tHalf *= 0.65; // CYP1A2 enzyme induction
  if (profile.sensitivity === "high") tHalf *= 1.25;
  if (profile.sensitivity === "low") tHalf *= 0.85;
  if (profile.age < 18) tHalf *= 1.08;
  return Number(Math.max(2.5, Math.min(8.5, tHalf)).toFixed(2));
}

/**
 * Evaluates multi-dose first-order absorption + exponential decay pharmacokinetic curve:
 * C(t) = sum_i D_i * (1 - exp(-ka * dt)) * (0.5)^(dt / t_half)
 */
export function simulateCaffeinePharmacokinetics(
  profile: CaffeinePkProfile,
  intakes: CaffeineIntakeEvent[],
  sleepThresholdMg = 50
): CaffeinePkReport {
  const halfLifeHours = estimateCaffeineHalfLife(profile);
  const ka = 4.2; // absorption rate constant (~25-35 min to peak plasma concentration)
  const safeDailyLimitMg = profile.age < 18 ? Math.round(Math.min(200, profile.weightKg * 2.5)) : Math.round(Math.min(400, profile.weightKg * 3.0));
  const totalIntakeMg = intakes.reduce((acc, item) => acc + item.mg, 0);

  const evalAtHour = (hour: number): number => {
    let total = 0;
    for (const intake of intakes) {
      let dt = hour - intake.hourOfDay;
      if (dt < 0) continue;
      const absorbed = 1 - Math.exp(-ka * dt);
      const remaining = intake.mg * absorbed * Math.pow(0.5, dt / halfLifeHours);
      total += remaining;
    }
    return Number(total.toFixed(1));
  };

  const curve: CaffeineCurvePoint[] = [];
  for (let h = 6; h <= 24; h += 0.5) {
    curve.push({ hour: h, mg: evalAtHour(h) });
  }

  const bedtimeResidualMg = evalAtHour(profile.bedtimeHour);
  // Latest hour to take a standard 100mg drink and fall below 50mg by bedtime
  // 100 * 0.5^(dt/tHalf) = 50 => dt = tHalf * log2(100/50) = tHalf
  const curfewHour = Number(Math.max(6, profile.bedtimeHour - halfLifeHours * Math.log2(100 / sleepThresholdMg)).toFixed(1));

  const exceedsBedtimeThreshold = bedtimeResidualMg >= sleepThresholdMg;
  const exceedsDailyLimit = totalIntakeMg > safeDailyLimitMg;

  const summary = exceedsBedtimeThreshold
    ? `Tại giờ ngủ ${formatHourLabel(profile.bedtimeHour)}, ước tính còn ${bedtimeResidualMg} mg Caffeine trong máu (vượt ngưỡng <${sleepThresholdMg} mg dễ cản trở sóng chậm N3).`
    : `Tại giờ ngủ ${formatHourLabel(profile.bedtimeHour)}, lượng Caffeine tồn dư ước tính ${bedtimeResidualMg} mg — dưới ngưỡng gây cản trở giấc ngủ sâu (<${sleepThresholdMg} mg).`;

  return {
    halfLifeHours,
    safeDailyLimitMg,
    totalIntakeMg,
    bedtimeResidualMg,
    curfewHour,
    curve,
    exceedsBedtimeThreshold,
    exceedsDailyLimit,
    summary,
  };
}

/**
 * Adaptive Exponential Moving Average (EMA) personal SOL estimator (alpha = 0.3).
 */
export function computeAdaptiveEmaSol(diarySolsMin: number[], fallbackSolMin = 12, alpha = 0.3): number {
  if (diarySolsMin.length === 0) return fallbackSolMin;
  let ema = diarySolsMin[0];
  for (let i = 1; i < diarySolsMin.length; i++) {
    ema = alpha * diarySolsMin[i] + (1 - alpha) * ema;
  }
  return Math.round(ema);
}

export function buildCaffeineNapPlan(
  profile: CaffeinePkProfile,
  sleepDebtLevel: "normal" | "mild" | "heavy",
  currentHour: number,
  adaptiveSolMin?: number | null
): CaffeineNapPlan {
  const halfLife = estimateCaffeineHalfLife(profile);
  const fallbackSol = sleepDebtLevel === "heavy" ? 4 : sleepDebtLevel === "mild" ? 8 : 12;
  const estimatedSolMin = typeof adaptiveSolMin === "number" && adaptiveSolMin > 0 ? Math.min(20, Math.round(adaptiveSolMin)) : fallbackSol;
  const recommendedMg = Math.min(120, Math.max(50, Math.round(profile.weightKg * 1.4)));
  const alarmDurationMin = Math.max(15, Math.min(35, 25 + estimatedSolMin - 3));
  const latestSafeHour = Number(Math.max(11, profile.bedtimeHour - halfLife * 1.5).toFixed(1));
  const safeToUseNow = currentHour <= latestSafeHour;

  const guidance = safeToUseNow
    ? `Uống nhanh ~${recommendedMg} mg caffeine rồi chợp mắt ngay. Đặt báo thức ${alarmDurationMin} phút (25p hấp thu + ${estimatedSolMin}p vào giấc − 3p trừ hao) để tỉnh đúng lúc caffeine bắt đầu phát huy.`
    : `Đã qua khung giờ an toàn (${formatHourLabel(latestSafeHour)}). Dùng Caffeine Nap lúc này sẽ để lại caffeine cao vào giờ ngủ ${formatHourLabel(profile.bedtimeHour)} — nên chuyển sang nghỉ ngắn 15–20 phút không caffeine.`;

  return {
    recommendedMg,
    estimatedSolMin,
    alarmDurationMin,
    latestSafeHour,
    safeToUseNow,
    guidance,
  };
}

export function formatHourLabel(h: number): string {
  const normalized = ((h % 24) + 24) % 24;
  const hh = Math.floor(normalized);
  const mm = Math.round((normalized - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
}
