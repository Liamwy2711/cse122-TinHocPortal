(() => {
  window.TP_ROLE_PAGES ||= {};
  window.TP_ROLE_PAGES.teacher = {
    dashboard({ getCurrentUser, getAllSubmissions, computeStudentAnalytics, getLogs, esc }) {
      const user = getCurrentUser();
      const submissions = getAllSubmissions();
      const analytics = computeStudentAnalytics();
      const pending = submissions.filter(item => item.status !== 'Đã chấm').length;
      const average = analytics.length ? (analytics.reduce((sum, item) => sum + item.avgScore, 0) / analytics.length).toFixed(1) : '—';
      const support = analytics.filter(item => item.needSupport).length;
      const logs = getLogs().slice(0, 5);
      return `
        <div class="welcome-row"><div><span class="eyebrow">${esc(user.roleLabel.toUpperCase())}</span><h1 class="page-title">Bảng điều khiển giảng dạy</h1><p class="sub-title">Theo dõi tiến độ lớp, bài cần chấm và hoạt động giảng dạy.</p></div><a href="#submissions" class="btn btn-primary">Chấm bài nộp →</a></div>
        <div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Sinh viên theo dõi</span><div class="stat-icon">👥</div></div><div class="stat-value">${analytics.length}</div><div class="stat-foot">Danh sách trong dữ liệu lớp</div></div><div class="stat-card"><div class="stat-top"><span>Điểm năng lực TB</span><div class="stat-icon">📈</div></div><div class="stat-value">${average}</div><div class="stat-foot">Tổng hợp quiz và bài thực hành</div></div><div class="stat-card"><div class="stat-top"><span>Bài chờ chấm</span><div class="stat-icon">📝</div></div><div class="stat-value">${pending}</div><div class="stat-foot">Tổng ${submissions.length} bài đã nộp</div></div><div class="stat-card"><div class="stat-top"><span>Cần hỗ trợ</span><div class="stat-icon">⚠️</div></div><div class="stat-value">${support}</div><div class="stat-foot">Dựa trên tiến độ và điểm học tập</div></div></div>
        <div class="dashboard-grid"><section class="panel teacher-dashboard-panel"><div class="panel-head"><h2>Việc cần làm</h2></div><a class="history-item" href="#assignments"><div class="history-mark">＋</div><div class="history-copy"><b>Giao bài thực hành</b><small>Tạo yêu cầu cho sinh viên luyện tập</small></div><span class="quick-arrow">→</span></a><a class="history-item" href="#lessonsAdmin"><div class="history-mark">✎</div><div class="history-copy"><b>Bổ sung học liệu</b><small>Thêm bài giảng vào chương trình</small></div><span class="quick-arrow">→</span></a><a class="history-item" href="#analysis"><div class="history-mark">▥</div><div class="history-copy"><b>Xem phân tích lớp</b><small>Theo dõi tiến độ và cảnh báo</small></div><span class="quick-arrow">→</span></a></section><section class="panel"><div class="panel-head"><h2>Hoạt động gần đây</h2><a href="#submissions">Bài nộp →</a></div>${logs.length ? logs.map(log => `<div class="activity"><span class="activity-dot"></span><div><b>${esc(log.action)}</b><small>${esc(log.user)} (${esc(log.role)}) · ${esc(log.time)}</small></div></div>`).join('') : '<p class="muted empty-state">Chưa có hoạt động gần đây.</p>'}</section></div>`;
    },

    assignments({ getPractices, esc }) {
      const practices = getPractices();
      return `
        <div class="welcome-row"><div><span class="eyebrow">GIẢNG VIÊN</span><h1 class="page-title">Giao bài thực hành mới</h1><p class="sub-title">Tạo đề bài thực hành mới để sinh viên luyện tập trên cổng học tập.</p></div></div>
        <section class="panel teacher-assignment-panel">
          <h2 class="panel-title">Tạo bài thực hành</h2>
          <form id="createPracticeForm" class="form-grid top-gap">
            <div class="field"><label>Tên bài thực hành</label><input name="title" required placeholder="Ví dụ: Lập bảng thống kê điểm bằng hàm IF và COUNTIF"></div>
            <div class="field"><label>Công cụ phần mềm</label><select name="tool"><option>Word</option><option>Excel</option><option>PowerPoint</option></select></div>
            <div class="field"><label>Cấp độ</label><select name="level"><option>Cơ bản</option><option>Trung cấp</option><option>Nâng cao</option></select></div>
            <div class="field full"><label>Mô tả yêu cầu chi tiết</label><textarea name="description" required placeholder="Nhập hướng dẫn các bước thực hiện cho sinh viên..."></textarea></div>
            <div class="field full"><button type="submit" class="btn btn-primary fit-content">+ Đăng bài thực hành</button></div>
          </form>
        </section>
        <section class="panel teacher-assignment-panel">
          <h2 class="panel-title">Danh sách bài thực hành hiện có (${practices.length})</h2>
          ${practices.length ? `<div class="mini-grid top-gap">${practices.map(item => `<article class="mini-card"><span class="tag">${esc(item.tool)} · ${esc(item.level || 'Cơ bản')}</span><b class="block-top-small">${esc(item.title)}</b><p>${esc(item.description)}</p></article>`).join('')}</div>` : '<p class="muted empty-state">Chưa có bài thực hành. Tạo bài đầu tiên bằng biểu mẫu phía trên.</p>'}
        </section>`;
    },

    lessons({ TINHOC_DATA, esc }) {
      return `
        <div class="welcome-row"><div><span class="eyebrow">BIÊN SOẠN HỌC LIỆU</span><h1 class="page-title">Soạn giáo án & Bài giảng bổ sung</h1><p class="sub-title">Thêm nội dung học mới trực tiếp vào một chương hiện có.</p></div></div>
        <section class="panel teacher-lesson-panel">
          <form id="createLessonForm" class="form-grid">
            <div class="field"><label>Thuộc chương</label><select name="courseId">${TINHOC_DATA.courses.map(course => `<option value="${esc(course.id)}">${esc(course.code)} – ${esc(course.title)}</option>`).join('')}</select></div>
            <div class="field"><label>Tiêu đề bài giảng mới</label><input name="title" required placeholder="Ví dụ: Ứng dụng PivotTable phân tích dữ liệu"></div>
            <div class="field full"><label>Mục tiêu bài học</label><input name="objectives" required placeholder="Nắm được cách tạo bảng tổng hợp nhanh từ dữ liệu lớn"></div>
            <div class="field full"><label>Nội dung chính</label><textarea name="content" required placeholder="Nhập nội dung kiến thức trọng tâm..."></textarea></div>
            <div class="field full"><button type="submit" class="btn btn-primary fit-content">+ Thêm vào chương trình</button></div>
          </form>
        </section>`;
    }
  };
})();
