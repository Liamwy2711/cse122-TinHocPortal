# Phân công nhóm

Tên thành viên và deadline do nhóm thống nhất bổ sung. Mỗi thành viên sở hữu module view và stylesheet của một vai trò; các phần này được nạp qua app shell chung trong `index.html`.

| Thành viên | Vai trò | Màn hình phụ trách | File sở hữu | Deadline | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| [CẦN BỔ SUNG] | Sinh viên | Dashboard học tập, thành tích/huy hiệu; mở rộng tiếp các route Sinh viên | `pages/student/student.html`, `pages/student/student.js`, `css/pages/student.css` | [CẦN BỔ SUNG] | Đã tách module nền |
| [CẦN BỔ SUNG] | Giảng viên | Dashboard giảng dạy, giao bài thực hành, soạn giáo án/học liệu | `pages/teacher/teacher.html`, `pages/teacher/teacher.js`, `css/pages/teacher.css` | [CẦN BỔ SUNG] | Đã tách module nền |
| [CẦN BỔ SUNG] | Quản trị viên | Dashboard quản trị, quản lý người dùng, nhật ký | `pages/admin/admin.html`, `pages/admin/admin.js`, `css/pages/admin.css` | [CẦN BỔ SUNG] | Đã tách module nền |

## Phần dùng chung

Các route `courses`, `lesson`, `flashcards`, `quiz`, `practice`, `submissions`, `analysis` và `help` dùng chung hoặc có nhánh theo vai trò trong `js/app.js`. App shell, xác thực, router, điều hướng và event binding cũng nằm ở phần tích hợp chung. Người điều phối tích hợp: [CẦN BỔ SUNG]. Module vai trò không tự ý sửa `index.html`, `js/app.js`, `css/style.css` hoặc `css/responsive.css`; thay đổi dùng chung cần được thống nhất và ghép tuần tự.

## Danh sách task

| Task | Phạm vi | Người phụ trách | Deadline | Trạng thái |
| --- | --- | --- | --- | --- |
| TASK-01 | Mockup màn hình thực hành | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |
| TASK-02 | UI vai trò Sinh viên | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | Đang triển khai |
| TASK-03 | Responsive CSS dùng chung và theo vai trò | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | Đang triển khai |
| TASK-04 | JavaScript mô phỏng thao tác phần mềm | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |
| TASK-05 | Mock API | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |
| TASK-06 | AI (tùy chọn) | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |
| TASK-07 | Kiểm thử đa trình duyệt | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |
| TASK-08 | OBS và README | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] | [CẦN BỔ SUNG] |

## Quy ước phối hợp Git

Để giữ số nhánh gọn, nhóm tiếp tục dùng nhánh feature hiện tại và làm tuần tự. Mỗi thành viên chỉ chỉnh module vai trò của mình; phần dùng chung được ghép theo lượt. Commit theo Conventional Commits và không commit trực tiếp lên `main`.
