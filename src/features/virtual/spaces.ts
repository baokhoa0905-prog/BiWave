export const VIRTUAL_SPACES = [
  {
    id: "stimulus-room",
    title: "Stimulus Control Room",
    localTitle: "Phòng Quan sát Môi trường Ngủ",
    mood: "Nhận diện môi trường",
    description: "Khám phá các tín hiệu môi trường có thể ảnh hưởng đến trải nghiệm trước giờ ngủ.",
    objects: [
      { id: "screen", label: "Màn hình", detail: "Quan sát ánh sáng, nội dung và thời điểm sử dụng thiết bị.", action: "Thử chọn một khoảng nghỉ màn hình phù hợp với lịch sinh hoạt." },
      { id: "clock", label: "Đồng hồ", detail: "Việc liên tục kiểm tra giờ có thể làm tăng cảm giác áp lực ở một số người.", action: "Thử đặt đồng hồ ngoài tầm nhìn trực tiếp khi nghỉ ngơi." },
      { id: "desk", label: "Bàn làm việc", detail: "Không gian ngủ đôi khi được dùng cho nhiều hoạt động khác nhau.", action: "Quan sát cách phân tách không gian nghỉ và học/làm." },
      { id: "lamp", label: "Đèn ngủ", detail: "Ánh sáng và cảm giác dễ chịu phụ thuộc vào nhu cầu từng người.", action: "Thử điều chỉnh mức sáng theo sự thoải mái, không có ngưỡng bắt buộc." },
    ],
  },
  {
    id: "liminal-chamber",
    title: "Liminal Down-Regulation Chamber",
    localTitle: "Không gian Chuyển tiếp Tĩnh lặng",
    mood: "Thư giãn và cảm nhận",
    description: "Một không gian chuyển tiếp yên tĩnh để quan sát cảm giác và thực hành thư giãn nhẹ nhàng.",
    objects: [
      { id: "water", label: "Mặt nước", detail: "Quan sát chuyển động chậm trên bề mặt nước.", action: "Chọn một chi tiết trong không gian để tập trung chú ý." },
      { id: "light", label: "Ánh sáng bình minh", detail: "Ánh sáng môi trường thay đổi theo thời gian trong ngày.", action: "Điều chỉnh sắc độ theo sở thích, không xem đây là điều trị nhịp sinh học." },
      { id: "breath", label: "Nhịp thở tự nhiên", detail: "Không cần ép nhịp thở hay cố đạt một tần số sinh lý.", action: "Nếu dễ chịu, quan sát vài nhịp thở tự nhiên rồi dừng khi muốn." },
    ],
  },
  {
    id: "cognitive-observatory",
    title: "Cognitive Reframing Observatory",
    localTitle: "Đài Quan sát Suy nghĩ",
    mood: "Tự phản tư",
    description: "Khám phá các suy nghĩ về giấc ngủ bằng câu hỏi mở và cách diễn đạt cân bằng.",
    objects: [
      { id: "thought", label: "Suy nghĩ", detail: "Viết ra một suy nghĩ về giấc ngủ đang chiếm nhiều sự chú ý.", action: "Tách suy nghĩ khỏi sự thật đã được kiểm chứng." },
      { id: "evidence", label: "Bằng chứng", detail: "Nhìn lại điều gì ủng hộ hoặc chưa ủng hộ suy nghĩ ban đầu.", action: "Tìm một dữ kiện khác mà bạn có thể đang bỏ qua." },
      { id: "balance", label: "Góc nhìn cân bằng", detail: "Một cách diễn đạt trung tính có thể giúp giảm suy nghĩ tuyệt đối hóa.", action: "Viết lại bằng ngôn ngữ thực tế và dịu hơn." },
    ],
  },
] as const;
