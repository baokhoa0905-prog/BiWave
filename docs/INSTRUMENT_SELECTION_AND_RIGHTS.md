# Lựa chọn công cụ đánh giá và quyền sử dụng — BiWave V1.2.2

## 1. Quyết định đo lường

BiWave không nhúng PSQI trong V1.2.2. Không có công cụ nào chỉ vì cùng hỏi về tháng vừa qua thì có thể được xem là tương đương PSQI. Cần phân biệt construct:

- PSQI: chất lượng giấc ngủ và các thành phần liên quan trong một tháng.
- SCI-8: triệu chứng liên quan đến mất ngủ, chất lượng ngủ cảm nhận, ảnh hưởng ban ngày, tần suất và thời gian kéo dài vấn đề.
- MOS Sleep-R: thang kết quả tự báo cáo đa miền với bản tiêu chuẩn hồi tưởng 4 tuần.
- BMSEP-12: bộ câu hỏi mới do BiWave xây dựng, chưa kiểm định.

Vì cần có một công cụ hoạt động ngay trong prototype với khung thời gian theo tháng, V1.2.2 tích hợp SCI-8 dưới dạng **bản dịch làm việc tiếng Việt, chưa được kiểm định**. SCI-8 không được giới thiệu là bản thay thế một-một của PSQI hoặc là thang đo chất lượng giấc ngủ đa chiều.

MOS Sleep-R vẫn được giữ trong registry như một ứng viên đa miền 4 tuần nếu nhóm muốn triển khai về sau sau khi hoàn tất license và quy trình bản dịch. Bản tiêu chuẩn có 12 mục, 6 miền và 2 chỉ số tổng hợp; thời gian hồi tưởng là 4 tuần. Bài báo kiểm định chủ yếu sử dụng mẫu người trưởng thành Hoa Kỳ. QualityMetric quản lý quyền sử dụng MOS Sleep-R; nghiên cứu học thuật có thể được xem xét cấp phép miễn phí qua quy trình đăng ký nhưng không tự động có hiệu lực.

## 2. SCI-8: phạm vi, recall period và giới hạn

SCI-8 được phát triển như công cụ sàng lọc triệu chứng mất ngủ, không phải thước đo tổng quát mọi rối loạn giấc ngủ. Trong bản gốc:

- Mục 1–4 hỏi về một đêm điển hình trong tháng vừa qua.
- Mục 5–7 hỏi mức độ ảnh hưởng của ngủ kém trong tháng vừa qua.
- Mục 8 hỏi thời gian vấn đề giấc ngủ đã kéo dài; các nhóm được giữ theo biểu mẫu SCI đối chiếu: không có vấn đề/<1 tháng, 1–2, 3–6, 7–12 tháng, >1 năm.
- Có 8 mục, mỗi mục được chấm 0–4; tổng điểm gốc 0–32, điểm cao hơn biểu thị trải nghiệm thuận lợi hơn.

Bài báo gốc báo cáo nghiên cứu phát triển/kiểm định với các mẫu lớn, nhưng điều đó **không xác nhận bản dịch BiWave**. Không áp dụng cut-off, phân loại hoặc kết luận của SCI gốc cho bản dịch đang dùng.

### Bản dịch trong ứng dụng

- Tên hiển thị: `SCI-8 · Chỉ báo Tình trạng Giấc ngủ — bản dịch làm việc tiếng Việt của BiWave`.
- Phiên bản: `0.2.0-working-translation`.
- Mục tiêu hiện tại: kiểm tra kỹ thuật, rà soát ngôn ngữ chuyên môn và cognitive debriefing sau khi có phê duyệt nghiên cứu phù hợp.
- Mọi mục có `description` bắt đầu bằng dấu `*` để giải thích phạm vi câu hỏi; description là nội dung giải thích của BiWave, không phải câu hỏi thuộc bản gốc.
- Giao diện chỉ lưu điểm thô; không hiển thị cut-off 16, không chuyển thành chẩn đoán, không đề xuất điều trị.
- Không tuyên bố bản dịch đã được tác giả/chủ sở hữu xác nhận.
- Bằng chứng phát triển ban đầu chủ yếu từ mẫu người trưởng thành; không mặc định áp dụng cho người dưới 18 tuổi.

## 3. Attribution và giấy phép SCI

Bài báo gốc: Espie CA, Kyle SD, Hames P, Gardani M, Fleming L, Cape J. *The Sleep Condition Indicator: a clinical screening tool to evaluate insomnia disorder.* BMJ Open. 2014;4:e004183. DOI: 10.1136/bmjopen-2013-004183.

Phần công cụ SCI được ghi nhận là bản quyền của Sleepio Limited và được cấp phép dùng phi thương mại có ghi công theo Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). Bài báo gốc cũng có thông tin license mở riêng. BiWave phải:

1. Chỉ dùng trong bối cảnh phi thương mại đáp ứng điều kiện NC.
2. Giữ attribution đầy đủ tới tác giả, bài báo và chủ sở hữu công cụ.
3. Ghi rõ đây là bản dịch làm việc/adaptation tiếng Việt của BiWave, không phải bản dịch được chủ sở hữu chứng thực.
4. Liên kết tới license CC BY-NC 4.0.
5. Không áp thêm điều kiện hạn chế không tương thích với license lên nội dung SCI được cấp phép.
6. Xác minh điều kiện giấy phép và phạm vi sử dụng lại trước khi chuyển app sang mục đích thương mại hoặc phân phối theo mô hình khác.

License tham khảo: https://creativecommons.org/licenses/by-nc/4.0/ . Việc tích hợp hiện tại không phải tư vấn pháp lý; nếu có thay đổi mục đích/phân phối, cần xác nhận với rights holder.

## 4. MOS Sleep-R: ứng viên đa miền 4 tuần, chưa bật

Yarlas A, White MK, St Pierre DG, Bjorner JB. *The development and validation of a revised version of the Medical Outcomes Study Sleep Scale (MOS Sleep-R).* J Patient Rep Outcomes. 2021;5:40. doi:10.1186/s41687-021-00311-3.

Bản tiêu chuẩn có 12 mục, 6 miền và 2 chỉ số tổng hợp, recall period 4 tuần. Không có câu hỏi, scoring assets, norm hoặc diễn giải MOS Sleep-R trong source hiện tại. Trước khi kích hoạt, nhóm cần xác nhận bằng văn bản:

- quyền hiển thị/quản trị điện tử;
- quyền lưu, xuất và phân tích phản hồi;
- đúng phiên bản 4 tuần;
- quyền scoring, indices, norms và interpretation materials;
- quyền dịch/adapt tiếng Việt và quy trình linguistic validation;
- độ tuổi/quần thể được cấp phép và được hỗ trợ bởi bằng chứng;
- yêu cầu attribution, branding, thời hạn và phạm vi triển khai.

Không dùng MOS Sleep-R như “PSQI phiên bản khác” hoặc áp dụng cut-off PSQI cho MOS Sleep-R.

## 5. BMSEP-12: bộ câu hỏi mới của BiWave

BMSEP-12 là nội dung mới do BiWave soạn, hồi tưởng 28 ngày, 12 mục, 3 miền nội dung dự kiến. BMSEP-12 không phải bản dịch, phiên bản rút gọn hoặc adaptation của PSQI, SCI-8, MOS Sleep-R, ISI hay công cụ khác.

Điểm thô chỉ mô tả tần suất tự báo cáo trong bộ câu hỏi pilot. Không có norm, cut-off, mức độ lâm sàng hoặc diễn giải điều trị. Chưa có bằng chứng giá trị nội dung/cấu trúc/độ tin cậy/độ giá trị.

## 6. Nguyên tắc lựa chọn và diễn giải

- SCI-8 working translation là công cụ theo hướng triệu chứng mất ngủ; không tương đương PSQI.
- MOS Sleep-R là lựa chọn đa miền hơn, nhưng bị khóa chờ license.
- BMSEP-12 là bộ câu hỏi mới để phát triển instrument, không phải thang chuẩn.
- Sleep Diary là ghi nhận theo đêm, không tự động trở thành CSD chính thức.
- EMA/Somatic Map là module BiWave phát triển, không phải KSS hoặc thang đo lâm sàng.
- Tất cả điểm số phải lưu instrument ID, version, thời điểm, recall period và trạng thái hoàn thành.
