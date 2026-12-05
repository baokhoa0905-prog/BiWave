# Kế hoạch kiểm định tâm trắc học BMSEP-12 và bản dịch SCI-8

## 1. Mục tiêu

Tách hai mục tiêu nghiên cứu:

1. Phát triển và kiểm định BMSEP-12, một bộ câu hỏi mới do BiWave xây dựng.
2. Thẩm định bản dịch làm việc tiếng Việt của SCI-8, một công cụ gốc đã có bằng chứng ở ngôn ngữ/quần thể khác nhưng bản dịch BiWave chưa được kiểm định.

Không gộp hai công cụ vào cùng một điểm tổng. BMSEP-12 có ba miền nội dung giả định; SCI-8 có cấu trúc và khóa chấm riêng của công cụ gốc. Mỗi instrument/version cần một protocol và báo cáo đặc tính đo lường riêng.

## 2. Các giai đoạn cần tách biệt

### Giai đoạn A — Content validity và khả năng hiểu

Đối với SCI-8-VI, quy trình cần bao gồm forward translation, reconciliation, back translation độc lập, hội đồng chuyên gia, cognitive interviewing, ghi nhận mọi thay đổi và xin ý kiến rights holder khi cần. Giấy phép CC BY-NC cho phép tái sử dụng phi thương mại có ghi công theo điều kiện, nhưng không làm bản dịch tự động được xác nhận hoặc có giá trị đo lường. Giữ mapping item/response/scoring của bản gốc; không sửa cấu trúc chỉ để câu tiếng Việt “dễ hơn” mà không ghi nhận adaptation.

- Lập bảng đặc tả cấu trúc và định nghĩa từng miền.
- Mời chuyên gia độc lập xem xét tính liên quan, độ rõ ràng, tính đầy đủ và sự trùng lặp.
- Ghi nhận đánh giá định tính và chỉ số content-validity đã được xác định trước trong protocol.
- Cognitive debriefing theo vòng lặp có kiểm soát để kiểm tra cách người đọc hiểu từ ngữ, recall period và phương án trả lời.
- Đóng băng phiên bản item trước khi triển khai nghiên cứu định lượng.

### Giai đoạn B — Feasibility / usability pilot

- Chỉ thực hiện sau khi SRC/IRB hoặc đơn vị có thẩm quyền xác định yêu cầu và chấp thuận trước.
- Đánh giá thời gian hoàn thành, tỷ lệ bỏ dở, câu trả lời thiếu, lỗi giao diện, mức độ dễ hiểu.
- Không tuyên bố độ tin cậy/độ giá trị chỉ từ usability pilot.

### Giai đoạn C — Reliability

- Cronbach's alpha chỉ tính cho nhóm mục được giả định cùng phản ánh một cấu trúc và sau khi có căn cứ về cấu trúc đó.
- Không mặc định tính một alpha chung cho cả 12 mục vì ba miền nội dung khác nhau.
- Với các mục ordinal 5 mức, Pearson-based alpha trong code chỉ là phép tính khám phá. Phân tích chính nên cân nhắc ma trận polychoric, ordinal alpha và McDonald's omega phù hợp dữ liệu ordinal.
- Báo cáo số mẫu complete-case, cách xử lý thiếu, khoảng tin cậy nếu phương pháp cho phép, phân phối mục và corrected item-total/item-rest correlations.
- Alpha không chứng minh tính đơn hướng, tính giá trị nội dung, tiêu chuẩn chẩn đoán hoặc khả năng dự báo.

### Giai đoạn D — Structural validity

- Xác định trước mô hình ba miền dự kiến.
- EFA chỉ dùng để khám phá khi cấu trúc chưa được xác lập; CFA dùng để kiểm tra mô hình đã định trước trên dữ liệu phù hợp.
- Với item ordinal, xem xét estimator phù hợp (ví dụ WLSMV) và ma trận tương quan polychoric.
- Cỡ mẫu không ấn định theo một con số tiện tay như N=60–100; cần biện minh bằng độ phức tạp mô hình, số mục, phân phối đáp án, estimator và phân tích power/simulation.
- Nếu dùng cùng một mẫu để khám phá và xác nhận, phải thừa nhận nguy cơ overfitting; ưu tiên mẫu xác nhận độc lập khi khả thi.

### Giai đoạn E — Construct / convergent / discriminant validity

- Đặt giả thuyết trước về chiều và cường độ tương quan với diary metrics và công cụ đã được cấp phép.
- Không dùng tương quan đơn thuần để tuyên bố tương đương với PSQI/MOS/SCI.
- Nếu so sánh hai phương thức đo cùng một cấu trúc, chọn thống kê agreement phù hợp (ICC/weighted kappa/Bland–Altman tùy loại dữ liệu và thiết kế), không chỉ dùng Pearson r.
- Test–retest cần định nghĩa khoảng cách thời gian phù hợp và đánh giá khả năng thay đổi thực sự của giấc ngủ trong khoảng đó.

### Giai đoạn F — Invariance / responsiveness / external validity

Chỉ thực hiện khi câu hỏi nghiên cứu và cỡ mẫu hỗ trợ: measurement invariance theo nhóm tuổi/ngôn ngữ/giới hoặc các nhóm liên quan; responsiveness; đối chiếu với đánh giá chuyên môn hoặc tiêu chuẩn ngoài. Không tuyên bố công cụ có thể chẩn đoán nếu chưa có study phù hợp.

## 3. Mã phân tích đi kèm

`src/features/assessments/research/cronbach-alpha.ts` cung cấp Pearson-based alpha khám phá với listwise complete cases và kiểm tra giá trị đầu vào. `bmsep-reliability.ts` tính riêng theo ba miền BMSEP-12. `sci8-reliability.ts` cung cấp alpha khám phá riêng cho 8 mục SCI-8-VI khi protocol xác định trước phép phân tích; không tự động chạy trong giao diện người dùng. `item-analysis.ts` cung cấp thống kê phân bố lựa chọn, missingness, trung bình/SD theo item và corrected item-rest Pearson correlations trên complete cases. Các hàm không tự đặt ngưỡng pass/fail và không phân loại công cụ đạt chuẩn.

Đối với dữ liệu 5 mức ordinal, cần phân tích bổ sung bằng phần mềm thống kê có hỗ trợ polychoric/ordinal reliability, factor analysis phù hợp và confidence intervals. Không lấy một alpha duy nhất để kết luận “thang đo đã chuẩn hóa”.

## 4. Phân biệt hai luồng kiểm định

**BMSEP-12:** content validity và dimensionality là trọng tâm đầu tiên vì đây là instrument mới.

**SCI-8-VI:** trước hết phải chứng minh equivalence về ngôn ngữ/nội dung với bản SCI gốc; sau đó mới kiểm tra structural validity, internal consistency, test–retest và validity trên quần thể mục tiêu. Không áp dụng cut-off gốc trong bản dịch làm việc chưa kiểm định. Bằng chứng của SCI gốc không được chuyển thẳng sang SCI-8-VI.

Với cả hai, Cronbach alpha không phải tiêu chí duy nhất. Cần xem item distribution, missingness, dimensionality, corrected item-total/item-rest relationships, confidence intervals và phương pháp ordinal phù hợp.

## 5. Quản trị nghiên cứu

- Protocol, consent/assent, parental permission khi áp dụng, data minimization, privacy plan và data retention phải được chấp thuận trước thu thập.
- Không thu thập hồ sơ nhận diện, thông tin bệnh lý thật hoặc dữ liệu nhạy cảm trên phiên bản demo công khai.
- Với cuộc thi ISEF, kiểm tra quy định SRC/IRB hiện hành, trường hợp cần phê duyệt trước và quy định nghiên cứu với người chưa thành niên.
- Công khai rằng BMSEP-12 là công cụ do nhóm phát triển, mô tả các thay đổi phiên bản và giới hạn.
