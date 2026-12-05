export type ThoughtProfileId =
  | "clock_pressure"
  | "racing_mind"
  | "catastrophizing"
  | "self_blame"
  | "early_wake";

export interface BestDescribeOption {
  id: ThoughtProfileId;
  title: string;
  shortHint: string;
}

export interface NegativeThoughtItem {
  id: string;
  profile: ThoughtProfileId;
  distortion: string;
  text: string;
  socraticQuestions: [string, string, string];
  sampleNeutral: string;
}

export interface NeutralityEvaluation {
  score: number;
  verdict: "escaped" | "improving" | "still_trapped";
  verdictLabel: string;
  detectedTraps: string[];
  detectedStrengths: string[];
  coachingTip: string;
}

export const BEST_DESCRIBE_OPTIONS: BestDescribeOption[] = [
  {
    id: "clock_pressure",
    title: "Áp lực giờ giấc & nhìn đồng hồ",
    shortHint: "Lo phải ngủ đủ 8 tiếng, hay tính còn bao nhiêu tiếng nữa phải dậy.",
  },
  {
    id: "racing_mind",
    title: "Đầu óc chạy liên tục lúc tắt đèn",
    shortHint: "Tua lại chuyện trong ngày hoặc lo kế hoạch ngày mai mãi không dừng.",
  },
  {
    id: "catastrophizing",
    title: "Sợ hậu quả nặng nề sau đêm thiếu ngủ",
    shortHint: "Nghĩ rằng mai sẽ kiệt sức, thi hỏng hoặc suy sụp sức khỏe.",
  },
  {
    id: "self_blame",
    title: "Tự trách & cố ép bản thân phải ngủ",
    shortHint: "Càng cố nhắm mắt ép ngủ lại càng bực bội và thấy mình kém cỏi.",
  },
  {
    id: "early_wake",
    title: "Tỉnh giữa đêm & sợ thức trắng",
    shortHint: "Giật mình lúc 2–3 giờ sáng rồi lo rằng đêm nay coi như bỏ.",
  },
];

export const NEGATIVE_THOUGHT_BANK: NegativeThoughtItem[] = [
  {
    id: "nt_1",
    profile: "clock_pressure",
    distortion: "Quy tắc cứng nhắc (Should Statement)",
    text: "Tôi nhất định phải ngủ đủ đúng 8 tiếng, thiếu 1 tiếng là ngày mai coi như bỏ.",
    socraticQuestions: [
      "Bạn đã từng hoàn thành tốt một ngày làm việc/học tập sau khi ngủ 6–6.5 tiếng chưa?",
      "Nhu cầu ngủ sinh học là một khoảng linh hoạt hay một con số cố định duy nhất?",
      "Nếu bạn thân nói câu này lúc 11 giờ đêm, bạn sẽ khuyên họ thế nào?",
    ],
    sampleNeutral: "Ngủ ít hơn một chút có thể khiến tôi hơi chậm lại buổi sáng, nhưng cơ thể vẫn xoay xở được và sẽ tự bù giấc sâu vào đêm sau.",
  },
  {
    id: "nt_2",
    profile: "clock_pressure",
    distortion: "Thảm họa hóa thời gian",
    text: "Đã quá 1 giờ sáng rồi, giờ có ngủ thì sáng mai cũng không kịp phục hồi nữa.",
    socraticQuestions: [
      "4–5 tiếng ngủ sâu vẫn có giá trị phục hồi hơn nhiều so với việc thức trắng vì lo lắng, đúng không?",
      "Việc nhìn đồng hồ và đếm ngược có giúp cơn buồn ngủ đến nhanh hơn không?",
      "Kịch bản thực tế nhất vào ngày mai (không phải tệ nhất) sẽ trông ra sao?",
    ],
    sampleNeutral: "Dù giờ đã muộn, bất kỳ khoảng nghỉ nào từ lúc này đều có ích; tôi không cần đếm giờ nữa mà chỉ để cơ thể thả lỏng.",
  },
  {
    id: "nt_3",
    profile: "racing_mind",
    distortion: "Tiên tri tiêu cực (Fortune Telling)",
    text: "Nếu tôi không nghĩ ra cách giải quyết việc ngày mai ngay lúc này, mọi thứ sẽ rối tung.",
    socraticQuestions: [
      "Khi não đang mệt lúc nửa đêm, chất lượng ra quyết định có tốt hơn lúc sáng tỉnh táo không?",
      "Bạn có thể ghi nhanh 2 gạch đầu dòng ra giấy rồi giao lại cho bản thân lúc 8 giờ sáng không?",
      "Chuyện gì thực sự bắt buộc phải xong ngay trong bóng tối lúc này?",
    ],
    sampleNeutral: "Tôi đã ghi lại ý chính cho ngày mai; đầu óc tỉnh táo vào buổi sáng sẽ xử lý việc này gọn gàng hơn nhiều so với lúc nửa đêm.",
  },
  {
    id: "nt_4",
    profile: "racing_mind",
    distortion: "Nhai lại suy nghĩ (Rumination)",
    text: "Hôm nay tôi đã xử lý quá tệ, mọi người chắc chắn đang đánh giá mình.",
    socraticQuestions: [
      "Bạn có bằng chứng trực tiếp nào cho thấy mọi người vẫn đang nghĩ về chuyện đó lúc này không?",
      "1 tháng nữa, sự việc hôm nay còn quan trọng ở mức độ nào?",
      "Liệu suy nghĩ này đang giúp bạn cải thiện hay chỉ đang giữ tim đập nhanh hơn?",
    ],
    sampleNeutral: "Hôm nay có vài điểm chưa hoàn hảo, điều đó bình thường; tôi có thể rút kinh nghiệm vào ngày mai thay vì tự phán xét trong đêm.",
  },
  {
    id: "nt_5",
    profile: "catastrophizing",
    distortion: "Thảm họa hóa (Catastrophizing)",
    text: "Mất ngủ thêm vài đêm nữa là não tôi sẽ hỏng hẳn và sức khỏe sụp đổ hoàn toàn.",
    socraticQuestions: [
      "Cơ thể con người có cơ chế tự bù đắp giấc ngủ sóng chậm (Process S) sau những đêm ngủ ít không?",
      "Một vài đêm khó ngủ có đồng nghĩa với tổn thương vĩnh viễn không?",
      "Điều gì làm bạn mệt hơn vào ngày hôm sau: bản thân việc thiếu ngủ hay nỗi sợ về việc thiếu ngủ?",
    ],
    sampleNeutral: "Vài đêm ngủ chập chờn gây mệt tạm thời nhưng không làm hỏng cơ thể; khi áp lực ngủ tăng lên, giấc ngủ tự nhiên sẽ quay lại.",
  },
  {
    id: "nt_6",
    profile: "catastrophizing",
    distortion: "Tất cả hoặc không có gì (All-or-Nothing)",
    text: "Ngày mai có bài kiểm tra/cuộc họp quan trọng, nếu không ngủ ngon đêm nay tôi chắc chắn thất bại.",
    socraticQuestions: [
      "Kết quả ngày mai phụ thuộc vào sự chuẩn bị nhiều tuần qua hay chỉ duy nhất giấc ngủ đêm nay?",
      "Có lần nào bạn ngủ không tròn giấc trước ngày quan trọng nhưng vẫn vượt qua ổn thỏa không?",
      "Nằm yên nghỉ ngơi với mắt nhắm có vẫn giúp giảm tải cho cơ thể không?",
    ],
    sampleNeutral: "Tôi đã chuẩn bị cho ngày mai rồi; dù đêm nay ngủ ít hơn kỳ vọng, tôi vẫn có đủ năng lực để hoàn thành phần việc chính.",
  },
  {
    id: "nt_7",
    profile: "self_blame",
    distortion: "Gán nhãn bản thân (Labeling)",
    text: "Ai cũng đặt lưng là ngủ, chỉ có tôi là bất lực không kiểm soát nổi giấc ngủ của mình.",
    socraticQuestions: [
      "Giấc ngủ là thứ có thể ép bằng ý chí hay là quá trình tự nhiên xảy ra khi ta ngừng gồng?",
      "Có phải thực sự 'ai cũng' ngủ ngay lập tức, hay rất nhiều người cũng có những đêm trằn trọc?",
      "Tự trách mình có làm hệ thần kinh dịu xuống được không?",
    ],
    sampleNeutral: "Khó ngủ thỉnh thoảng xảy ra với rất nhiều người; tôi không cần ép mình ngủ mà chỉ cần tạo điều kiện dịu nhẹ để giấc ngủ tự đến.",
  },
  {
    id: "nt_8",
    profile: "self_blame",
    distortion: "Ảo tưởng kiểm soát quá mức",
    text: "Tôi phải cố nhắm chặt mắt và bắt mình ngủ ngay bây giờ.",
    socraticQuestions: [
      "Càng cố gắng ép mình ngủ, tim và suy nghĩ của bạn thường chậm lại hay tỉnh táo hơn?",
      "Thay vì 'ép ngủ', bạn có thể đổi mục tiêu thành 'cho cơ thể nằm nghỉ yên tĩnh' không?",
      "Nếu sau ~15–20 phút vẫn tỉnh, rời giường đọc vài trang sách ánh sáng ấm có dễ chịu hơn không?",
    ],
    sampleNeutral: "Tôi không thể ra lệnh cho giấc ngủ, nhưng tôi có thể thả lỏng vai và để cơ thể nghỉ ngơi nhẹ nhàng không áp lực.",
  },
  {
    id: "nt_9",
    profile: "early_wake",
    distortion: "Khái quát hóa quá mức (Overgeneralization)",
    text: "Tôi lại tỉnh lúc 3 giờ sáng rồi, đêm nay chắc chắn sẽ thức trắng đến sáng luôn.",
    socraticQuestions: [
      "Thức giấc ngắn giữa các chu kỳ ngủ 90 phút có phải là hiện tượng sinh lý bình thường không?",
      "Trong quá khứ, bạn đã từng tỉnh giữa đêm rồi sau đó vẫn ngủ thiếp lại được chưa?",
      "Điều gì xảy ra nếu bạn không nhìn điện thoại và chỉ hít thở chậm 4–6 giây?",
    ],
    sampleNeutral: "Tỉnh giấc giữa đêm là một phần tự nhiên giữa các chu kỳ ngủ; tôi cứ giữ ánh sáng tối, thở chậm và để giấc ngủ quay lại từ từ.",
  },
  {
    id: "nt_10",
    profile: "early_wake",
    distortion: "Bác bỏ điều tích cực",
    text: "Ngủ đứt quãng thế này chẳng có tác dụng gì, coi như cả đêm chưa ngủ chút nào.",
    socraticQuestions: [
      "Những giờ bạn đã ngủ trước lúc tỉnh giấc vẫn chứa phần lớn giấc ngủ sâu N3, đúng không?",
      "Giữa 'ngủ đứt quãng 5 tiếng' và 'không ngủ chút nào', cơ thể nhận được sự phục hồi khác nhau thế nào?",
      "Làm sao bạn có thể đối xử nhẹ nhàng hơn với phần còn lại của đêm nay?",
    ],
    sampleNeutral: "Tôi đã có được những chu kỳ ngủ đầu đêm rồi; phần thời gian còn lại chỉ cần thư giãn êm dịu, ngủ tiếp được bao nhiêu đều tốt bấy nhiêu.",
  },
];

/** Returns 6–8 matched negative automatic thoughts prioritized by user's Best-Describe selections. */
export function selectMatchedNegativeThoughts(selectedProfiles: ThoughtProfileId[]): NegativeThoughtItem[] {
  if (selectedProfiles.length === 0) {
    return NEGATIVE_THOUGHT_BANK.slice(0, 6);
  }
  const primary = NEGATIVE_THOUGHT_BANK.filter((item) => selectedProfiles.includes(item.profile));
  const secondary = NEGATIVE_THOUGHT_BANK.filter((item) => !selectedProfiles.includes(item.profile));
  return [...primary, ...secondary].slice(0, Math.max(6, Math.min(8, primary.length + 2)));
}

const NEGATIVE_TRAPS: { phrase: string; label: string }[] = [
  { phrase: "chắc chắn", label: "chắc chắn (tuyệt đối hóa)" },
  { phrase: "nhất định phải", label: "nhất định phải (áp lực cứng)" },
  { phrase: "không bao giờ", label: "không bao giờ (khái quát hóa)" },
  { phrase: "sụp đổ", label: "sụp đổ (thảm họa hóa)" },
  { phrase: "thất bại", label: "thất bại (dự báo tiêu cực)" },
  { phrase: "hỏng hẳn", label: "hỏng hẳn (thảm họa hóa)" },
  { phrase: "vô dụng", label: "vô dụng (tự công kích)" },
  { phrase: "bất lực", label: "bất lực (tự gán nhãn)" },
  { phrase: "coi như bỏ", label: "coi như bỏ (tư duy trắng–đen)" },
  { phrase: "thức trắng", label: "thức trắng (tiên tri tiêu cực)" },
  { phrase: "tồi tệ nhất", label: "tồi tệ nhất (phóng đại)" },
  { phrase: "quá tệ", label: "quá tệ (phán xét nặng)" },
  { phrase: "ép mình", label: "ép mình (kiểm soát quá mức)" },
  { phrase: "chết chắc", label: "chết chắc (thảm họa hóa)" },
];

const BALANCED_MARKERS: { phrase: string; label: string }[] = [
  { phrase: "có thể", label: "có thể (linh hoạt)" },
  { phrase: "tạm thời", label: "tạm thời (giới hạn thời gian)" },
  { phrase: "bình thường", label: "bình thường (bình thường hóa)" },
  { phrase: "xoay xở", label: "xoay xở (năng lực thích nghi)" },
  { phrase: "không nhất thiết", label: "không nhất thiết (gỡ quy tắc cứng)" },
  { phrase: "không cần", label: "không cần (giảm gồng)" },
  { phrase: "thả lỏng", label: "thả lỏng (hướng dẫn cơ thể)" },
  { phrase: "nghỉ ngơi", label: "nghỉ ngơi (tập trung phục hồi)" },
  { phrase: "từ từ", label: "từ từ (kiên nhẫn)" },
  { phrase: "dần dần", label: "dần dần (quá trình tự nhiên)" },
  { phrase: "vẫn", label: "vẫn (nhìn thấy điểm tích cực)" },
  { phrase: "không sao", label: "không sao (chấp nhận dịu nhẹ)" },
  { phrase: "ghi lại", label: "ghi lại (hành động cụ thể)" },
  { phrase: "ngày mai", label: "ngày mai (tách khỏi áp lực hiện tại)" },
  { phrase: "tự nhiên", label: "tự nhiên (tôn trọng sinh lý)" },
  { phrase: "hơi mệt", label: "hơi mệt (mô tả thực tế không phóng đại)" },
  { phrase: "nhẹ nhàng", label: "nhẹ nhàng (tự trắc ẩn)" },
];

/**
 * Deterministic Vietnamese CBT Neutrality & Cognitive-Balance Scorer (0–100).
 * Evaluates whether the user's rewritten thought has escaped absolutist/catastrophic traps
 * and adopted realistic, flexible, self-compassionate framing.
 */
export function scoreNeutralReframe(rawText: string): NeutralityEvaluation {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();
  const wordCount = clean ? clean.split(/\s+/).length : 0;

  if (wordCount < 4) {
    return {
      score: 18,
      verdict: "still_trapped",
      verdictLabel: "Câu còn quá ngắn để chấm độ cân bằng",
      detectedTraps: [],
      detectedStrengths: [],
      coachingTip: "Hãy viết trọn một câu khoảng 10–25 chữ mô tả góc nhìn thực tế và nhẹ nhàng hơn cho bản thân.",
    };
  }

  const detectedTraps = NEGATIVE_TRAPS.filter((t) => lower.includes(t.phrase)).map((t) => t.label);
  const detectedStrengths = BALANCED_MARKERS.filter((m) => lower.includes(m.phrase)).map((m) => m.label);

  // Base neutrality score = 58
  let score = 58;
  // Reward nuanced/balanced language (+9 per marker, up to +34)
  score += Math.min(34, detectedStrengths.length * 9);
  // Reward clear complete sentence (10-35 words)
  if (wordCount >= 9 && wordCount <= 45) score += 8;
  // Penalize lingering absolutist/catastrophic phrasing (-16 per trap)
  score -= detectedTraps.length * 16;
  // Penalize exclamation overload (high emotional arousal)
  if ((clean.match(/!/g) || []).length >= 2) score -= 8;

  score = Math.max(5, Math.min(100, Math.round(score)));

  if (score >= 75 && detectedTraps.length === 0) {
    return {
      score,
      verdict: "escaped",
      verdictLabel: "Đã thoát bẫy suy nghĩ tiêu cực",
      detectedTraps,
      detectedStrengths,
      coachingTip: "Câu diễn đạt của bạn rất thực tế, linh hoạt và không còn gây áp lực cho hệ thần kinh. Bạn có thể lưu lại để ổn định tinh thể nhận thức!",
    };
  }

  if (score >= 52) {
    return {
      score,
      verdict: "improving",
      verdictLabel: "Khá cân bằng — có thể làm mềm thêm",
      detectedTraps,
      detectedStrengths,
      coachingTip:
        detectedTraps.length > 0
          ? `Bạn đã dịu lại hơn, nhưng vẫn còn cụm từ gây áp lực (${detectedTraps[0]}). Thử thay bằng "có thể", "tạm thời" hoặc "vẫn xoay xở được" xem sao!`
          : "Câu đã trung tính hơn. Thử thêm một ý cụ thể về khả năng thích nghi (ví dụ: 'cơ thể vẫn xoay xở được' hoặc 'cho phép mình thả lỏng') để đạt trên 75%.",
    };
  }

  return {
    score,
    verdict: "still_trapped",
    verdictLabel: "Vẫn còn dấu vết suy nghĩ tiêu cực / áp lực",
    detectedTraps,
    detectedStrengths,
    coachingTip:
      detectedTraps.length > 0
        ? `Câu vẫn chứa bẫy nhận thức: ${detectedTraps.slice(0, 2).join(", ")}. Hãy thử viết lại như lời khuyên dịu dàng dành cho một người bạn thân.`
        : "Thử tránh các yêu cầu tuyệt đối và viết một câu thừa nhận thực tế nhẹ nhàng hơn (ví dụ dùng 'có thể', 'tạm thời', 'bình thường').",
  };
}
