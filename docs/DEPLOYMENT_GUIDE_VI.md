# Hướng dẫn GitHub + Vercel cho người mới (BiWave V1.2.2)

## Trước khi bắt đầu

- Cài Node.js 22 LTS: https://nodejs.org/
- Tải GitHub Desktop: https://desktop.github.com/
- Có tài khoản GitHub và Vercel.
- Tải file ZIP `BiWave_Sleep_Toolkit_V1_2_2_GitHub_Vercel.zip` và giải nén.

## A. Chạy thử trên máy tính trước

1. Mở thư mục đã giải nén `biwave-sleep-toolkit`.
2. Kiểm tra thấy các mục `package.json`, `src`, `public`, `docs`, `tests` ở cùng cấp.
3. Mở PowerShell trong thư mục đó. Trong File Explorer, mở thư mục, nhấp thanh địa chỉ, gõ `powershell` rồi Enter.
4. Chạy lần lượt:

```powershell
node -v
npm -v
npm install
npm run typecheck
npm test
npm run dev
```

5. Khi terminal hiển thị địa chỉ local, mở `http://localhost:3000` trên Chrome.
6. Thử Dashboard, thêm một bản ghi nhật ký giả, vào Report xem kết quả, vào Settings xuất JSON, mở Virtual để kiểm tra WebGL.
7. Sau khi `npm install` thành công, project sẽ tạo `package-lock.json`. Hãy giữ file này và đưa nó lên GitHub cùng source code để khóa phiên bản dependency cho các lần cài đặt sau.
8. Trước khi upload, chạy thêm `npm run build`. Chỉ coi bản local đã được kiểm tra production khi lệnh này hoàn tất thành công.

Nếu `npm install` báo lỗi, giữ nguyên toàn bộ thông báo đầu tiên và không chạy `npm audit fix --force` theo phản xạ. Gửi log lỗi để kiểm tra đúng package hoặc môi trường.

## B. Tạo repository GitHub mới (khuyên dùng)

1. Mở https://github.com/new.
2. Đặt tên repository, ví dụ `BiWave-Sleep-Toolkit`.
3. Chọn Private trong giai đoạn phát triển.
4. Không chọn tạo README, .gitignore hoặc license sẵn nếu bạn định đẩy cả bộ file đã có.
5. Nhấn Create repository.

## C. Đưa cả cấu trúc thư mục lên GitHub bằng GitHub Desktop

1. Mở GitHub Desktop và đăng nhập GitHub.
2. Chọn File → Clone repository → GitHub.com.
3. Chọn repository mới tạo, chọn thư mục local, nhấn Clone.
4. Trong GitHub Desktop chọn Repository → Show in Explorer.
5. Mở thư mục ZIP giải nén `biwave-sleep-toolkit` ở cửa sổ khác.
6. Copy toàn bộ **nội dung bên trong** `biwave-sleep-toolkit` (Ctrl+A, Ctrl+C), rồi paste vào thư mục repository đã Clone.
7. Không copy thư mục cha `biwave-sleep-toolkit` thành một thư mục con lồng thêm lần nữa.
8. Không xóa thư mục ẩn `.git` của repository.
9. Kiểm tra thư mục repository có `package.json`, `src`, `public`, `docs`, `tests` trực tiếp ở cấp cao nhất.
10. Mở GitHub Desktop → Changes. Summary: `Initial BiWave Sleep Toolkit V1` → Commit to main → Push origin.

Sau khi Push, mở GitHub repository trên trình duyệt. Trang gốc phải thấy `package.json`, `src/`, `public/`, `docs/`, `tests/`.

## D. Kết nối Vercel

1. Mở https://vercel.com/dashboard.
2. Chọn Add New → Project.
3. Import repository `BiWave-Sleep-Toolkit`.
4. Framework Preset: Next.js.
5. Root Directory: `./`.
6. Install Command: `npm install`.
7. Build Command: `npm run build`.
8. Output Directory: để mặc định.
9. Node.js: dùng 22.x nếu có tùy chọn.
10. Environment Variables: V1 không cần API key nào. Không nhập Gemini, Pinecone hoặc Supabase.
11. Nhấn Deploy.

Vercel tích hợp Git có thể tự tạo deployment cho mỗi lần push; nhánh production mặc định thường là `main`. Nếu bạn thay đổi environment variable sau này, thay đổi có hiệu lực cho deployment mới, không sửa deployment cũ.

## E. Kiểm tra deployment

Sau khi Vercel báo Ready:

- Mở URL production.
- Mở `/api/health`, mong đợi JSON có `status: "ok"` và `externalServicesRequired: false`.
- Kiểm tra Dashboard.
- Thêm nhật ký giả và xem chỉ số.
- Kiểm tra SCI-8 hiển thị “Bản dịch làm việc · chưa kiểm định”, chỉ có điểm thô 0–32, không có cut-off hoặc thông báo chẩn đoán; kiểm tra mục 8 có các nhóm 1–2, 3–6, 7–12 tháng.
- Kiểm tra phần attribution SCI-8 và link CC BY-NC 4.0 hiển thị đúng; chỉ dùng cho mục đích phi thương mại có ghi công.
- Kiểm tra BMSEP-12 hiển thị trạng thái “Pilot · chưa kiểm định”, không có cut-off hoặc thông báo chẩn đoán.
- Kiểm tra MOS Sleep-R hiển thị là ứng viên chuẩn hóa 4 tuần đang chờ license; không có câu hỏi chính thức trong source cho tới khi có chấp thuận.
- Mở từng không gian 3D.
- Kiểm tra Settings → export JSON → import lại file.
- Thử nút In / PDF trong Sleep Profile.

## F. Cập nhật code về sau

1. Sửa file local bằng VS Code hoặc editor khác.
2. Chạy `npm run typecheck`, `npm test`, `npm run build`.
3. Mở GitHub Desktop → xem Changes.
4. Commit với thông điệp rõ ràng, ví dụ `Add 24h sleep clock interaction`.
5. Push origin.
6. Vercel tự tạo Preview hoặc Production tùy branch.
7. Chỉ đưa thay đổi từ branch thử nghiệm vào `main` sau khi kiểm tra.

## G. Lỗi thường gặp

- `Couldn't find app or pages`: bạn upload sai cấp thư mục; `package.json` và `src/app` cần nằm tại root.
- `Module not found`: kiểm tra tên file, chữ hoa/thường và việc copy đủ `src/`.
- `WebGL context unavailable`: thử Chrome desktop và cập nhật driver; các module khác vẫn chạy.
- `localStorage` trống: dữ liệu lưu theo trình duyệt/profile; đổi trình duyệt hoặc thiết bị sẽ không tự đồng bộ.
- Vercel build fail: mở Build Logs, lấy lỗi đầu tiên có liên quan đến source; đừng sửa nhiều file cùng lúc.

## H. Trước khi dùng cho nghiên cứu

Không dùng dữ liệu người thật hoặc mời người khác thử app để lấy dữ liệu nghiên cứu trước khi Adult Sponsor/IRB/SRC xác định yêu cầu và phê duyệt. ISEF 2027 coi survey, questionnaire và kiểm thử prototype/app với người khác là các hoạt động có thể thuộc nghiên cứu có người tham gia. Nếu có người dưới 18 tuổi, quy định 2027 nêu rõ yêu cầu assent và parental permission bằng văn bản. Xem `docs/ISEF_READINESS.md`.
