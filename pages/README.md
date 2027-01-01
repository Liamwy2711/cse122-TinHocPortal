# Danh mục màn hình SPA

Mỗi thành viên sở hữu module view và stylesheet riêng theo vai trò. `index.html` nạp các module vai trò trước `js/app.js`; app giữ router, xác thực, app shell và event binding dùng chung. Renderer nhận helper/data qua context để không truy cập trực tiếp state nội bộ của app.

| Vai trò | Module view | Stylesheet | Route đã tách |
| --- | --- | --- | --- |
| Sinh viên | `pages/student.js` | `css/pages/student.css` | `dashboard`, `achievements` |
| Giảng viên | `pages/teacher.js` | `css/pages/teacher.css` | `dashboard`, `assignments`, `lessonsAdmin` |
| Admin | `pages/admin.js` | `css/pages/admin.css` | `dashboard`, `people`, `logs` |

Các route `courses`, `lesson`, `flashcards`, `quiz`, `practice`, `submissions`, `analysis` và `help` vẫn dùng chung hoặc phân nhánh theo quyền trong `js/app.js`. Khi chuyển thêm view sang module vai trò, giữ nguyên các ID/selector mà event binding đang dùng, hoặc cập nhật event binding cùng lượt qua người tích hợp.

Chi tiết kiểm kê toàn bộ màn hình và trạng thái nằm trong [`docs/screen-list.md`](../docs/screen-list.md). Tên người phụ trách và deadline chưa được cung cấp nên để nhóm tự bổ sung tại [`docs/team-assignment.md`](../docs/team-assignment.md).
