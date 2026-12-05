import type { InstrumentRegistryItem } from "@/types";

/**
 * Official BiWave V2.0.0 Instrument Registry.
 * Transparently tracks academic citations, DOIs, recall periods,
 * Vietnamese working/clinical translations, and research governance status.
 */
export const INSTRUMENTS: InstrumentRegistryItem[] = [
  {
    id: "psqi-vi-academic",
    name: "Pittsburgh Sleep Quality Index (PSQI)",
    localName: "Chỉ số Chất lượng Giấc ngủ Pittsburgh (19 mục · 7 thành phần)",
    recallPeriod: "1 tháng vừa qua (30 ngày)",
    purpose:
      "Đánh giá chất lượng giấc ngủ đa chiều theo 7 thành phần (C1–C7) và tổng điểm 0–21; ngưỡng tham chiếu > 5 gợi ý chất lượng giấc ngủ kém.",
    status: "validated_reference",
    itemsBundled: true,
    license:
      "Tích hợp đầy đủ thuật toán 7 thành phần chuẩn Buysse et al. (1989) với bản dịch y khoa tiếng Việt kèm mô tả giải thích (*description) phục vụ học thuật/nghiên cứu phi thương mại.",
    citation:
      "Buysse DJ, Reynolds CF 3rd, Monk TH, Berman SR, Kupfer DJ. The Pittsburgh Sleep Quality Index: a new instrument for psychiatric practice and research. Psychiatry Res. 1989;28(2):193-213. doi:10.1016/0165-1781(89)90047-4.",
    sourceUrl: "https://doi.org/10.1016/0165-1781(89)90047-4",
    ageScope:
      "Phổ biến rộng rãi ở người trưởng thành và thanh thiếu niên trong nghiên cứu học thuật; kết quả mang tính sàng lọc/tham chiếu, không thay thế chẩn đoán lâm sàng.",
    note:
      "Đã mở khóa và tích hợp trọn vẹn 7 thành phần (C1 Chất lượng chủ quan, C2 Thời gian vào giấc, C3 Thời lượng ngủ, C4 Hiệu suất ngủ thường nhật HSE%, C5 Rối loạn giấc ngủ, C6 Thuốc ngủ, C7 Chức năng ban ngày) + xuất CSV.",
  },
  {
    id: "isi-vi-academic",
    name: "Insomnia Severity Index (ISI)",
    localName: "Chỉ số Mức độ Nghiêm trọng của Mất ngủ (7 mục)",
    recallPeriod: "2 tuần vừa qua (14 ngày)",
    purpose:
      "Định lượng mức độ nghiêm trọng của triệu chứng mất ngủ ban đêm và mức độ cản trở chức năng ban ngày (thang 0–28).",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Bastien CH, Vallières A, Morin CM. Validation of the Insomnia Severity Index as an outcome measure for insomnia research. Sleep Med. 2001;2(4):297-307. doi:10.1016/S1389-9457(00)00065-4.",
    sourceUrl: "https://doi.org/10.1016/S1389-9457(00)00065-4",
    note:
      "Đã mở khóa đầy đủ 7 mục tiếng Việt chuẩn y khoa kèm *description, phân tầng 0–7 / 8–14 / 15–21 / 22–28 và xuất CSV.",
  },
  {
    id: "ess-vi-academic",
    name: "Epworth Sleepiness Scale (ESS)",
    localName: "Thang đo Buồn ngủ Ban ngày Epworth (8 tình huống)",
    recallPeriod: "Khuynh hướng thường ngày gần đây",
    purpose:
      "Đánh giá khuynh hướng ngủ gật (dozing off) trong 8 tình huống sinh hoạt ban ngày (thang 0–24, ngưỡng EDS > 10).",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Johns MW. A new method for measuring daytime sleepiness: the Epworth sleepiness scale. Sleep. 1991;14(6):540-545. doi:10.1093/sleep/14.6.540.",
    sourceUrl: "https://doi.org/10.1093/sleep/14.6.540",
    note:
      "Đã mở khóa đầy đủ 8 mục kèm cảnh báo an toàn giao thông (mục 8) và phân tầng buồn ngủ ban ngày quá mức (EDS).",
  },
  {
    id: "stop-bang-vi-academic",
    name: "STOP-Bang Questionnaire",
    localName: "Bảng hỏi Sàng lọc Nguy cơ Ngưng thở Tắc nghẽn khi ngủ (OSA)",
    recallPeriod: "Triệu chứng hiện tại & chỉ số nhân trắc",
    purpose:
      "Sàng lọc nguy cơ ngưng thở tắc nghẽn khi ngủ (OSA) mức trung bình–nặng bằng thuật toán phân tầng 2 bước chuẩn quốc tế.",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Chung F, Abdullah HR, Liao P. STOP-Bang Questionnaire: A Practical Approach to Screen for Obstructive Sleep Apnea. Chest. 2016;149(3):631-638. doi:10.1378/chest.15-0903.",
    sourceUrl: "https://doi.org/10.1378/chest.15-0903",
    note:
      "Đã mở khóa đầy đủ 8 tiêu chí, tích hợp bộ tính BMI tự động và quy tắc 2 bước (STOP ≥ 2 + Nam / BMI > 35 / Vòng cổ > 40 cm).",
  },
  {
    id: "phq4-vi-academic",
    name: "Patient Health Questionnaire-4 (PHQ-4)",
    localName: "Bảng hỏi Sàng lọc Nhanh Lo âu (GAD-2) & Trầm cảm (PHQ-2)",
    recallPeriod: "2 tuần vừa qua (14 ngày)",
    purpose:
      "Sàng lọc siêu ngắn các triệu chứng lo âu và khí sắc trầm thường đồng mắc hai chiều với rối loạn giấc ngủ (thang 0–12).",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Kroenke K, Spitzer RL, Williams JB, Löwe B. An ultra-brief screening scale for anxiety and depression: the PHQ-4. Psychosomatics. 2009;50(6):613-621. doi:10.1016/S0033-3182(09)70864-3.",
    sourceUrl: "https://doi.org/10.1016/S0033-3182(09)70864-3",
    note:
      "Đã mở khóa đầy đủ 4 mục, tự động tách tiểu thang GAD-2 (≥ 3) và PHQ-2 (≥ 3) kèm thông điệp hỗ trợ an toàn tâm lý.",
  },
  {
    id: "rmeq-vi-academic",
    name: "Reduced Morningness-Eveningness Questionnaire (rMEQ)",
    localName: "Bảng hỏi Nhịp sinh học Sáng – Tối rút gọn (5 mục)",
    recallPeriod: "Xu hướng nhịp sinh học ổn định",
    purpose:
      "Phân loại kiểu nhịp sinh học (Chronotype: Tối rõ rệt → Sáng rõ rệt) theo hệ trọng số chính xác 4–25 điểm.",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Adan A, Almirall H. Horne & Östberg morningness-eveningness questionnaire: A reduced scale. Pers Individ Dif. 1991;12(3):241-253. doi:10.1016/0191-8869(91)90110-W.",
    sourceUrl: "https://doi.org/10.1016/0191-8869(91)90110-W",
    note:
      "Đã mở khóa đầy đủ 5 mục kèm phân tích kết hợp với chênh lệch trung điểm ngủ thô (Social Jetlag).",
  },
  {
    id: "kss-vi-academic",
    name: "Karolinska Sleepiness Scale (KSS)",
    localName: "Thang đo Buồn ngủ Tức thời Karolinska (9 mức)",
    recallPeriod: "Tức thời (5 phút vừa qua)",
    purpose:
      "Định lượng mức độ buồn ngủ chủ quan tại thời điểm hiện tại (1–9); ngưỡng ≥ 7 liên quan tăng nguy cơ vi giấc ngủ (microsleep).",
    status: "validated_reference",
    itemsBundled: true,
    citation:
      "Åkerstedt T, Gillberg M. Subjective and objective sleepiness in the active individual. Int J Neurosci. 1990;52(1-2):29-37. doi:10.3109/00207459008994241.",
    sourceUrl: "https://doi.org/10.3109/00207459008994241",
    note:
      "Đã mở khóa đầy đủ 9 mức neo ngôn ngữ tiếng Việt chuẩn xác kèm mô tả biểu hiện sinh lý từng mức.",
  },
  {
    id: "sci-8-vietnamese-working-translation",
    name: "Sleep Condition Indicator (SCI-8)",
    localName: "Chỉ báo Tình trạng Giấc ngủ — bản dịch làm việc tiếng Việt của BiWave",
    recallPeriod: "Tháng vừa qua (mục 1–7); thời gian kéo dài (mục 8)",
    purpose:
      "Đánh giá triệu chứng liên quan đến mất ngủ và ảnh hưởng ban ngày theo giấy phép CC BY-NC 4.0.",
    status: "translation_working",
    itemsBundled: true,
    license:
      "CC BY-NC 4.0 (phi thương mại, ghi công); bản dịch làm việc do BiWave thực hiện, chưa được kiểm định.",
    citation:
      "Espie CA, Kyle SD, Hames P, Gardani M, Fleming L, Cape J. The Sleep Condition Indicator: a clinical screening tool to evaluate insomnia disorder. BMJ Open. 2014;4:e004183. doi:10.1136/bmjopen-2013-004183.",
    sourceUrl: "https://doi.org/10.1136/bmjopen-2013-004183",
    ageScope:
      "Bằng chứng phát triển/kiểm định ban đầu chủ yếu từ mẫu người trưởng thành; giữ nguyên điểm thô 0–32 theo chiều điểm gốc.",
    note:
      "Giữ nguyên đầy đủ bản dịch làm việc tiếng Việt theo CC BY-NC 4.0, lưu điểm thô 0–32 và xuất CSV nghiên cứu.",
  },
  {
    id: "biwave-monthly-sleep-experience-profile",
    name: "BiWave Monthly Sleep Experience Profile (BMSEP-12)",
    localName: "Hồ sơ Trải nghiệm Giấc ngủ 4 tuần của BiWave",
    recallPeriod: "4 tuần (28 ngày)",
    purpose:
      "Ghi nhận thử nghiệm ba nhóm trải nghiệm tự báo cáo: bắt đầu/duy trì giấc ngủ, cảm nhận hồi phục và hoạt động ban ngày.",
    status: "pilot_unvalidated",
    itemsBundled: true,
    ageScope:
      "Bộ câu hỏi thử nghiệm nội bộ do BiWave phát triển; tích hợp công cụ tính Cronbach's alpha theo từng miền và phân tích mục hỏi.",
    note:
      "Bộ câu hỏi nguyên gốc do BiWave phát triển; đi kèm mô-đun phân tích độ tin cậy nội tại (Cronbach's alpha, item-rest correlation).",
  },
  {
    id: "dbas16-vi-academic",
    name: "Dysfunctional Beliefs and Attitudes about Sleep (DBAS-16)",
    localName: "Thang đo Niềm tin & Thái độ về Giấc ngủ (16 mục · 4 trục chuẩn)",
    recallPeriod: "Niềm tin hiện tại (T3 · CBT-I Core)",
    purpose: "Định lượng 4 yếu tố gốc của Morin et al. (2007): Hậu quả mất ngủ, Lo lắng/Bất lực, Kỳ vọng giấc ngủ và Thuốc ngủ.",
    status: "validated_reference",
    itemsBundled: true,
    citation: "Morin CM, Vallières A, Ivers H. Dysfunctional beliefs and attitudes about sleep (DBAS): validation of a brief version (DBAS-16). Sleep. 2007;30(11):1547-1554. doi:10.1093/sleep/30.11.1547.",
    sourceUrl: "https://doi.org/10.1093/sleep/30.11.1547",
    note: "Đã mở khóa đầy đủ 16 mục kèm biểu đồ Radar 4 trục chuẩn gốc và xuất CSV.",
  },
  {
    id: "irlssg-criteria-vi-academic",
    name: "IRLSSG Essential Diagnostic Criteria (2014)",
    localName: "Khung 5 Tiêu chí Nhận diện Triệu chứng Chân không yên (RLS/WED)",
    recallPeriod: "Triệu chứng hiện tại / diễn tiến (T5 · Red-Flag Triage)",
    purpose: "Nhận diện 4 đặc điểm cốt lõi + Tiêu chí 5 loại trừ nguyên nhân giả RLS; đóng vai trò Clinical Safety Gatekeeper trước khi áp dụng CBT-I.",
    status: "validated_reference",
    itemsBundled: true,
    citation: "Allen RP, Picchietti DL, Garcia-Borreguero D, et al. Restless legs syndrome/Willis-Ekbom disease diagnostic criteria: updated IRLSSG consensus criteria. Sleep Med. 2014;15(8):860-873. doi:10.1016/j.sleep.2014.03.025.",
    sourceUrl: "https://doi.org/10.1016/j.sleep.2014.03.025",
    note: "Định danh là khung nhận diện triệu chứng cần bác sĩ xác nhận (không phải tự chẩn đoán 4 câu).",
  },
  {
    id: "mos-sleep-r",
    name: "Medical Outcomes Study Sleep Scale-Revised (MOS Sleep-R)",
    localName: "Thang đo Giấc ngủ MOS phiên bản hiệu chỉnh",
    recallPeriod: "4 tuần (bản tiêu chuẩn)",
    purpose:
      "Công cụ kết quả đa miền 12 mục do QualityMetric quản lý bản quyền; giữ trong danh mục mở rộng giai đoạn nghiên cứu tiếp theo.",
    status: "permission_pending",
    itemsBundled: false,
    citation:
      "Yarlas A, White MK, St Pierre DG, Bjorner JB. The development and validation of a revised version of the Medical Outcomes Study Sleep Scale (MOS Sleep-R). J Patient Rep Outcomes. 2021;5:40. doi:10.1186/s41687-021-00311-3.",
    note:
      "Giữ mẫu thư xin phép QualityMetric trong docs/MOS_SLEEP_R_PERMISSION_REQUEST_TEMPLATE_VI.md cho nghiên cứu mở rộng.",
  },
  {
    id: "csd",
    name: "Consensus Sleep Diary (CSD)",
    localName: "Nhật ký Giấc ngủ Đồng thuận",
    recallPeriod: "Mỗi buổi sáng / từng đêm",
    purpose:
      "Ghi nhận các mốc giờ ngủ và thức theo dữ liệu người dùng tự báo cáo.",
    status: "available_original",
    itemsBundled: true,
    note:
      "Triển khai tại mô-đun Nhật ký Giấc ngủ (/diary) với đầy đủ biến số TIB, Pre-sleep awake, SOL, WASO, Terminal Wake, TST, SE% và xử lý qua nửa đêm.",
  },
];

export function getInstrument(id: string) {
  return INSTRUMENTS.find((item) => item.id === id);
}
