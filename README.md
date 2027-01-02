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

## Giáo trình và tài liệu tham khảo

Giáo trình hiện có 8 chương, 24 bài và 72 chủ đề học. Nội dung bao gồm nền tảng máy tính, hệ điều hành và quản lý tệp; Word, Excel, PowerPoint; Internet, mạng và cộng tác; an toàn thông tin; tư duy thuật toán; cùng quy trình dữ liệu và ứng dụng phổ thông. Mỗi chủ đề có bài giảng nhiều đoạn, ví dụ, lưu ý và hoạt động vận dụng; bài cuối về thuật toán có phân rã vấn đề, giả mã, lưu đồ, ca kiểm thử và gỡ lỗi. Nguồn đại học được liệt kê cuối trang **Danh sách chương** và tại [docs/references.md](docs/references.md); bài học được tổng hợp và diễn giải để học ngay trong hệ thống.

Phòng Lab được chia theo Word, Excel, PowerPoint và bài giảng viên giao. Có 12 nhiệm vụ ở ba cấp độ; ba bài cơ bản có vùng mô phỏng trực tiếp, các bài còn lại có bước làm, sản phẩm cần nộp và lỗi thường gặp.

## Chạy backend OpenAI cục bộ

Backend dùng Node.js 20.6 trở lên và OpenAI Responses API. API key chỉ được đọc từ biến môi trường phía máy chủ, không đặt trong mã trình duyệt.

1. Sao chép `.env.example` thành `.env`.
2. Điền API key OpenAI của bạn vào `OPENAI_API_KEY` trong `.env`. Không commit hoặc chia sẻ tệp này.
3. Chạy `node --env-file=.env server.mjs`.
4. Mở `http://127.0.0.1:3000` trong trình duyệt.

Có thể đổi model bằng biến `OPENAI_MODEL` trong `.env`. Giá trị mặc định là `gpt-6-luna`. Tệp `.env` được Git bỏ qua; `.env.example` chỉ chứa giá trị mẫu.

## Triển khai giao diện và backend cho nhiều người dùng

GitHub Pages chỉ host giao diện tĩnh. Backend OpenAI cần chạy trên một dịch vụ web riêng; trình duyệt của người dùng gọi backend đó, còn API key chỉ được lưu ở biến môi trường bí mật của backend.

### Backend trên Render

1. Push các file `server.mjs` và `render.yaml` lên GitHub.
2. Trong Render, tạo Blueprint từ repository này và chọn nhánh đã có backend. Blueprint tạo web service `tinhocportal-ai-api`; sau lần deploy đầu tiên, Render cấp URL `onrender.com`.
3. Khi Render yêu cầu biến môi trường, điền `OPENAI_API_KEY` và `ALLOWED_ORIGINS`. Với GitHub Pages của repo này, origin dự kiến là `https://liamwy2711.github.io`; thêm origin Live Server nếu cần, ví dụ `http://127.0.0.1:5500,http://localhost:5500`.
4. Đợi health check `/healthz` thành công rồi sao chép URL `onrender.com` của dịch vụ.

### Giao diện trên GitHub Pages hoặc Live Server

Workflow `.github/workflows/pages.yml` deploy giao diện từ `main`. Trong GitHub, mở **Settings → Pages** và chọn **GitHub Actions** làm publishing source. Sau khi có URL Render, thêm repository variable `AI_API_BASE_URL` trong **Settings → Secrets and variables → Actions → Variables** với giá trị origin backend, ví dụ `https://tinhocportal-ai-api.onrender.com` (không thêm `/api/ai/chat`). Workflow sẽ chèn URL vào artifact khi deploy; người dùng không cần cài Node.js hoặc tạo `.env`.

Backend giới hạn origin CORS theo `ALLOWED_ORIGINS` và giới hạn cơ bản 20 yêu cầu mỗi 5 phút cho mỗi địa chỉ IP. Giới hạn trong bộ nhớ phù hợp bản demo một instance; nếu mở rộng nhiều instance hoặc lượng truy cập lớn, cần rate limiter dùng chung và xác thực người dùng. Gói hosting miễn phí có thể ngủ khi không hoạt động, khiến yêu cầu đầu tiên chậm hơn; dịch vụ cần luôn sẵn sàng có thể cần gói hosting không ngủ. Theo dõi quota/chi phí OpenAI ở project dùng cho backend.

### Phương án Vercel không cần Render

Repo cũng có Vercel Function tại `api/ai/chat.js`. Có thể triển khai giao diện và API cùng một project Vercel; khi mở site Vercel, `js/config.js` để trống sẽ gọi API cùng origin.

1. Import repository vào Vercel, chọn Framework Preset **Other** và nhánh `main`.
2. Trong Project Settings → Environment Variables, thêm `OPENAI_API_KEY`, `OPENAI_MODEL` (`gpt-6-luna`) và `ALLOWED_ORIGINS`.
3. Nếu dùng GitHub Pages làm giao diện, đặt `ALLOWED_ORIGINS` có `https://liamwy2711.github.io`, sau đó thêm biến GitHub `AI_API_BASE_URL` bằng URL Vercel để workflow Pages chèn vào site.
4. Deploy lại sau khi thêm biến môi trường.

Vercel Hobby có hạn mức miễn phí nhưng dành cho sử dụng cá nhân/phi thương mại và điều khoản yêu cầu người dùng tối thiểu 16 tuổi. Nếu chưa đủ tuổi, nhờ phụ huynh hoặc giáo viên đứng tên và quản lý tài khoản. OpenAI API có billing riêng với ChatGPT; cần tài khoản API có quyền dùng model và credits/billing phù hợp.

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
