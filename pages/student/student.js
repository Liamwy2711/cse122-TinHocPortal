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
      const items = getAllSubmissions().map(item => ({ ...item, statusClass: item.status === 'Đã chấm' ? '' : 'pending', feedback: item.feedback || 'Chưa có nhận xét' }));
      return window.TP_ROLE_TEMPLATES.render('student', 'submissions', { items });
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
      const courses = TINHOC_DATA.courses.map(course => {
        const lessons = course.modules.flatMap(module => module.lessons);
        const done = lessons.filter(lesson => progress.completedLessons.includes(lesson.id)).length;
        return { ...course, done, lessonTotal: lessons.length, coursePercent: lessons.length ? Math.round(done / lessons.length * 100) : 0 };
      });
      const historyItems = history.slice(0, 4);
      return window.TP_ROLE_TEMPLATES.render('student', 'dashboard', {
        userNameUpper: user.name.toUpperCase(), className: user.className || 'THVP-01', studentCode: user.code,
        percent, completedCount, lessonCount, xp: progress.xp, level: Math.floor(progress.xp / 100) + 1,
        average, quizCount: history.length, submissionCount: submissions.length,
        gradedCount: submissions.filter(item => item.status === 'Đã chấm').length,
        courses, history: historyItems
      });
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
      return window.TP_ROLE_TEMPLATES.render('student', 'flashcards', {
        courseTitle: course.title, courseCode: course.code, cardCount: cards.length,
        cardPosition: cards.length ? flashState.index + 1 : 0, percent,
        courses: TINHOC_DATA.courses.map(item => ({ ...item, selected: item.id === course.id ? 'selected' : '' })),
        hasCards: cards.length > 0, flipClass: flashState.flipped ? 'is-flipped' : '',
        sideLabel: flashState.flipped ? 'MẶT SAU · ĐÁP ÁN & GIẢI THÍCH' : 'MẶT TRƯỚC · CÂU HỎI ÔN TẬP',
        cardText: flashState.flipped ? card.back : card.front,
        flipHint: flashState.flipped ? 'Nhấp lần nữa để quay lại câu hỏi' : 'Nhấp để lật xem đáp án'
      });
    },
    quiz({ quizState, ensureQuizQuestions, TINHOC_DATA }) {
      ensureQuizQuestions(quizState.courseId);
      let correctCount = 0;
      if (quizState.submitted) quizState.questions.forEach((question, index) => { if (Number(quizState.answers[index]) === question.answer) correctCount++; });
      const questions = quizState.questions.map((question, questionIndex) => ({
        number: questionIndex + 1,
        question: question.q,
        explain: question.explain,
        feedbackClass: Number(quizState.answers[questionIndex]) === question.answer ? 'good' : 'bad',
        feedbackTitle: Number(quizState.answers[questionIndex]) === question.answer ? '✓ Chính xác!' : `✕ Chưa đúng (Đáp án đúng: ${question.options[question.answer]})`,
        questionIndex,
        submitted: quizState.submitted,
        options: question.options.map((text, index) => ({ text, index, checked: Number(quizState.answers[questionIndex]) === index ? 'checked' : '', disabled: quizState.submitted ? 'disabled' : '' }))
      }));
      return window.TP_ROLE_TEMPLATES.render('student', 'quiz', {
        courses: TINHOC_DATA.courses.map(course => ({ ...course, selected: course.id === quizState.courseId ? 'selected' : '' })),
        questions, submitted: quizState.submitted,
        correctCount, questionCount: quizState.questions.length,
        score10: quizState.questions.length ? +((correctCount / quizState.questions.length) * 10).toFixed(1) : 0,
        allowSubmit: !quizState.submitted
      });
    },
    practice({ getCurrentUser, getPractices, getAllSubmissions, LAB_EXERCISES }) {
      const user = getCurrentUser();
      const state = labState;
      const tools = ['Word', 'Excel', 'PowerPoint', 'Bài giảng viên giao'].map(name => ({ name, activeClass: state.tool === name ? 'active' : '', pressed: String(state.tool === name), icon: name === 'Bài giảng viên giao' ? '📝 ' : name === 'Word' ? '📄 ' : name === 'Excel' ? '📊 ' : '🎞️ ' }));
      const levels = ['Cơ bản', 'Trung cấp', 'Nâng cao'].map(name => ({ name, activeClass: state.level === name ? 'active' : '', pressed: String(state.level === name) }));
      const assignedItems = getPractices().filter(item => !['pr-word-1', 'pr-excel-1', 'pr-ppt-1'].includes(item.id) && (item.tool === state.tool || state.tool === 'Bài giảng viên giao')).map(item => ({ ...item, level: item.level || 'Theo yêu cầu', duration: item.duration || 'Thời lượng do giảng viên hướng dẫn' }));
      const assignedMode = state.tool === 'Bài giảng viên giao';
      const completed = new Set(getAllSubmissions().filter(item => item.studentCode === user.code).map(item => item.practiceId));
      const active = assignedMode ? [] : LAB_EXERCISES.filter(item => item.tool === state.tool && item.level === state.level);
      const exercises = active.map(exercise => ({
        ...exercise,
        number: exercise.id.slice(-2),
        openAttr: exercise.interactive ? 'open' : '',
        completedLabel: completed.has(exercise.id) ? ' · Đã nộp' : '',
        steps: exercise.steps.map(text => ({ text })),
        workspace: exercise.id === 'lab-word-01'
          ? window.TP_ROLE_TEMPLATES.render('student', 'lab-word', { studentName: user.name, studentClass: user.className || 'THVP-01' })
          : exercise.id === 'lab-excel-01'
            ? window.TP_ROLE_TEMPLATES.render('student', 'lab-excel')
            : exercise.id === 'lab-ppt-01'
              ? window.TP_ROLE_TEMPLATES.render('student', 'lab-ppt', pptSlide)
              : ''
      }));
      return window.TP_ROLE_TEMPLATES.render('student', 'practice', {
        tools, levels, showLevels: !assignedMode, assignedMode, assignedItems,
        assignedCount: assignedItems.length, toolName: state.tool, levelName: state.level,
        toolTag: state.tool === 'Excel' ? 'green' : state.tool === 'PowerPoint' ? 'orange' : '',
        exerciseCount: active.length, completedCount: active.filter(item => completed.has(item.id)).length, exercises
      });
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
      return window.TP_ROLE_TEMPLATES.render('student', 'achievements', {
        xp: prog.xp, passedCount,
        badges: badges.map(badge => ({ ...badge, iconClass: badge.unlocked ? '' : 'achievement-locked', statusClass: badge.unlocked ? '' : 'neutral', statusText: badge.unlocked ? 'Đã đạt được' : 'Chưa mở khóa', description: badge.desc }))
      });
    }
  };
})();
