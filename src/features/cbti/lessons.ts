export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  objective: string;
  sections: { heading: string; body: string; prompt?: string }[];
  safetyNote: string;
}

export const CBTI_LESSONS: Lesson[] = [
  {
    id: "sleep-basics",
    title: "Hiểu về giấc ngủ",
    subtitle: "Kiến thức nền về nhu cầu ngủ, áp lực ngủ và nhịp sinh học.",
    duration: "5–7 phút",
    objective: "Phân biệt nhu cầu ngủ, thời điểm sinh học và trải nghiệm ngủ chủ quan.",
    sections: [
      { heading: "Giấc ngủ là một quá trình sinh học", body: "Giấc ngủ chịu ảnh hưởng của nhiều hệ thống, trong đó có áp lực ngủ tích lũy khi thức và đồng hồ sinh học điều phối thời điểm cơ thể có xu hướng ngủ hoặc tỉnh. Hai yếu tố này tương tác với lịch sinh hoạt, ánh sáng, môi trường và sức khỏe tổng thể." },
      { heading: "Không có một con số duy nhất phù hợp với tất cả", body: "Nhu cầu ngủ thay đổi theo độ tuổi, cá nhân và hoàn cảnh. Một đêm ngủ không như mong đợi không đủ để kết luận một người mắc rối loạn giấc ngủ." },
      { heading: "Quan sát thay vì tự kết luận", body: "Nhật ký ngủ giúp ghi nhận các mốc thời gian và bối cảnh. Dữ liệu tự báo cáo hữu ích để quan sát xu hướng, nhưng không thay thế phép đo chuyên môn như đa ký giấc ngủ." },
    ],
    safetyNote: "Nội dung giáo dục, không phải tư vấn hay điều trị cá nhân.",
  },
  {
    id: "stimulus-control",
    title: "Môi trường và liên kết giường ngủ",
    subtitle: "Tìm hiểu nguyên tắc kiểm soát kích thích trong CBT-I.",
    duration: "6 phút",
    objective: "Nhận biết cách môi trường và thói quen có thể liên quan đến trạng thái tỉnh táo trước giờ ngủ.",
    sections: [
      { heading: "Tín hiệu môi trường", body: "Ánh sáng, tiếng ồn, hoạt động trên màn hình và việc sử dụng không gian ngủ cho nhiều mục đích có thể ảnh hưởng đến trải nghiệm trước khi ngủ. Không có một thay đổi môi trường đơn lẻ phù hợp với tất cả mọi người." },
      { heading: "Nguyên tắc kiểm soát kích thích", body: "Trong CBT-I chuyên môn, kiểm soát kích thích hướng tới việc củng cố mối liên hệ giữa giường và giấc ngủ, đồng thời giảm các hoạt động khiến người dùng tỉnh táo kéo dài trên giường. Việc áp dụng cụ thể cần được cá nhân hóa bởi người có chuyên môn." },
      { heading: "Bài tập quan sát", body: "Hãy chọn một yếu tố môi trường bạn muốn quan sát trong vài ngày tới. Ghi nhận điều gì dễ thay đổi và điều gì nằm ngoài khả năng kiểm soát của bạn.", prompt: "Một thay đổi nhỏ, an toàn trong môi trường ngủ mà tôi muốn quan sát là…" },
    ],
    safetyNote: "Mô-đun này giải thích nguyên tắc; không đưa ra lịch điều trị hay chỉ định thức dậy/ra khỏi giường theo bộ đếm thời gian.",
  },
  {
    id: "cognitive-reflection",
    title: "Suy nghĩ và giấc ngủ",
    subtitle: "Nhận diện suy nghĩ áp lực và thử nhìn chúng từ góc độ cân bằng.",
    duration: "7 phút",
    objective: "Thực hành tự phản tư bằng câu hỏi gợi mở, không gán nhãn bệnh lý.",
    sections: [
      { heading: "Suy nghĩ có thể làm trải nghiệm căng thẳng hơn", body: "Khi lo lắng về việc phải ngủ ngay hoặc về hậu quả của một đêm ngủ kém, mức độ căng thẳng chủ quan có thể tăng. Việc nhận diện suy nghĩ là bước quan sát, không phải bằng chứng cho một chẩn đoán." },
      { heading: "Ba câu hỏi gợi mở", body: "Điều gì khiến tôi tin suy nghĩ này? Có thông tin nào tôi chưa tính đến? Có cách diễn đạt nào trung tính và thực tế hơn không?" },
      { heading: "Viết lại theo cách cân bằng", body: "Mục tiêu không phải ép bản thân suy nghĩ tích cực, mà là tạo một cách nhìn có nhiều dữ kiện hơn.", prompt: "Suy nghĩ ban đầu… / Bằng chứng tôi đang có… / Một cách nhìn cân bằng hơn…" },
    ],
    safetyNote: "Không dùng bài tập này để xử lý khủng hoảng tâm lý; hãy tìm người lớn đáng tin cậy hoặc chuyên gia khi cần hỗ trợ.",
  },
  {
    id: "sleep-scheduling",
    title: "Lịch ngủ và áp lực ngủ",
    subtitle: "Tìm hiểu vì sao các chương trình CBT-I có thể xem xét thời gian ngủ dưới giám sát chuyên môn.",
    duration: "6 phút",
    objective: "Phân biệt kiến thức về lịch ngủ với chỉ định điều trị cá nhân.",
    sections: [
      { heading: "Lịch ngủ là một phần của bối cảnh", body: "Giờ học/làm, lịch sinh hoạt, nhu cầu ngủ theo độ tuổi và nhịp sinh học đều ảnh hưởng đến cơ hội ngủ. Nhật ký có thể giúp quan sát sự thay đổi qua thời gian." },
      { heading: "Điều chỉnh thời gian ngủ trong CBT-I", body: "Một số chương trình CBT-I chuyên môn có thành phần điều chỉnh thời gian ngủ. Đây không phải phép tính đơn giản để một ứng dụng tự động kê lịch. Việc áp dụng cần đánh giá chuyên môn, theo dõi đáp ứng và xem xét các yếu tố an toàn." },
      { heading: "Bài tập quan sát lịch sinh hoạt", body: "Hãy quan sát những mốc cố định trong ngày của bạn và ghi nhận điều gì hỗ trợ hoặc cản trở cơ hội ngủ. Không tự giảm thời gian ngủ dựa trên biểu đồ của ứng dụng.", prompt: "Một yếu tố trong lịch sinh hoạt tôi muốn hiểu rõ hơn là…" },
    ],
    safetyNote: "BiWave V1 không tạo cửa sổ ngủ, không khuyến nghị hạn chế thời gian ngủ và không tự động điều chỉnh lịch ngủ.",
  },
  {
    id: "relaxation",
    title: "Thư giãn và nhận biết cơ thể",
    subtitle: "Khám phá các bài tập thư giãn nhẹ nhàng và quyền dừng bất cứ lúc nào.",
    duration: "5 phút",
    objective: "Thực hành quan sát cảm giác cơ thể và nhịp thở ở mức thoải mái.",
    sections: [
      { heading: "Không cần ép nhịp thở", body: "Bạn có thể chú ý đến nhịp thở tự nhiên, cảm nhận bàn chân chạm sàn hoặc nhận biết âm thanh trong môi trường. Không cần cố hít thật sâu, nín thở hay đạt một tần số cụ thể." },
      { heading: "Thư giãn cơ nhẹ nhàng", body: "Có thể lần lượt chú ý đến vai, bàn tay, hàm và chân. Không cần siết cơ mạnh. Bỏ qua bất kỳ vùng nào gây đau hoặc khó chịu." },
      { heading: "Kết thúc bài tập", body: "Dừng lại nếu thấy chóng mặt, khó thở hoặc khó chịu. Bạn không cần hoàn thành bài tập để được xem là đã làm tốt." },
    ],
    safetyNote: "Bài tập thư giãn tự chọn, không phải điều trị. Người dùng có thể dừng bất kỳ lúc nào.",
  },
];
