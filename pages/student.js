(() => {
  window.TP_ROLE_PAGES ||= {};
  let flashState = { courseId: TINHOC_DATA.courses[0].id, index: 0, flipped: false };
  let labState = { tool: 'Word', level: 'Cơ bản' };
  let pptSlide = { title: 'Báo cáo Ứng dụng Tin học Đại cương', subtitle: 'Nhóm sinh viên lớp THVP-01 · Năm học 2026', theme: 0 };
  window.TP_ROLE_PAGES.student = {
    getLabState() { return labState; },
    setLabState(next) { labState = { ...labState, ...next }; },
    getPptSlide() { return pptSlide; },
    setPptSlide(next) { pptSlide = { ...pptSlide, ...next }; },
    bindPage(route, context) {
      if (route === 'flashcards') this.bindFlashcards(context);
    },
    menu: [
      { caption: 'HỌC TẬP', items: [
        { route: 'dashboard', icon: '⊞', text: 'Tổng quan học tập' },
        { route: 'courses', icon: '📚', text: 'Bài giảng' },
        { route: 'flashcards', icon: '🗂️', text: 'Flashcard ghi nhớ' }
      ]},
      { caption: 'LUYỆN TẬP & ĐÁNH GIÁ', items: [
        { route: 'quiz', icon: '✅', text: 'Trắc nghiệm chương' },
        { route: 'practice', icon: '⌘', text: 'Phòng thực hành Lab' },
        { route: 'submissions', icon: '📤', text: 'Bài thực hành đã nộp' },
        { route: 'achievements', icon: '🏆', text: 'Huy hiệu & XP' }
      ]}
    ],
    submissions({ getAllSubmissions, esc }) {
      const items = getAllSubmissions();
      return `
        <div class="welcome-row"><div><span class="eyebrow">SẢN PHẨM HỌC TẬP</span><h1 class="page-title">Bài thực hành đã nộp</h1><p class="sub-title">Theo dõi trạng thái, điểm số và nhận xét cho các bài bạn gửi.</p></div></div>
        <section class="panel"><div class="table-wrap"><table><thead><tr><th>Bài thực hành</th><th>Thời gian nộp</th><th>Trạng thái</th><th>Điểm</th><th>Nhận xét</th></tr></thead><tbody>${items.length ? items.map(item => `<tr><td>${esc(item.practiceTitle)}</td><td>${esc(item.submittedAt)}</td><td><span class="status ${item.status === 'Đã chấm' ? '' : 'pending'}">${esc(item.status)}</span></td><td><b>${esc(item.score)}</b></td><td>${esc(item.feedback || 'Chưa có nhận xét')}</td></tr>`).join('') : '<tr><td colspan="5" class="align-center empty-state">Bạn chưa nộp bài thực hành nào.</td></tr>'}</tbody></table></div></section>`;
    },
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

    flashcards({ TINHOC_DATA, STUDENT_FLASHCARDS, esc }) {
      const course = TINHOC_DATA.courses.find(item => item.id === flashState.courseId) || TINHOC_DATA.courses[0];
      flashState.courseId = course.id;
      const cards = STUDENT_FLASHCARDS[course.id] || (TINHOC_DATA.quizzes[course.id] || []).map(question => ({
        front: question.q,
        back: `${question.options[question.answer]}\n\nGiải thích: ${question.explain}`
      }));
      if (flashState.index >= cards.length) flashState.index = 0;
      const card = cards[flashState.index] || { front: 'Chưa có thẻ', back: '' };
      const percent = Math.round(((flashState.index + 1) / Math.max(1, cards.length)) * 100);

      return `
        <div class="welcome-row"><div><span class="eyebrow">ÔN TẬP CHỦ ĐỘNG</span><h1 class="page-title">Flashcard ghi nhớ nhanh</h1><p class="sub-title">Ôn ${cards.length} thẻ được biên soạn riêng cho chương này. Nhấp vào thẻ để xem đáp án và tự kiểm tra mức độ ghi nhớ.</p></div></div>
        <div class="flash-toolbar"><div class="field"><label for="flashCourseSelect">Chọn chương ôn tập</label><select id="flashCourseSelect">${TINHOC_DATA.courses.map(item => `<option value="${esc(item.id)}" ${item.id === course.id ? 'selected' : ''}>${esc(item.code)} – ${esc(item.title)}</option>`).join('')}</select></div><div class="flash-summary"><span>Thẻ hiện tại: <b>${cards.length ? flashState.index + 1 : 0}/${cards.length}</b></span><span>Thưởng ôn tập: <b>+5 XP / lượt lật</b></span></div></div>
        <div class="flash-progress"><div><span>Tiến độ bộ thẻ ${esc(course.title)}</span><b>${cards.length ? percent : 0}%</b></div><progress class="native-progress" max="100" value="${cards.length ? percent : 0}" aria-label="Tiến độ"></progress></div>
        ${cards.length ? `<div class="flash-stage"><div class="flash-meta"><span class="tag">${esc(course.code)}</span><span>Nhấp vào thẻ để lật xem đáp án</span></div><button type="button" class="flash-card ${flashState.flipped ? 'is-flipped' : ''}" id="flipFlashcardBtn"><span class="flash-card-side-label">${flashState.flipped ? 'MẶT SAU · ĐÁP ÁN & GIẢI THÍCH' : 'MẶT TRƯỚC · CÂU HỎI ÔN TẬP'}</span><strong>${esc(flashState.flipped ? card.back : card.front)}</strong><small>${flashState.flipped ? 'Nhấp lần nữa để quay lại câu hỏi' : 'Nhấp để lật xem đáp án'}</small></button><div class="flash-controls"><button type="button" class="btn btn-outline" id="prevFlashBtn">← Thẻ trước</button><button type="button" class="btn btn-light" id="flipFlashBtn2">↻ Lật thẻ</button><button type="button" class="btn btn-primary" id="nextFlashBtn">Thẻ tiếp theo →</button></div></div>` : '<div class="panel empty-state">Chương này chưa có thẻ ôn tập.</div>'}`;
    },

    bindFlashcards({ getProgress, saveProgress, renderPage }) {
      const setAndRender = next => { flashState = next; renderPage(); };
      document.querySelector('#flashCourseSelect')?.addEventListener('change', event => {
        setAndRender({ courseId: event.target.value, index: 0, flipped: false });
      });
      const flip = () => {
        const state = flashState;
        flashState = { ...state, flipped: !state.flipped };
        if (!state.flipped) {
          const progress = getProgress();
          progress.xp += 5;
          saveProgress(progress);
        }
        renderPage();
      };
      document.querySelector('#flipFlashcardBtn')?.addEventListener('click', flip);
      document.querySelector('#flipFlashBtn2')?.addEventListener('click', flip);
      ['prevFlashBtn', 'nextFlashBtn'].forEach((id, direction) => {
        document.getElementById(id)?.addEventListener('click', () => {
          const state = flashState;
          const count = (STUDENT_FLASHCARDS[state.courseId] || []).length || 1;
          const index = direction === 0 ? (state.index - 1 + count) % count : (state.index + 1) % count;
          setAndRender({ ...state, index, flipped: false });
        });
      });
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
