# BMSEP-12 — Đặc tả phát triển bộ câu hỏi thử nghiệm

## 1. Định danh

- Tên: BiWave Monthly Sleep Experience Profile.
- Mã: `biwave-monthly-sleep-experience-profile`.
- Phiên bản: `0.1.0-pilot`.
- Recall period: 28 ngày liền trước ngày hoàn thành.
- Ngôn ngữ: tiếng Việt do BiWave soạn.
- Trạng thái: bộ câu hỏi nghiên cứu phát triển, chưa kiểm định.
- Mục đích hiện tại: thử nghiệm giao diện, khả năng hiểu câu hỏi và phát triển giả thuyết đo lường; chưa dùng sàng lọc/chẩn đoán/điều trị.

## 2. Blueprint nội dung

| Miền dự kiến | Mã miền | Số mục | Nội dung bao quát |
|---|---|---:|---|
| Bắt đầu và duy trì giấc ngủ | `sleep_initiation_continuity` | 4 | Khó bắt đầu ngủ, thức giấc, khó ngủ lại, thức sớm ngoài dự định |
| Cảm nhận chất lượng và hồi phục | `perceived_restoration` | 4 | Giấc ngủ chập chờn, thức dậy chưa hồi phục, cảm nhận thời lượng chưa đủ, không hài lòng chung |
| Ảnh hưởng hoạt động ban ngày | `daytime_function` | 4 | Buồn ngủ, mệt mỏi/thiếu năng lượng, khó tập trung, ảnh hưởng hoạt động |

Ba miền này là cấu trúc nội dung giả định để phát triển instrument, không phải cấu trúc nhân tố đã được chứng minh.

## 3. Thang phản hồi

Từng mục hỏi số ngày xảy ra trong 28 ngày qua:

| Mã | Phân nhóm tần suất |
|---:|---|
| 0 | 0 ngày |
| 1 | 1–3 ngày |
| 2 | 4–7 ngày |
| 3 | 8–14 ngày |
| 4 | 15–28 ngày |

Các nhóm có thứ tự nhưng khoảng cách giữa các nhóm không bằng nhau. Dữ liệu cần được xem như biến thứ bậc (ordinal), không tự chuyển thành số ngày trung bình.

## 4. Chấm điểm trong prototype

- Một domain chỉ có raw score khi đủ cả 4 mục trong domain.
- Tổng raw score chỉ có khi đủ 12 mục.
- Domain: 0–16; tổng: 0–48.
- Điểm cao hơn chỉ biểu thị tần suất báo cáo khó khăn cao hơn trong các mục BMSEP-12.
- Không có cut-off, phân loại nhẹ/vừa/nặng, T-score, percentile hoặc norm.
- Không impute mục thiếu.
- Không áp dụng điểm BMSEP-12 cho bất kỳ quyết định điều trị nào.

## 5. Nguyên tắc biên soạn câu tiếng Việt

1. Dùng một ý chính trong mỗi câu.
2. Tránh thuật ngữ không giải thích như WASO/SOL ở câu hỏi dành cho người dùng phổ thông.
3. Dùng cụm “khó bắt đầu giấc ngủ” thay vì từ quá khẩu ngữ hoặc mơ hồ.
4. Phân biệt “thức giấc giữa đêm” với “thức dậy cuối cùng vào buổi sáng”.
5. Dùng *description để làm rõ ranh giới của câu hỏi, không đưa thêm nội dung chấm điểm.
6. Không dùng câu hỏi dẫn dắt, không giả định người trả lời có bệnh hoặc đã được chẩn đoán.
7. Giữ nguyên item wording trong cùng một phiên bản; mọi sửa đổi phải tăng version và lưu lý do.

## 6. Thay đổi phiên bản

- Sửa chính tả không đổi nghĩa: ghi trong changelog và tăng patch.
- Thay đổi nghĩa, recall period, response options, item-domain mapping hoặc thêm/bớt item: tăng minor/major tùy mức độ và coi là phiên bản instrument mới cần đánh giá lại.
- Không gộp dữ liệu của hai phiên bản mà không ghi version.

## 7. Điều kiện trước nghiên cứu

- Expert review: chuyên gia y học giấc ngủ, tâm lý/tâm trắc học, phương pháp nghiên cứu và biên tập ngôn ngữ tiếng Việt.
- Content validity: đánh giá mức liên quan, rõ ràng, bao phủ cấu trúc; ghi rõ quy trình và tiêu chí trước khi xem dữ liệu.
- Cognitive debriefing: kiểm tra người tham gia hiểu câu hỏi và cách chọn tần suất như thế nào; không tự ý thay đổi câu giữa các đợt thu thập đã bắt đầu.
- Ethics/SRC/IRB: xin phê duyệt trước tuyển người tham gia hoặc thu thập phản hồi nghiên cứu; với người chưa thành niên cần assent/parental permission theo quy định áp dụng.
- Không quảng bá “đã xác nhận” trước khi có nghiên cứu kiểm định phù hợp.
