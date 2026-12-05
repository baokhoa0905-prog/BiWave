export const SLEEP_HABIT_ITEMS = [
  { id: "schedule", prompt: "Giờ đi ngủ và thức dậy của bạn thay đổi nhiều giữa các ngày.", topic: "Tính đều đặn của lịch ngủ" },
  { id: "light", prompt: "Không gian ngủ có ánh sáng hoặc màn hình khiến bạn khó thư giãn.", topic: "Ánh sáng và thiết bị" },
  { id: "noise", prompt: "Âm thanh hoặc nhiệt độ trong phòng thường làm bạn khó chịu.", topic: "Môi trường ngủ" },
  { id: "caffeine", prompt: "Bạn thường dùng đồ uống có caffeine vào thời điểm gần giờ ngủ.", topic: "Caffeine" },
  { id: "winddown", prompt: "Bạn thường không có khoảng thời gian chuyển tiếp yên tĩnh trước khi ngủ.", topic: "Thói quen trước giờ ngủ" },
  { id: "worry", prompt: "Bạn thường mang việc học, công việc hoặc lo toan lên giường.", topic: "Hoạt động nhận thức" },
] as const;

export const RESPONSE_OPTIONS = [
  { value: 0, label: "Không đúng với tôi" },
  { value: 1, label: "Đôi khi đúng" },
  { value: 2, label: "Thường đúng" },
] as const;

export function summarizeOriginalChecklist(responses: Record<string, number>) {
  const answered = SLEEP_HABIT_ITEMS.filter((item) => Number.isInteger(responses[item.id]));
  const topics = answered
    .filter((item) => responses[item.id] > 0)
    .map((item) => item.topic);
  return {
    answered: answered.length,
    total: SLEEP_HABIT_ITEMS.length,
    topicsForReflection: topics,
    note: "Bảng tự phản ánh do BiWave thiết kế; chưa được kiểm định tâm trắc học, không phải công cụ chẩn đoán hoặc sàng lọc lâm sàng.",
  };
}
