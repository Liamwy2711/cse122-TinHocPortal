(() => {
  window.TP_ROLE_PAGES ||= {};
  window.TP_ROLE_PAGES.teacher = {
    bindPage(route, context) {
      if (route === 'submissions') this.bindSubmissions(context);
      if (route === 'assignments') this.bindAssignments(context);
      if (route === 'lessonsAdmin') this.bindLessons(context);
    },
    menu: [
      { caption: 'GIẢNG DẠY', items: [
        { route: 'dashboard', icon: '⊞', text: 'Bảng điều khiển GV' },
        { route: 'courses', icon: '📚', text: 'Bài giảng' },
        { route: 'lessonsAdmin', icon: '✍️', text: 'Soạn giáo án' },
        { route: 'assignments', icon: '🧩', text: 'Giao bài thực hành' }
      ]},
      { caption: 'ĐÁNH GIÁ LỚP HỌC', items: [
        { route: 'submissions', icon: '📝', text: 'Chấm bài sinh viên' },
        { route: 'analysis', icon: '📊', text: 'Phân tích năng lực' },
        { route: 'practice', icon: '⌘', text: 'Xem trước phòng Lab' }
      ]}
    ],
    submissions({ getAllSubmissions, esc }) {
      const items = getAllSubmissions().map(item => ({ ...item, studentCode: item.studentCode || 'SV', statusClass: item.status === 'Đã chấm' ? '' : 'pending', feedback: item.feedback || '—' }));
      return window.TP_ROLE_TEMPLATES.render('teacher', 'submissions', { items });
    },
    practice({ LAB_EXERCISES, esc }) {
      const items = LAB_EXERCISES.map(item => ({ ...item, levelClass: item.level === 'Nâng cao' ? 'orange' : item.level === 'Trung cấp' ? 'green' : '' }));
      return window.TP_ROLE_TEMPLATES.render('teacher', 'practice', { items });
    },
    analysis({ computeStudentAnalytics, esc }) {
      const items = computeStudentAnalytics().map(item => ({ ...item, supportClass: item.needSupport ? 'pending' : '' }));
      return window.TP_ROLE_TEMPLATES.render('teacher', 'analysis', { items });
    },
    bindSubmissions({ getAllSubmissions, openModal, esc, saveSubmission, addLog, closeModal, toast, renderPage }) {
      document.querySelectorAll('[data-grade-sub]').forEach(button => button.addEventListener('click', () => {
        const submission = getAllSubmissions().find(item => item.id === button.dataset.gradeSub);
        if (!submission) return;
        openModal(`Chấm điểm: ${submission.student}`, window.TP_ROLE_TEMPLATES.render('teacher', 'grade-modal', { score: submission.score !== '-' ? submission.score : '8.5', feedback: submission.feedback || 'Hoàn thành tốt yêu cầu thực hành.' }), window.TP_ROLE_TEMPLATES.render('teacher', 'grade-actions'));
        document.querySelector('#saveGradeBtn')?.addEventListener('click', () => {
          submission.score = document.querySelector('#gradeScoreInput')?.value || '8.5';
          submission.feedback = document.querySelector('#gradeFeedbackInput')?.value || '';
          submission.status = 'Đã chấm';
          saveSubmission(submission);
          addLog(`Chấm điểm ${submission.score} cho ${submission.student}`);
          closeModal();
          toast('Đã lưu điểm và nhận xét!');
          renderPage();
        });
      }));
    },
    bindAssignments({ getPractices, savePractices, addLog, toast, renderPage }) {
      document.querySelector('#createPracticeForm')?.addEventListener('submit', event => {
        event.preventDefault();
        const form = new FormData(event.target);
        const practices = getPractices();
        practices.push({ id: 'pr-' + Date.now(), title: String(form.get('title') || '').trim(), tool: String(form.get('tool') || 'Word'), level: String(form.get('level') || 'Cơ bản'), duration: '20 phút', description: String(form.get('description') || '').trim() });
        savePractices(practices);
        addLog(`Tạo bài thực hành mới: ${form.get('title')}`);
        toast('Đã đăng bài thực hành mới!');
        renderPage();
      });
    },
    bindLessons({ TINHOC_DATA, addLog, toast, renderPage }) {
      document.querySelector('#createLessonForm')?.addEventListener('submit', event => {
        event.preventDefault();
        const form = new FormData(event.target);
        const course = TINHOC_DATA.courses.find(item => item.id === form.get('courseId'));
        if (!course) return;
        course.modules[0].lessons.push({ id: 'l-custom-' + Date.now(), title: String(form.get('title') || '').trim(), duration: '15 phút', objectives: String(form.get('objectives') || '').trim(), content: [String(form.get('content') || '').trim()], example: 'Áp dụng trực tiếp vào bài tập thực hành trên lớp.', tips: ['Ôn tập lại các bước chính sau giờ học.'] });
        addLog(`Thêm bài giảng vào ${course.code}`);
        toast('Đã thêm bài giảng vào chương trình!');
        event.target.reset();
        renderPage();
      });
    },
    dashboard({ getCurrentUser, getAllSubmissions, computeStudentAnalytics, getLogs, esc }) {
      const user = getCurrentUser();
      const submissions = getAllSubmissions();
      const analytics = computeStudentAnalytics();
      const pending = submissions.filter(item => item.status !== 'Đã chấm').length;
      const average = analytics.length ? (analytics.reduce((sum, item) => sum + item.avgScore, 0) / analytics.length).toFixed(1) : '—';
      const support = analytics.filter(item => item.needSupport).length;
      const logs = getLogs().slice(0, 5);
      return window.TP_ROLE_TEMPLATES.render('teacher', 'dashboard', { roleLabel: user.roleLabel.toUpperCase(), studentCount: analytics.length, average, pending, submissionCount: submissions.length, support, logs });
    },

    assignments({ getPractices, esc }) {
      const practices = getPractices();
      return window.TP_ROLE_TEMPLATES.render('teacher', 'assignments', { count: practices.length, practices: practices.map(item => ({ ...item, level: item.level || 'Cơ bản' })) });
    },

    lessons({ TINHOC_DATA, esc }) {
      return window.TP_ROLE_TEMPLATES.render('teacher', 'lessons', { courses: TINHOC_DATA.courses });
    }
  };
})();
