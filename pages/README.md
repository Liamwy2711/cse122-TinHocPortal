# Danh mục màn hình SPA

Mỗi thành viên sở hữu module view và stylesheet riêng theo vai trò. `index.html` nạp các module vai trò trước `js/app.js`; app giữ router, xác thực, app shell và event binding dùng chung. Renderer nhận helper/data qua context để không truy cập trực tiếp state nội bộ của app.

| Vai trò | Module view | Stylesheet | Route đã tách |
| --- | --- | --- | --- |
| Sinh viên | `pages/student/student.html` + `pages/student/student.js` | `css/pages/student.css` | `dashboard`, `flashcards`, `quiz`, `practice`, `submissions`, `achievements` |
| Giảng viên | `pages/teacher/teacher.html` + `pages/teacher/teacher.js` | `css/pages/teacher.css` | `dashboard`, `practice`, `submissions`, `analysis`, `assignments`, `lessons` |
| Admin | `pages/admin/admin.html` + `pages/admin/admin.js` | `css/pages/admin.css` | `dashboard`, `analysis`, `people`, `logs` |

Các route `courses`, `lesson` và `help` vẫn là màn hình dùng chung trong `js/app.js`. Các route riêng theo vai trò lấy markup từ file HTML tương ứng. `js/html-templates.js` tải các file template cùng origin, thay dữ liệu đã chuẩn bị vào template và escape giá trị động trước khi gắn vào DOM.

Mỗi thư mục `pages/<role>/` chứa cặp `<role>.html` và `<role>.js`: HTML có markup trong các phần tử `<template data-view="...">`, gồm cả form trong modal; JS chuẩn bị dữ liệu và xử lý sự kiện. `js/html-templates.js` tải HTML qua cùng origin; vì thế cần dùng Live Server, backend hoặc GitHub Pages thay vì mở `index.html` trực tiếp bằng `file://`. Chi tiết kiểm kê toàn bộ màn hình và trạng thái nằm trong [`docs/screen-list.md`](../docs/screen-list.md). Tên người phụ trách và deadline chưa được cung cấp nên để nhóm tự bổ sung tại [`docs/team-assignment.md`](../docs/team-assignment.md).
