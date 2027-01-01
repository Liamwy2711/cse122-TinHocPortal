(() => {
  window.TP_ROLE_PAGES ||= {};
  window.TP_ROLE_PAGES.student = {
    dashboard({ getCurrentUser, getProgress, allLessonsFlat, getQuizHistory, getAllSubmissions, TINHOC_DATA, esc }) {
      const user = getCurrentUser();
      const progress = getProgress();
      const lessonCount = allLessonsFlat().length;
      const completedCount = progress.completedLessons.length;
      const percent = lessonCount ? Math.min(100, Math.round(completedCount / lessonCount * 100)) : 0;
      const history = getQuizHistory();
      const submissions = getAllSubmissions();
      const average = history.length ? (history.reduce((sum, item) => sum + item.score10, 0) / history.length).toFixed(1) : '—';
      return `
        <div class="welcome-row"><div><span class="eyebrow">XIN CHÀO, ${esc(user.name.toUpperCase())}</span><h1 class="page-title">Hành trình kỹ năng số của bạn</h1><p class="sub-title">Lớp ${esc(user.className || 'THVP-01')} · Mã SV: ${esc(user.code)} · Tiếp tục hành trình qua các chương học.</p></div><a href="#lesson" class="btn btn-primary">Tiếp tục học bài →</a></div>
        <div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Tiến độ chương trình</span><div class="stat-icon">📘</div></div><div class="stat-value">${percent}%</div><div class="stat-foot">${completedCount}/${lessonCount} bài giảng hoàn thành</div></div><div class="stat-card"><div class="stat-top"><span>Điểm tích lũy XP</span><div class="stat-icon">✦</div></div><div class="stat-value">${progress.xp}</div><div class="stat-foot">Cấp độ ${Math.floor(progress.xp / 100) + 1}</div></div><div class="stat-card"><div class="stat-top"><span>Điểm trắc nghiệm TB</span><div class="stat-icon">🎯</div></div><div class="stat-value">${average}</div><div class="stat-foot">${history.length} lượt làm bài</div></div><div class="stat-card"><div class="stat-top"><span>Bài thực hành</span><div class="stat-icon">⌘</div></div><div class="stat-value">${submissions.length}</div><div class="stat-foot">${submissions.filter(item => item.status === 'Đã chấm').length} bài đã có điểm</div></div></div>
        <div class="dashboard-grid"><section class="panel student-course-progress"><div class="panel-head"><h2>Tiến độ chương học</h2><a href="#courses">Xem tất cả →</a></div>${TINHOC_DATA.courses.map(course => { const lessons = course.modules.flatMap(module => module.lessons); const done = lessons.filter(lesson => progress.completedLessons.includes(lesson.id)).length; const coursePercent = lessons.length ? Math.round(done / lessons.length * 100) : 0; return `<article class="course-row"><div class="course-icon">${course.icon}</div><div class="course-info"><b>${esc(course.code)} · ${esc(course.title)}</b><small>${done}/${lessons.length} bài học · ${esc(course.description)}</small><progress class="native-progress" max="100" value="${coursePercent}" aria-label="Tiến độ ${esc(course.title)}"></progress></div><div class="course-percent">${coursePercent}%</div></article>`; }).join('')}</section>
        <div><section class="panel"><div class="panel-head"><h2>Lối tắt học tập</h2></div><div class="quick-grid dashboard-quick"><a class="quick-card quick-card-link" href="#flashcards"><div class="quick-icon">🗂️</div><b>Flashcard</b><p>Ôn khái niệm và phím tắt</p></a><a class="quick-card quick-card-link" href="#quiz"><div class="quick-icon">✅</div><b>Trắc nghiệm</b><p>Kiểm tra kiến thức</p></a><a class="quick-card quick-card-link" href="#practice"><div class="quick-icon">⌘</div><b>Phòng Lab</b><p>Word · Excel · Slides</p></a><a class="quick-card quick-card-link" href="#help"><div class="quick-icon">💾</div><b>Sao lưu dữ liệu</b><p>Xuất hoặc nhập tiến độ</p></a></div></section>
        <section class="panel"><div class="panel-head"><h2>Lịch sử trắc nghiệm gần đây</h2></div>${history.length ? history.slice(0, 4).map(item => `<div class="history-item"><div class="history-mark">✓</div><div class="history-copy"><b>${esc(item.courseTitle)}</b><small>${esc(item.date)} · Đúng ${item.correct}/${item.total} câu</small></div><span class="role-chip">${item.score10} đ</span></div>`).join('') : '<p class="muted empty-state">Chưa có lượt thi. Hãy thử bài trắc nghiệm đầu tiên.</p>'}</section></div></div>`;
    },

    achievements({ getProgress, getChapterPass, getQuizHistory, esc }) {
      const prog = getProgress();
      const passed = getChapterPass();
      const history = getQuizHistory();
      const passedCount = Object.values(passed).filter(item => item?.passed).length;
      const badges = [
        { icon: '🌱', title: 'Khởi hành kỹ năng số', desc: 'Hoàn thành bài giảng đầu tiên trên hệ thống', unlocked: prog.completedLessons.length >= 1 },
        { icon: '🏅', title: 'Chinh phục chương', desc: 'Vượt qua ít nhất 1 bài kiểm tra mở khóa chương', unlocked: passedCount > 0 },
        { icon: '🎯', title: 'Chuyên gia trắc nghiệm', desc: 'Đạt từ 8.0 điểm trở lên trong một bài thi trắc nghiệm', unlocked: history.some(item => item.score10 >= 8) },
        { icon: '⚡', title: 'Học giả tích cực (300+ XP)', desc: 'Tích lũy tối thiểu 300 điểm kinh nghiệm học tập', unlocked: prog.xp >= 300 }
      ];

      return `
        <div class="welcome-row">
          <div>
            <span class="eyebrow">THÀNH TÍCH CÁ NHÂN</span>
            <h1 class="page-title">Huy hiệu & Điểm kinh nghiệm</h1>
            <p class="sub-title">Tổng điểm hiện tại: <b>${prog.xp} XP</b> · Đã mở khóa <b>${passedCount}</b> chương học.</p>
          </div>
        </div>
        <div class="panel student-achievements">
          ${badges.map(badge => `
            <article class="achievement">
              <div class="achievement-icon ${badge.unlocked ? '' : 'achievement-locked'}">${badge.icon}</div>
              <div class="flex-fill"><b>${esc(badge.title)}</b><small>${esc(badge.desc)}</small></div>
              <span class="status ${badge.unlocked ? '' : 'neutral'}">${badge.unlocked ? 'Đã đạt được' : 'Chưa mở khóa'}</span>
            </article>`).join('')}
        </div>`;
    }
  };
})();
