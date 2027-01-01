# Danh mục màn hình SPA

TinHocPortal hiện dùng một app shell ở `index.html`; các màn hình được render theo hash route trong `js/app.js`. Các vai trò dùng chung route khi nội dung giống nhau, còn điều hướng được lọc theo quyền trong `PAGE_META` và `NAV_MENUS`.

| Route | Màn hình | Vai trò |
| --- | --- | --- |
| `dashboard` | Tổng quan | Sinh viên, Giảng viên, Admin |
| `courses` | Danh sách học phần | Sinh viên, Giảng viên, Admin |
| `lesson` | Bài giảng chi tiết | Sinh viên, Giảng viên, Admin |
| `flashcards` | Flashcard ôn tập | Sinh viên, Giảng viên |
| `quiz` | Trắc nghiệm kiến thức | Sinh viên, Giảng viên |
| `practice` | Phòng thực hành Word, Excel, PowerPoint | Sinh viên, Giảng viên |
| `submissions` | Bài nộp và chấm điểm | Sinh viên, Giảng viên |
| `assignments` | Quản lý bài tập | Giảng viên |
| `lessonsAdmin` | Soạn giáo án và học liệu | Giảng viên |
| `analysis` | Phân tích năng lực | Giảng viên, Admin |
| `achievements` | Thành tích và huy hiệu | Sinh viên |
| `people` | Quản lý người dùng | Admin |
| `logs` | Nhật ký hệ thống | Admin |
| `help` | Hướng dẫn và sao lưu | Tất cả vai trò đã đăng nhập |

Trạng thái màn hình được kiểm kê trong [`docs/screen-list.md`](../docs/screen-list.md). Các mẫu loading, empty và error được hiển thị tại điểm tương tác liên quan; AI chat có trạng thái chờ và lỗi, còn danh sách bài nộp/lịch sử có trạng thái rỗng.

CSS nền tảng nằm trong `css/style.css`; breakpoint và điều chỉnh màn hình nhỏ nằm trong `css/responsive.css`. Không tạo HTML trùng lặp cho từng vai trò vì các route dùng chung app shell SPA.
