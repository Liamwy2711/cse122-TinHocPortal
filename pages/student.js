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
      return window.TP_STUDENT_TEMPLATES.submissions({ items: getAllSubmissions(), esc });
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
      return window.TP_STUDENT_TEMPLATES.dashboard({ user, progress, lessonCount, completedCount, percent, history, submissions, average, courses: TINHOC_DATA.courses, esc });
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
      return window.TP_STUDENT_TEMPLATES.flashcards({ course, courses: TINHOC_DATA.courses, cards, card, percent, state: flashState, esc });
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
      return window.TP_STUDENT_TEMPLATES.achievements({ prog, passedCount, badges, esc });
    }
  };
})();
