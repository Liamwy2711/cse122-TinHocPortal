# TinHocPortal

**BTL-20 — Hệ thống hỗ trợ giảng dạy và học tập môn Tin học đại cương**
Học phần: **Phát triển ứng dụng Web cơ bản (CSE122)**

## Giới thiệu

TinHocPortal là nguyên mẫu web frontend nhiều vai trò dành cho môn Tin học đại cương. Hệ thống hướng tới việc giúp sinh viên học lý thuyết, luyện thao tác phần mềm theo từng bước, tự kiểm tra kiến thức và theo dõi kết quả. Giảng viên có thể chuẩn bị bài giảng, bài thực hành, đề kiểm tra và xem bài nộp; quản trị viên quản lý tài khoản và cấu hình chương trình học.

Đề tài xuất phát từ việc trình độ tin học của sinh viên không đồng đều, tài liệu thực hành thường rời rạc và hướng dẫn bằng slide tĩnh khó giúp người học nhớ vị trí nút lệnh cũng như thứ tự thao tác.

## Mục tiêu

- Xây dựng giao diện và luồng sử dụng rõ ràng cho Khách, Sinh viên, Giảng viên và Quản trị viên.
- Mô phỏng thao tác Word, Excel và PowerPoint bằng hướng dẫn trực quan theo từng bước.
- Thể hiện các trạng thái nghiệp vụ như tạo, xem, sửa, nộp, chấm, lưu trữ hoặc vô hiệu hóa.
- Dùng JavaScript/DOM cho tương tác, tìm kiếm, lọc và kiểm tra hợp lệ biểu mẫu.
- Tổ chức dữ liệu prototype bằng JSON, LocalStorage hoặc mock API; lựa chọn cụ thể sẽ được nhóm xác nhận.
- Bảo đảm giao diện responsive và quản lý công việc qua Git/GitHub, PR và video OBS giảng giải.

## Công nghệ dự kiến

- **Frontend:** HTML ngữ nghĩa, CSS responsive và JavaScript/DOM.
- **Dữ liệu prototype:** `db.json`, LocalStorage, JSON Server hoặc MockAPI; chưa chốt một phương án duy nhất.
- **Thiết kế:** Figma hoặc Canva. Đường dẫn: `[CẦN BỔ SUNG]`.
- **Quản lý mã nguồn:** Git và GitHub theo nhánh `main`, `dev`, `feature/*` và quy trình PR.
- **Minh chứng:** OBS cho video giải thích và thao tác lại sản phẩm.
- **AI:** tùy chọn mở rộng, không phải chức năng bắt buộc của MVP.

## Chạy backend OpenAI cục bộ

Backend dùng Node.js 20.6 trở lên và OpenAI Responses API. API key chỉ được đọc từ biến môi trường phía máy chủ, không đặt trong mã trình duyệt.

1. Sao chép `.env.example` thành `.env`.
2. Điền API key OpenAI của bạn vào `OPENAI_API_KEY` trong `.env`. Không commit hoặc chia sẻ tệp này.
3. Chạy `node --env-file=.env server.mjs`.
4. Mở `http://127.0.0.1:3000` trong trình duyệt.

Có thể đổi model bằng biến `OPENAI_MODEL` trong `.env`. Giá trị mặc định là `gpt-6-luna`. Tệp `.env` được Git bỏ qua; `.env.example` chỉ chứa giá trị mẫu.

## Phạm vi chức năng

### Khách

- Xem tổng quan chương trình Tin học đại cương.
- Xem trước một bài thực hành phần mềm mẫu.
- Gửi góp ý về chủ đề hoặc học liệu cần bổ sung.

### Sinh viên

- Xem bảng điều khiển, tiến độ và điểm theo chương.
- Học bài giảng theo chương.
- Làm bài thực hành phần mềm mô phỏng từng bước.
- Làm trắc nghiệm theo chủ đề và xem giải thích.
- Nộp bài thực hành, xem kết quả và nhận xét.

### Giảng viên

- Xem tổng quan lớp, chương và bài thực hành.
- Tạo, xem, sửa hoặc lưu trữ bài thực hành phần mềm.
- Soạn bài giảng và hướng dẫn thao tác.
- Chấm bài, gửi phản hồi và xem phân tích năng lực lớp.

### Quản trị viên

- Xem bảng điều khiển quản trị.
- Quản lý tài khoản và phân quyền.
- Cấu hình chương trình học và danh mục phần mềm.

Giao diện dùng chung như đăng nhập, đăng ký, hồ sơ cá nhân, cài đặt, thông báo và trang lỗi sẽ được đưa vào bảng kiểm kê màn hình khi nhóm chốt luồng nghiệp vụ.

## Cách truyền đạt kiến thức

1. **Mô phỏng thao tác phần mềm:** hướng dẫn vị trí menu, tick từng bước và kiểm tra kết quả.
2. **Hoạt ảnh hướng dẫn:** phóng to vùng menu và hiển thị phím tắt liên quan.
3. **Trắc nghiệm có giải thích:** củng cố kiến thức và giải thích đáp án sai.
4. **Sơ đồ chương trình học:** giúp người học thấy các chủ đề đã học và còn lại.

## Nhóm và phân công

Nhóm gồm **3 sinh viên**.

<!-- Phần phân công thành viên để nhóm bổ sung sau. -->
