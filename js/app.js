(() => {
  const APP_VERSION = '4.0';
  const STORAGE_PREFIX = 'tp4_';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // Centralized Storage Service with schema migration from tp3_ -> tp4_
  const store = {
    migrate() {
      if (localStorage.getItem('tp4_migrated')) return;
      ['role', 'activeStudentEmail', 'studentAccounts', 'users', 'practices', 'submissions', 'logs'].forEach(k => {
        const oldVal = localStorage.getItem('tp3_' + k);
        if (oldVal && !localStorage.getItem(STORAGE_PREFIX + k)) {
          localStorage.setItem(STORAGE_PREFIX + k, oldVal);
        }
      });
      localStorage.setItem('tp4_migrated', '1');
    },
    getRole() {
      return localStorage.getItem(STORAGE_PREFIX + 'role') || 'visitor';
    },
    getActiveStudentEmail() {
      return (localStorage.getItem(STORAGE_PREFIX + 'activeStudentEmail') || '').trim().toLowerCase();
    },
    key(k, explicitRole = null, explicitEmail = null) {
      const r = explicitRole || this.getRole();
      const email = (explicitEmail || this.getActiveStudentEmail()).trim().toLowerCase();
      const studentScoped = ['progress', 'chapterPass', 'quizHistory', 'flashcards', 'submissions'];
      if (r === 'student' && email && studentScoped.includes(k)) {
        return `${STORAGE_PREFIX}student_${email}_${k}`;
      }
      return `${STORAGE_PREFIX}${k}`;
    },
    get(k, fallback, explicitRole = null, explicitEmail = null) {
      try {
        const raw = localStorage.getItem(this.key(k, explicitRole, explicitEmail));
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(k, val, explicitRole = null, explicitEmail = null) {
      try {
        localStorage.setItem(this.key(k, explicitRole, explicitEmail), JSON.stringify(val));
      } catch (e) {
        console.warn('Storage write warning:', e);
      }
    },
    exportAll() {
      const payload = { version: APP_VERSION, exportedAt: new Date().toISOString(), data: {} };
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
          payload.data[key] = localStorage.getItem(key);
        }
      }
      return JSON.stringify(payload, null, 2);
    },
    importAll(jsonStr) {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed.data !== 'object') throw new Error('Tệp sao lưu không hợp lệ');
      Object.entries(parsed.data).forEach(([k, v]) => {
        if (k.startsWith(STORAGE_PREFIX) && typeof v === 'string') {
          localStorage.setItem(k, v);
        }
      });
    }
  };

  store.migrate();

  const DEMO_ACCOUNTS = {
    student: { email: 'student@tinhocportal.vn', password: 'Student@123', role: 'student', name: 'Nguyễn An', code: 'SV202601', className: 'THVP-01' },
    teacher: { email: 'teacher@tinhocportal.vn', password: 'Teacher@123', role: 'teacher', name: 'ThS. Trần Minh Anh', code: 'GV10294', className: 'Bộ môn Tin học' },
    admin: { email: 'admin@tinhocportal.vn', password: 'Admin@123', role: 'admin', name: 'Lê Hoàng Nam', code: 'QT88412', className: 'Quản trị hệ thống' }
  };

  let role = store.getRole();
  let activeStudentEmail = store.getActiveStudentEmail();
  let registerMode = false;
  let selectedCourseId = TINHOC_DATA.courses[0].id;
  let selectedLessonId = TINHOC_DATA.courses[0].modules[0].lessons[0].id;
  let quizState = { courseId: TINHOC_DATA.courses[0].id, questions: [], answers: {}, submitted: false };
  let flashState = { courseId: TINHOC_DATA.courses[0].id, index: 0, flipped: false };
  let pptSlide = { title: 'Báo cáo Ứng dụng Tin học Đại cương', subtitle: 'Nhóm sinh viên lớp THVP-01 · Năm học 2026', theme: 0 };

  const PPT_THEMES = [
    'linear-gradient(135deg,#183a86,#5279dc)',
    'linear-gradient(135deg,#126e5c,#3eb489)',
    'linear-gradient(135deg,#4f379c,#8f74e8)',
    'linear-gradient(135deg,#1f2937,#4b5563)'
  ];

  // Unified Route & Navigation Map (fixes missing 'courses', 'assignments', 'activityLogs' routes)
  const PAGE_META = {
    dashboard: { label: 'Tổng quan', roles: ['student', 'teacher', 'admin'] },
    courses: { label: 'Danh sách học phần', roles: ['student', 'teacher', 'admin'] },
    lesson: { label: 'Bài giảng chi tiết', roles: ['student', 'teacher', 'admin'] },
    flashcards: { label: 'Flashcard ôn tập', roles: ['student', 'teacher'] },
    quiz: { label: 'Trắc nghiệm kiến thức', roles: ['student', 'teacher'] },
    practice: { label: 'Phòng thực hành', roles: ['student', 'teacher'] },
    submissions: { label: 'Bài nộp & Chấm điểm', roles: ['student', 'teacher'] },
    assignments: { label: 'Quản lý bài tập', roles: ['teacher'] },
    lessonsAdmin: { label: 'Soạn giáo án & Học liệu', roles: ['teacher'] },
    analysis: { label: 'Phân tích năng lực', roles: ['teacher', 'admin'] },
    achievements: { label: 'Thành tích & Huy hiệu', roles: ['student'] },
    people: { label: 'Quản lý người dùng', roles: ['admin'] },
    logs: { label: 'Nhật ký hệ thống', roles: ['admin'] },
    help: { label: 'Hướng dẫn & Sao lưu', roles: ['student', 'teacher', 'admin'] }
  };

  const NAV_MENUS = {
    student: [
      { caption: 'HỌC TẬP', items: [
        { route: 'dashboard', icon: '⊞', text: 'Tổng quan học tập' },
        { route: 'courses', icon: '📚', text: '8 Học phần chuẩn' },
        { route: 'lesson', icon: '📖', text: 'Bài giảng & Mở khóa' },
        { route: 'flashcards', icon: '🗂️', text: 'Flashcard ghi nhớ' }
      ]},
      { caption: 'LUYỆN TẬP & ĐÁNH GIÁ', items: [
        { route: 'quiz', icon: '✅', text: 'Trắc nghiệm chương' },
        { route: 'practice', icon: '⌘', text: 'Phòng thực hành Lab' },
        { route: 'submissions', icon: '📤', text: 'Bài thực hành đã nộp' },
        { route: 'achievements', icon: '🏆', text: 'Huy hiệu & XP' }
      ]}
    ],
    teacher: [
      { caption: 'GIẢNG DẠY', items: [
        { route: 'dashboard', icon: '⊞', text: 'Bảng điều khiển GV' },
        { route: 'courses', icon: '📚', text: 'Chương trình 8 học phần' },
        { route: 'lessonsAdmin', icon: '✍️', text: 'Soạn giáo án' },
        { route: 'assignments', icon: '🧩', text: 'Giao bài thực hành' }
      ]},
      { caption: 'ĐÁNH GIÁ LỚP HỌC', items: [
        { route: 'submissions', icon: '📝', text: 'Chấm bài sinh viên' },
        { route: 'analysis', icon: '📊', text: 'Phân tích năng lực' },
        { route: 'practice', icon: '⌘', text: 'Xem trước phòng Lab' }
      ]}
    ],
    admin: [
      { caption: 'QUẢN TRỊ HỆ THỐNG', items: [
        { route: 'dashboard', icon: '⊞', text: 'Tổng quan hệ thống' },
        { route: 'people', icon: '👥', text: 'Tài khoản & Phân quyền' },
        { route: 'analysis', icon: '📈', text: 'Báo cáo học tập toàn trường' },
        { route: 'logs', icon: '🛡️', text: 'Nhật ký hoạt động' },
        { route: 'courses', icon: '📚', text: 'Danh mục học phần' }
      ]}
    ]
  };

  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function closeModal() {
    const root = $('#modalRoot');
    if (root) root.innerHTML = '';
  }

  function openModal(title, bodyHtml, actionsHtml = '') {
    const root = $('#modalRoot');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" id="modalBackdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h3>${esc(title)}</h3>
          <div>${bodyHtml}</div>
          <div class="modal-actions">
            ${actionsHtml}
            <button type="button" class="btn btn-outline" id="modalCloseBtn">Đóng</button>
          </div>
        </div>
      </div>`;
    $('#modalCloseBtn')?.addEventListener('click', closeModal);
    $('#modalBackdrop')?.addEventListener('click', e => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
  }

  function getProgress() {
    return store.get('progress', { completedLessons: ['l1-1-1', 'l1-1-2'], xp: 180 });
  }
  function saveProgress(p) {
    store.set('progress', p);
  }
  function getChapterPass() {
    return store.get('chapterPass', {});
  }
  function saveChapterPass(cp) {
    store.set('chapterPass', cp);
  }
  function getQuizHistory() {
    return store.get('quizHistory', []);
  }
  function getUsers() {
    return store.get('users', TINHOC_DATA.users);
  }
  function saveUsers(list) {
    store.set('users', list);
  }
  function getPractices() {
    return store.get('practices', TINHOC_DATA.practices);
  }
  function savePractices(list) {
    store.set('practices', list);
  }
  function getAllSubmissions() {
    // Merge default global submissions with student-specific submissions for teacher/admin view
    const base = store.get('globalSubmissions', TINHOC_DATA.submissions, 'teacher');
    if (role === 'student') {
      const mine = store.get('submissions', null);
      if (mine) return mine;
      const cur = currentUser();
      return base.filter(s => s.studentCode === cur.code || s.student === cur.name);
    }
    return base;
  }
  function saveSubmission(sub) {
    const base = store.get('globalSubmissions', TINHOC_DATA.submissions, 'teacher');
    const idx = base.findIndex(x => x.id === sub.id);
    if (idx >= 0) base[idx] = sub;
    else base.unshift(sub);
    store.set('globalSubmissions', base, 'teacher');

    if (role === 'student') {
      const mine = getAllSubmissions();
      const mIdx = mine.findIndex(x => x.id === sub.id);
      if (mIdx >= 0) mine[mIdx] = sub;
      else mine.unshift(sub);
      store.set('submissions', mine);
    }
  }
  function getLogs() {
    return store.get('logs', TINHOC_DATA.logs, 'admin');
  }
  function addLog(action) {
    const u = currentUser();
    const logs = getLogs();
    const now = new Date();
    const stamp = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    logs.unshift({ time: stamp, user: u.name, role: u.roleLabel, action, status: 'Thành công' });
    store.set('logs', logs.slice(0, 60), 'admin');
  }

  function currentUser() {
    if (role === 'student' && activeStudentEmail) {
      const users = getUsers();
      const found = users.find(u => (u.email || '').toLowerCase() === activeStudentEmail);
      if (found) {
        const parts = found.name.trim().split(/\s+/);
        const initials = parts.slice(-2).map(w => w[0]).join('').toUpperCase() || 'SV';
        return { name: found.name, code: found.code, roleLabel: 'Sinh viên', avatar: initials, className: found.className || 'THVP-01', email: found.email };
      }
    }
    return TINHOC_DATA.roles[role] || TINHOC_DATA.roles.student;
  }

  function allLessonsFlat() {
    const out = [];
    TINHOC_DATA.courses.forEach(c => {
      c.modules.forEach((m, mIdx) => {
        m.lessons.forEach(l => out.push({ course: c, module: m, moduleIndex: mIdx, lesson: l }));
      });
    });
    return out;
  }

  function isModuleUnlocked(course, mIdx) {
    if (role !== 'student' || mIdx === 0) return true;
    const prevMod = course.modules[mIdx - 1];
    const cp = getChapterPass();
    return Boolean(cp[prevMod.id]?.passed);
  }

  // Real-time computed student competency summary (fixes disconnected hardcoded arrays)
  function computeStudentAnalytics() {
    const users = getUsers().filter(u => u.role === 'student');
    const allSubs = store.get('globalSubmissions', TINHOC_DATA.submissions, 'teacher');
    const totalLessonsCount = allLessonsFlat().length;

    return users.map(u => {
      const emailKey = (u.email || '').toLowerCase();
      const prog = store.get('progress', null, 'student', emailKey);
      const qHist = store.get('quizHistory', [], 'student', emailKey);
      const userSubs = allSubs.filter(s => s.studentCode === u.code || (s.student && s.student.toLowerCase() === u.name.toLowerCase()));
      const gradedSubs = userSubs.filter(s => s.status === 'Đã chấm' && !isNaN(parseFloat(s.score)));

      const lessonPct = prog
        ? Math.min(100, Math.round((prog.completedLessons.length / totalLessonsCount) * 100))
        : (u.progress || 0);

      let avgScore = 0;
      const scores = [];
      qHist.forEach(q => { if (typeof q.score10 === 'number') scores.push(q.score10); });
      gradedSubs.forEach(s => scores.push(parseFloat(s.score)));
      if (scores.length) {
        avgScore = +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
      } else {
        avgScore = +(6.2 + ((u.progress || 50) / 100) * 3.2).toFixed(1);
      }

      const needSupport = lessonPct < 50 || avgScore < 6.5;
      return {
        id: u.id,
        code: u.code,
        name: u.name,
        email: u.email,
        className: u.className || 'THVP-01',
        lessonPct,
        avgScore,
        submittedCount: userSubs.length,
        quizCount: qHist.length,
        statusLabel: needSupport ? 'Cần hỗ trợ' : (avgScore >= 8.5 ? 'Xuất sắc' : 'Đạt chuẩn'),
        needSupport
      };
    });
  }

  function setScreen(mode) {
    const landing = $('#publicLanding');
    const login = $('#loginScreen');
    const shell = $('#appShell');
    if (!landing || !login || !shell) return;
    landing.classList.toggle('hidden', mode !== 'visitor');
    login.classList.toggle('hidden', mode !== 'auth');
    shell.classList.toggle('hidden', mode !== 'app');
  }

  function renderNav(activeRoute) {
    const nav = $('#mainNav');
    if (!nav) return;
    const groups = NAV_MENUS[role] || NAV_MENUS.student;
    nav.innerHTML = groups.map(g => `
      <span class="nav-caption">${esc(g.caption)}</span>
      ${g.items.map(it => `
        <a class="nav-link ${it.route === activeRoute ? 'active' : ''}" href="#${esc(it.route)}">
          <span class="nav-icon">${it.icon}</span>
          <span>${esc(it.text)}</span>
        </a>`).join('')}
    `).join('');
  }

  function updateChrome(route) {
    const u = currentUser();
    const meta = PAGE_META[route] || PAGE_META.dashboard;
    if ($('#roleText')) $('#roleText').textContent = u.roleLabel;
    if ($('#sideName')) $('#sideName').textContent = u.name;
    if ($('#sideRole')) $('#sideRole').textContent = `${u.roleLabel} · ${u.code}`;
    if ($('#sideAvatar')) $('#sideAvatar').textContent = u.avatar;
    if ($('#topAvatar')) $('#topAvatar').textContent = u.avatar;
    if ($('#pageLabel')) $('#pageLabel').textContent = meta.label;
    if ($('#todayLabel')) {
      $('#todayLabel').textContent = new Date().toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    renderNav(route);
  }

  // --- VIEWS ---
  function dashboardView() {
    const u = currentUser();
    const prog = getProgress();
    const totalLessons = allLessonsFlat().length;
    const completedCount = prog.completedLessons.length;
    const pct = Math.min(100, Math.round((completedCount / totalLessons) * 100));
    const qHist = getQuizHistory();
    const subs = getAllSubmissions();
    const analytics = computeStudentAnalytics();

    if (role === 'student') {
      const avgQuiz = qHist.length ? (qHist.reduce((s, x) => s + x.score10, 0) / qHist.length).toFixed(1) : '8.5';
      return `
        <div class="welcome-row">
          <div>
            <span class="eyebrow">XIN CHÀO, ${esc(u.name.toUpperCase())}</span>
            <h1 class="page-title">Hành trình kỹ năng số của bạn</h1>
            <p class="sub-title">Lớp ${esc(u.className || 'THVP-01')} · Mã SV: ${esc(u.code)} · Tiếp tục hoàn thành các học phần chuẩn.</p>
          </div>
          <a href="#lesson" class="btn btn-primary">Tiếp tục học bài →</a>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-top"><span>Tiến độ chương trình</span><div class="stat-icon">📘</div></div><div class="stat-value">${pct}%</div><div class="stat-foot">${completedCount}/${totalLessons} bài giảng hoàn thành</div></div>
          <div class="stat-card"><div class="stat-top"><span>Điểm tích lũy XP</span><div class="stat-icon">✦</div></div><div class="stat-value">${prog.xp}</div><div class="stat-foot">Cấp độ ${Math.floor(prog.xp / 100) + 1} · Học tập tích cực</div></div>
          <div class="stat-card"><div class="stat-top"><span>Điểm trắc nghiệm TB</span><div class="stat-icon">🎯</div></div><div class="stat-value">${avgQuiz}</div><div class="stat-foot">${qHist.length} lượt làm bài kiểm tra</div></div>
          <div class="stat-card"><div class="stat-top"><span>Bài thực hành</span><div class="stat-icon">⌘</div></div><div class="stat-value">${subs.length}</div><div class="stat-foot">${subs.filter(s => s.status === 'Đã chấm').length} bài đã có điểm</div></div>
        </div>
        <div class="dashboard-grid">
          <div class="panel">
            <div class="panel-head"><h3>Tiến độ 8 học phần Tin học</h3><a href="#courses">Xem tất cả →</a></div>
            ${TINHOC_DATA.courses.map(c => {
              const cLessons = c.modules.flatMap(m => m.lessons);
              const done = cLessons.filter(l => prog.completedLessons.includes(l.id)).length;
              const cp = Math.round((done / cLessons.length) * 100);
              return `
                <div class="course-row">
                  <div class="course-icon">${c.icon}</div>
                  <div class="course-info">
                    <b>${esc(c.code)} · ${esc(c.title)}</b>
                    <small>${done}/${cLessons.length} bài học · ${esc(c.description)}</small>
                    <div class="progress"><span style="width:${cp}%"></span></div>
                  </div>
                  <div class="course-percent">${cp}%</div>
                </div>`;
            }).join('')}
          </div>
          <div>
            <div class="panel">
              <div class="panel-head"><h3>Lối tắt học nhanh</h3></div>
              <div class="quick-grid dashboard-quick">
                <a class="quick-card quick-card-link" href="#flashcards"><div class="quick-icon">🗂️</div><b>Flashcard</b><p>Ôn khái niệm & phím tắt</p><span class="quick-arrow">→</span></a>
                <a class="quick-card quick-card-link" href="#quiz"><div class="quick-icon">✅</div><b>Trắc nghiệm</b><p>Bộ 10 câu ngẫu nhiên</p><span class="quick-arrow">→</span></a>
                <a class="quick-card quick-card-link" href="#practice"><div class="quick-icon">⌘</div><b>Phòng Lab</b><p>Word · Excel · Slides</p><span class="quick-arrow">→</span></a>
                <a class="quick-card quick-card-link" href="#help"><div class="quick-icon">💾</div><b>Sao lưu dữ liệu</b><p>Xuất/Nhập tiến độ JSON</p><span class="quick-arrow">→</span></a>
              </div>
            </div>
            <div class="panel">
              <div class="panel-head"><h3>Lịch sử trắc nghiệm gần đây</h3></div>
              ${qHist.length ? qHist.slice(0, 4).map(h => `
                <div class="history-item">
                  <div class="history-mark">✓</div>
                  <div class="history-copy"><b>${esc(h.courseTitle)}</b><small>${esc(h.date)} · Đúng ${h.correct}/${h.total} câu</small></div>
                  <span class="role-chip">${h.score10} đ</span>
                </div>`).join('') : '<p class="muted" style="font-size:12px">Chưa có lượt thi nào. Hãy thử sức ở mục Trắc nghiệm chương!</p>'}
            </div>
          </div>
        </div>`;
    }

    // Teacher or Admin Dashboard
    const avgClassScore = analytics.length ? (analytics.reduce((s, a) => s + a.avgScore, 0) / analytics.length).toFixed(1) : '0.0';
    const pendingSubs = subs.filter(s => s.status !== 'Đã chấm').length;
    const supportCount = analytics.filter(a => a.needSupport).length;
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">${esc(u.roleLabel.toUpperCase())}</span>
          <h1 class="page-title">${role === 'teacher' ? 'Bảng điều khiển giảng dạy' : 'Trung tâm quản trị TinHocPortal 4.0'}</h1>
          <p class="sub-title">Theo dõi tiến độ thực tế của sinh viên, chấm bài thực hành và quản lý dữ liệu học tập.</p>
        </div>
        <a href="${role === 'teacher' ? '#submissions' : '#people'}" class="btn btn-primary">${role === 'teacher' ? 'Chấm bài nộp →' : 'Quản lý tài khoản →'}</a>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-top"><span>Tổng sinh viên</span><div class="stat-icon">👥</div></div><div class="stat-value">${analytics.length}</div><div class="stat-foot">Dữ liệu đồng bộ trực tiếp</div></div>
        <div class="stat-card"><div class="stat-top"><span>Điểm năng lực TB</span><div class="stat-icon">📈</div></div><div class="stat-value">${avgClassScore}</div><div class="stat-foot">Tính từ quiz & bài thực hành</div></div>
        <div class="stat-card"><div class="stat-top"><span>Bài chờ chấm</span><div class="stat-icon">📝</div></div><div class="stat-value">${pendingSubs}</div><div class="stat-foot">Tổng ${subs.length} bài đã nộp</div></div>
        <div class="stat-card"><div class="stat-top"><span>Cần hỗ trợ thêm</span><div class="stat-icon">⚠️</div></div><div class="stat-value">${supportCount}</div><div class="stat-foot">Tiến độ &lt; 50% hoặc điểm &lt; 6.5</div></div>
      </div>
      <div class="dashboard-grid">
        <div class="panel">
          <div class="panel-head"><h3>Phân bổ năng lực sinh viên theo lớp</h3><a href="#analysis">Chi tiết phân tích →</a></div>
          <div class="bar-chart">
            ${analytics.map(a => `
              <div class="bar-col">
                <b>${a.avgScore}đ</b>
                <div class="bar-track"><i style="height:${Math.min(100, a.avgScore * 10)}%"></i></div>
                <small>${esc(a.name.split(' ').slice(-2).join(' '))}</small>
              </div>`).join('')}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Hoạt động hệ thống mới nhất</h3><a href="${role === 'admin' ? '#logs' : '#submissions'}">Xem thêm →</a></div>
          ${getLogs().slice(0, 5).map(l => `
            <div class="activity">
              <span class="activity-dot"></span>
              <div><b>${esc(l.action)}</b><small>${esc(l.user)} (${esc(l.role)}) · ${esc(l.time)}</small></div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function coursesView() {
    const prog = getProgress();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">CHƯƠNG TRÌNH CHUẨN</span>
          <h1 class="page-title">8 Học phần Tin học đại cương</h1>
          <p class="sub-title">Chọn một học phần để vào bài giảng, ôn tập Flashcard hoặc làm bài trắc nghiệm.</p>
        </div>
      </div>
      <div class="course-grid">
        ${TINHOC_DATA.courses.map(c => {
          const lessons = c.modules.flatMap(m => m.lessons);
          const done = lessons.filter(l => prog.completedLessons.includes(l.id)).length;
          const pct = Math.round((done / lessons.length) * 100);
          return `
            <article class="course-card">
              <div class="course-cover ${esc(c.color)}"><strong>${c.icon}</strong><span>${esc(c.code)}</span></div>
              <div class="course-body">
                <h3>${esc(c.title)}</h3>
                <p>${esc(c.description)}</p>
                <div class="meta-row"><span>${c.modules.length} chương · ${lessons.length} bài</span><b>${pct}%</b></div>
                <div class="progress" style="margin-bottom:13px"><span style="width:${pct}%"></span></div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button class="btn btn-primary" data-open-course="${esc(c.id)}">Vào học →</button>
                  <button class="btn btn-light" data-quiz-course="${esc(c.id)}">Trắc nghiệm</button>
                </div>
              </div>
            </article>`;
        }).join('')}
      </div>`;
  }

  function lessonView() {
    const course = TINHOC_DATA.courses.find(c => c.id === selectedCourseId) || TINHOC_DATA.courses[0];
    selectedCourseId = course.id;
    const prog = getProgress();
    const cp = getChapterPass();

    let activeModIdx = 0;
    let activeMod = course.modules[0];
    let activeLesson = activeMod.lessons[0];

    course.modules.forEach((m, idx) => {
      const found = m.lessons.find(l => l.id === selectedLessonId);
      if (found) {
        activeModIdx = idx;
        activeMod = m;
        activeLesson = found;
      }
    });
    selectedLessonId = activeLesson.id;

    const unlocked = isModuleUnlocked(course, activeModIdx);
    const isCompleted = prog.completedLessons.includes(activeLesson.id);
    const modPassed = Boolean(cp[activeMod.id]?.passed);
    const gateQuestions = (TINHOC_DATA.quizzes[course.id] || []).slice(activeModIdx * 3, activeModIdx * 3 + 3);

    return `
      <div class="toolbar" style="align-items:center">
        <select id="courseSelect" class="control" style="max-width:340px">
          ${TINHOC_DATA.courses.map(c => `<option value="${esc(c.id)}" ${c.id === course.id ? 'selected' : ''}>${esc(c.code)} – ${esc(c.title)}</option>`).join('')}
        </select>
        <a href="#flashcards" class="btn btn-light">🗂️ Ôn Flashcard học phần</a>
        <a href="#quiz" class="btn btn-outline">✅ Thi thử 10 câu</a>
      </div>
      <div class="lesson-layout">
        <aside class="lesson-list">
          <h3>${course.icon} ${esc(course.title)}</h3>
          ${course.modules.map((m, mIdx) => {
            const modOpen = isModuleUnlocked(course, mIdx);
            const passed = Boolean(cp[m.id]?.passed);
            return `
              <div class="module-title">${modOpen ? (passed ? '✅' : '📂') : '🔒'} ${esc(m.title)}</div>
              ${m.lessons.map(l => {
                const done = prog.completedLessons.includes(l.id);
                return `<div class="lesson-link ${l.id === activeLesson.id ? 'active' : ''} ${!modOpen ? 'locked' : ''}" data-lesson-id="${esc(l.id)}">${done ? '✓ ' : '• '}${esc(l.title)}</div>`;
              }).join('')}`;
          }).join('')}
        </aside>
        <section class="lesson-content lesson-content-rich">
          ${!unlocked ? `
            <div class="locked-chapter">
              <div class="gate-art"><span>🔒</span></div>
              <h2>Chương này đang tạm khóa</h2>
              <p>Để mở khóa <b>${esc(activeMod.title)}</b>, bạn cần hoàn thành bài kiểm tra nhanh cuối chương trước đó (đạt tối thiểu 2/3 câu đúng).</p>
              <button class="btn btn-primary" id="jumpPrevModBtn">Quay lại chương trước →</button>
            </div>
          ` : `
            <div class="lesson-hero-art">
              <div class="lesson-hero-icon">${course.icon}</div>
              <div>
                <span class="tag">${esc(course.code)} · ${esc(activeMod.title)}</span>
                <h2>${esc(activeLesson.title)}</h2>
                <p>Thời lượng ước tính: ${esc(activeLesson.duration)} · Trạng thái: ${isCompleted ? 'Đã hoàn thành (+XP)' : 'Đang học'}</p>
              </div>
              <div class="hero-spark">✦</div>
            </div>
            <div class="lesson-section">
              <h3><span>🎯</span> Mục tiêu bài học</h3>
              <div class="objective-card">${esc(activeLesson.objectives)}</div>
            </div>
            <div class="lesson-section">
              <h3><span>📘</span> Nội dung kiến thức trọng tâm</h3>
              ${activeLesson.content.map(p => `<p>${esc(p)}</p>`).join('')}
            </div>
            <div class="lesson-section">
              <h3><span>💡</span> Ví dụ thực tiễn</h3>
              <div class="example-rich">
                <div class="example-label">TÌNH HUỐNG ÁP DỤNG</div>
                <p>${esc(activeLesson.example)}</p>
              </div>
            </div>
            <div class="lesson-section">
              <h3><span>⚡</span> Mẹo thực hành & Lưu ý</h3>
              <ul class="lesson-tips">
                ${(activeLesson.tips || []).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
            <div class="lesson-actions">
              <button class="btn ${isCompleted ? 'btn-outline' : 'btn-primary'}" id="completeLessonBtn">
                ${isCompleted ? '✓ Đã hoàn thành bài này' : 'Đánh dấu hoàn thành (+30 XP)'}
              </button>
              <button class="btn btn-light" id="nextLessonBtn">Bài tiếp theo →</button>
            </div>
            <div class="chapter-gate ${modPassed ? 'passed' : ''}">
              <div class="gate-head">
                <div>
                  <span class="tag ${modPassed ? 'green' : 'orange'}">${modPassed ? 'ĐÃ MỞ KHÓA CHƯƠNG TIẾP THEO' : 'KIỂM TRA QUA CHƯƠNG'}</span>
                  <h3>Thử thách cuối ${esc(activeMod.title)}</h3>
                  <p>Trả lời đúng ít nhất <b>2/3 câu hỏi</b> để mở khóa chương tiếp theo.</p>
                </div>
                <div class="gate-score">${cp[activeMod.id]?.score ?? 0}/3<small>Điểm</small></div>
              </div>
              <div class="chapter-questions">
                ${gateQuestions.map((gq, qIdx) => `
                  <fieldset class="chapter-question">
                    <legend><b>Câu ${qIdx + 1}:</b> ${esc(gq.q)}</legend>
                    ${gq.options.map((opt, oIdx) => `
                      <label class="chapter-option">
                        <input type="radio" name="gate_q_${qIdx}" value="${oIdx}">
                        <span>${esc(opt)}</span>
                      </label>`).join('')}
                  </fieldset>`).join('')}
              </div>
              <button class="btn btn-primary" id="submitChapterGateBtn" data-mod-id="${esc(activeMod.id)}">Nộp bài kiểm tra chương</button>
            </div>
          `}
        </section>
      </div>`;
  }

  function flashcardsView() {
    const course = TINHOC_DATA.courses.find(c => c.id === flashState.courseId) || TINHOC_DATA.courses[0];
    flashState.courseId = course.id;
    const cards = (TINHOC_DATA.quizzes[course.id] || []).map(q => ({
      front: q.q,
      back: `${q.options[q.answer]}\n\nGiải thích: ${q.explain}`
    }));
    if (flashState.index >= cards.length) flashState.index = 0;
    const card = cards[flashState.index] || { front: 'Chưa có thẻ', back: '' };
    const pct = Math.round(((flashState.index + 1) / Math.max(1, cards.length)) * 100);

    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">ÔN TẬP CHỦ ĐỘNG</span>
          <h1 class="page-title">Flashcard ghi nhớ nhanh</h1>
          <p class="sub-title">Nhấp vào thẻ để lật xem đáp án và giải thích chi tiết.</p>
        </div>
      </div>
      <div class="flash-toolbar">
        <div class="field">
          <label>Chọn học phần ôn tập</label>
          <select id="flashCourseSelect">
            ${TINHOC_DATA.courses.map(c => `<option value="${esc(c.id)}" ${c.id === course.id ? 'selected' : ''}>${esc(c.code)} – ${esc(c.title)}</option>`).join('')}
          </select>
        </div>
        <div class="flash-summary">
          <span>Thẻ hiện tại: <b>${flashState.index + 1}/${cards.length}</b></span>
          <span>Thưởng ôn tập: <b>+5 XP / lượt lật</b></span>
        </div>
      </div>
      <div class="flash-progress">
        <div><span>Tiến độ bộ thẻ ${esc(course.title)}</span><b>${pct}%</b></div>
        <div class="progress"><span style="width:${pct}%"></span></div>
      </div>
      <div class="flash-stage">
        <div class="flash-meta"><span class="tag">${esc(course.code)}</span><span>Nhấn phím Space hoặc nhấp trực tiếp vào thẻ để lật</span></div>
        <button type="button" class="flash-card ${flashState.flipped ? 'is-flipped' : ''}" id="flipFlashcardBtn">
          <span class="flash-card-side-label">${flashState.flipped ? 'MẶT SAU · ĐÁP ÁN & GIẢI THÍCH' : 'MẶT TRƯỚC · CÂU HỎI ÔN TẬP'}</span>
          <strong>${esc(flashState.flipped ? card.back : card.front)}</strong>
          <small>${flashState.flipped ? 'Nhấp lần nữa để quay lại câu hỏi' : 'Nhấp để lật xem đáp án'}</small>
        </button>
        <div class="flash-controls">
          <button class="btn btn-outline" id="prevFlashBtn">← Thẻ trước</button>
          <button class="btn btn-light" id="flipFlashBtn2">↻ Lật thẻ</button>
          <button class="btn btn-primary" id="nextFlashBtn">Thẻ tiếp theo →</button>
        </div>
      </div>`;
  }

  function ensureQuizQuestions(courseId) {
    if (quizState.courseId !== courseId || !quizState.questions.length) {
      const bank = [...(TINHOC_DATA.quizzes[courseId] || [])];
      for (let i = bank.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bank[i], bank[j]] = [bank[j], bank[i]];
      }
      quizState = { courseId, questions: bank.slice(0, 10), answers: {}, submitted: false };
    }
  }

  function quizView() {
    ensureQuizQuestions(quizState.courseId);
    const course = TINHOC_DATA.courses.find(c => c.id === quizState.courseId) || TINHOC_DATA.courses[0];
    let correctCount = 0;
    if (quizState.submitted) {
      quizState.questions.forEach((q, idx) => {
        if (Number(quizState.answers[idx]) === q.answer) correctCount++;
      });
    }
    const score10 = quizState.questions.length ? +((correctCount / quizState.questions.length) * 10).toFixed(1) : 0;

    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">ĐÁNH GIÁ KIẾN THỨC</span>
          <h1 class="page-title">Trắc nghiệm theo học phần</h1>
          <p class="sub-title">Hệ thống chọn ngẫu nhiên 10 câu hỏi và chấm điểm tự động kèm giải thích.</p>
        </div>
      </div>
      <div class="toolbar">
        <select id="quizCourseSelect" class="control" style="max-width:340px">
          ${TINHOC_DATA.courses.map(c => `<option value="${esc(c.id)}" ${c.id === course.id ? 'selected' : ''}>${esc(c.code)} – ${esc(c.title)}</option>`).join('')}
        </select>
        <button class="btn btn-outline" id="resetQuizBtn">↻ Đổi bộ đề mới</button>
      </div>
      ${quizState.submitted ? `
        <div class="panel" style="border-color:#b8d4ff;background:#f4f8ff">
          <h3>Kết quả bài làm: ${correctCount}/${quizState.questions.length} câu đúng (${score10}/10 điểm)</h3>
          <p class="muted" style="margin:6px 0 0">Điểm số đã được lưu vào lịch sử học tập và hồ sơ phân tích năng lực.</p>
        </div>` : ''}
      <div class="quiz-card">
        ${quizState.questions.map((q, idx) => {
          const picked = quizState.answers[idx];
          const isRight = Number(picked) === q.answer;
          return `
            <div class="content-card">
              <b>Câu ${idx + 1}: ${esc(q.q)}</b>
              <div style="margin-top:10px">
                ${q.options.map((opt, oIdx) => `
                  <label class="quiz-option">
                    <input type="radio" name="quiz_q_${idx}" value="${oIdx}" ${Number(picked) === oIdx ? 'checked' : ''} ${quizState.submitted ? 'disabled' : ''}>
                    <span>${esc(opt)}</span>
                  </label>`).join('')}
              </div>
              ${quizState.submitted ? `
                <div class="feedback ${isRight ? 'good' : 'bad'}">
                  <b>${isRight ? '✓ Chính xác!' : `✕ Chưa đúng (Đáp án đúng: ${esc(q.options[q.answer])})`}</b><br>
                  ${esc(q.explain)}
                </div>` : ''}
            </div>`;
        }).join('')}
        ${!quizState.submitted ? `<button class="btn btn-primary btn-large" id="submitQuizBtn">Nộp bài & Xem điểm →</button>` : ''}
      </div>`;
  }

  function practiceView() {
    const practices = getPractices();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">THỰC HÀNH MÔ PHỎNG</span>
          <h1 class="page-title">Phòng Lab Word · Excel · PowerPoint</h1>
          <p class="sub-title">Thực hành trực tiếp trên trình duyệt và gửi kết quả nộp bài cho giảng viên.</p>
        </div>
      </div>

      <div class="content-card">
        <div class="panel-head"><h3>1. Microsoft Word Lab – Định dạng văn bản hành chính</h3><span class="tag">Word</span></div>
        <div class="lab-task"><b>Yêu cầu:</b><p>Bôi đen hoặc chọn tiêu đề báo cáo bên dưới, bật <b>In đậm</b>, chọn <b>Căn giữa</b> rồi bấm "Kiểm tra & Nộp bài Word".</p></div>
        <div class="lab-toolbar" id="wordToolbar">
          <button type="button" data-word-cmd="bold"><b>B</b> Đậm</button>
          <button type="button" data-word-cmd="italic"><i>I</i> Nghiêng</button>
          <button type="button" data-word-cmd="underline"><u>U</u> Gạch chân</button>
          <button type="button" data-word-align="left">Căn trái</button>
          <button type="button" data-word-align="center">Căn giữa</button>
          <button type="button" data-word-align="justify">Căn đều</button>
        </div>
        <div class="lab-paper" id="wordPaper" contenteditable="true" data-bold="0" data-align="left">
          <h2 id="wordHeading" style="text-align:left;font-weight:400">BÁO CÁO THỰC HÀNH TIN HỌC ĐẠI CƯƠNG</h2>
          <p>Họ và tên sinh viên: ${esc(currentUser().name)} · Lớp: ${esc(currentUser().className || 'THVP-01')}</p>
          <p>Nội dung thực hành: Chuẩn hóa phông chữ, căn lề đoạn văn và định dạng tiêu đề báo cáo khoa học.</p>
        </div>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" id="checkWordLabBtn">Kiểm tra & Nộp bài Word →</button>
        </div>
      </div>

      <div class="content-card">
        <div class="panel-head"><h3>2. Microsoft Excel Lab – Bảng tính doanh thu tự động</h3><span class="tag green">Excel</span></div>
        <div class="lab-task"><b>Yêu cầu:</b><p>Bạn có thể chỉnh sửa trực tiếp các ô <b>Số lượng</b> và <b>Đơn giá</b> (nhập số thuần), sau đó nhấn <b>Tính công thức & Kiểm tra</b>.</p></div>
        <div class="table-wrap">
          <table class="excel-grid" id="excelLabTable">
            <thead><tr><th>STT</th><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá (VNĐ)</th><th>Thành tiền (VNĐ)</th></tr></thead>
            <tbody>
              <tr><td>1</td><td>Chuột không dây</td><td contenteditable="true" data-col="qty">5</td><td contenteditable="true" data-col="price">250000</td><td data-col="total" data-raw="1250000">1.250.000</td></tr>
              <tr><td>2</td><td>Bàn phím cơ</td><td contenteditable="true" data-col="qty">3</td><td contenteditable="true" data-col="price">650000</td><td data-col="total" data-raw="1950000">1.950.000</td></tr>
              <tr><td>3</td><td>Tai nghe học tập</td><td contenteditable="true" data-col="qty">4</td><td contenteditable="true" data-col="price">320000</td><td data-col="total" data-raw="1280000">1.280.000</td></tr>
            </tbody>
            <tfoot><tr><th colspan="4" style="text-align:right">TỔNG CỘNG (=SUM):</th><th id="excelGrandTotal" data-raw="4480000">4.480.000</th></tr></tfoot>
          </table>
        </div>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-light" id="calcExcelLabBtn">ƒx Tính công thức tự động</button>
          <button class="btn btn-primary" id="submitExcelLabBtn">Kiểm tra & Nộp bài Excel →</button>
        </div>
      </div>

      <div class="content-card">
        <div class="panel-head"><h3>3. PowerPoint Lab – Thiết kế Slide mở đầu</h3><span class="tag orange">PowerPoint</span></div>
        <div class="form-grid" style="margin-bottom:14px">
          <div class="field"><label>Tiêu đề chính của Slide</label><input id="pptTitleInput" value="${esc(pptSlide.title)}"></div>
          <div class="field"><label>Phụ đề / Thông tin nhóm</label><input id="pptSubInput" value="${esc(pptSlide.subtitle)}"></div>
        </div>
        <div class="slide-preview" id="pptPreviewBox" style="background:${PPT_THEMES[pptSlide.theme]}">
          <h2>${esc(pptSlide.title)}</h2>
          <p>${esc(pptSlide.subtitle)}</p>
        </div>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-outline" id="switchPptThemeBtn">🎨 Đổi bảng màu Slide</button>
          <button class="btn btn-primary" id="submitPptLabBtn">Nộp bài thiết kế Slide →</button>
        </div>
      </div>

      ${practices.length > 3 ? `
        <div class="content-card">
          <h3>Bài thực hành bổ sung từ giảng viên</h3>
          <div class="mini-grid" style="margin-top:12px">
            ${practices.slice(3).map(p => `
              <div class="mini-card">
                <span class="tag">${esc(p.tool)}</span>
                <b style="display:block;margin-top:8px">${esc(p.title)}</b>
                <p>${esc(p.description)}</p>
                <button class="small-btn" data-quick-submit="${esc(p.id)}">Nộp nhanh bài này →</button>
              </div>`).join('')}
          </div>
        </div>` : ''}`;
  }

  function submissionsView() {
    const subs = getAllSubmissions();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">QUẢN LÝ SẢN PHẨM</span>
          <h1 class="page-title">${role === 'teacher' ? 'Chấm điểm bài thực hành sinh viên' : 'Lịch sử bài thực hành đã nộp'}</h1>
          <p class="sub-title">Theo dõi trạng thái nộp bài, điểm số và nhận xét chi tiết.</p>
        </div>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mã SV</th><th>Sinh viên</th><th>Bài thực hành</th><th>Thời gian nộp</th><th>Trạng thái</th><th>Điểm</th><th>Nhận xét</th>${role === 'teacher' ? '<th>Thao tác</th>' : ''}</tr></thead>
            <tbody>
              ${subs.length ? subs.map(s => `
                <tr>
                  <td><b>${esc(s.studentCode || 'SV')}</b></td>
                  <td>${esc(s.student)}</td>
                  <td>${esc(s.practiceTitle)}</td>
                  <td>${esc(s.submittedAt)}</td>
                  <td><span class="status ${s.status === 'Đã chấm' ? '' : 'pending'}">${esc(s.status)}</span></td>
                  <td><b>${esc(s.score)}</b></td>
                  <td>${esc(s.feedback || '—')}</td>
                  ${role === 'teacher' ? `<td><button class="small-btn" data-grade-sub="${esc(s.id)}">Chấm điểm</button></td>` : ''}
                </tr>`).join('') : `<tr><td colspan="8" style="text-align:center">Chưa có bài nộp nào.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function assignmentsView() {
    const practices = getPractices();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">GIẢNG VIÊN</span>
          <h1 class="page-title">Giao bài thực hành mới</h1>
          <p class="sub-title">Tạo đề bài thực hành mới để sinh viên luyện tập trên cổng học tập.</p>
        </div>
      </div>
      <div class="panel">
        <h3>Tạo bài thực hành</h3>
        <form id="createPracticeForm" class="form-grid" style="margin-top:12px">
          <div class="field"><label>Tên bài thực hành</label><input name="title" required placeholder="Ví dụ: Lập bảng thống kê điểm bằng hàm IF và COUNTIF"></div>
          <div class="field"><label>Công cụ phần mềm</label><select name="tool"><option>Word</option><option>Excel</option><option>PowerPoint</option></select></div>
          <div class="field full"><label>Mô tả yêu cầu chi tiết</label><textarea name="description" required placeholder="Nhập hướng dẫn các bước thực hiện cho sinh viên..."></textarea></div>
          <div class="field full"><button type="submit" class="btn btn-primary" style="width:max-content">+ Đăng bài thực hành</button></div>
        </form>
      </div>
      <div class="panel">
        <h3>Danh sách bài thực hành hiện có (${practices.length})</h3>
        <div class="mini-grid" style="margin-top:12px">
          ${practices.map(p => `
            <div class="mini-card">
              <span class="tag">${esc(p.tool)} · ${esc(p.level || 'Cơ bản')}</span>
              <b style="display:block;margin-top:8px">${esc(p.title)}</b>
              <p>${esc(p.description)}</p>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function lessonsAdminView() {
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">BIÊN SOẠN HỌC LIỆU</span>
          <h1 class="page-title">Soạn giáo án & Bài giảng bổ sung</h1>
          <p class="sub-title">Thêm bài giảng mới trực tiếp vào một học phần hiện có.</p>
        </div>
      </div>
      <div class="panel">
        <form id="createLessonForm" class="form-grid">
          <div class="field"><label>Thuộc học phần</label>
            <select name="courseId">
              ${TINHOC_DATA.courses.map(c => `<option value="${esc(c.id)}">${esc(c.code)} – ${esc(c.title)}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Tiêu đề bài giảng mới</label><input name="title" required placeholder="Ví dụ: Ứng dụng PivotTable phân tích dữ liệu"></div>
          <div class="field full"><label>Mục tiêu bài học</label><input name="objectives" required placeholder="Nắm được cách tạo bảng tổng hợp nhanh từ dữ liệu lớn"></div>
          <div class="field full"><label>Nội dung chính</label><textarea name="content" required placeholder="Nhập nội dung kiến thức trọng tâm..."></textarea></div>
          <div class="field full"><button type="submit" class="btn btn-primary" style="width:max-content">+ Thêm vào chương trình</button></div>
        </form>
      </div>`;
  }

  function analysisView() {
    const analytics = computeStudentAnalytics();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">DỮ LIỆU ĐỒNG BỘ THỜI GIAN THỰC</span>
          <h1 class="page-title">Phân tích năng lực & Cảnh báo học tập</h1>
          <p class="sub-title">Tổng hợp tự động từ tiến độ bài giảng, kết quả trắc nghiệm và điểm thực hành của từng sinh viên.</p>
        </div>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mã SV</th><th>Họ và tên</th><th>Lớp</th><th>Tiến độ bài học</th><th>Lượt Quiz</th><th>Bài thực hành</th><th>Điểm TB</th><th>Đánh giá</th><th>Hồ sơ</th></tr></thead>
            <tbody>
              ${analytics.map(a => `
                <tr>
                  <td><b>${esc(a.code)}</b></td>
                  <td>${esc(a.name)}</td>
                  <td>${esc(a.className)}</td>
                  <td>${a.lessonPct}%</td>
                  <td>${a.quizCount}</td>
                  <td>${a.submittedCount}</td>
                  <td><b>${a.avgScore}</b></td>
                  <td><span class="status ${a.needSupport ? 'pending' : ''}">${esc(a.statusLabel)}</span></td>
                  <td><button class="small-btn" data-view-competency="${esc(a.id)}">Xem chi tiết</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function achievementsView() {
    const prog = getProgress();
    const cp = getChapterPass();
    const qHist = getQuizHistory();
    const passedChaptersCount = Object.values(cp).filter(x => x && x.passed).length;

    const badges = [
      { icon: '🌱', title: 'Khởi hành kỹ năng số', desc: 'Hoàn thành bài giảng đầu tiên trên hệ thống', unlocked: prog.completedLessons.length >= 1 },
      { icon: '🏅', title: 'Chinh phục chương', desc: 'Vượt qua ít nhất 1 bài kiểm tra mở khóa chương', unlocked: passedChaptersCount > 0 },
      { icon: '🎯', title: 'Chuyên gia trắc nghiệm', desc: 'Đạt từ 8.0 điểm trở lên trong một bài thi trắc nghiệm', unlocked: qHist.some(q => q.score10 >= 8) },
      { icon: '⚡', title: 'Học giả tích cực (300+ XP)', desc: 'Tích lũy tối thiểu 300 điểm kinh nghiệm học tập', unlocked: prog.xp >= 300 }
    ];

    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">THÀNH TÍCH CÁ NHÂN</span>
          <h1 class="page-title">Huy hiệu & Điểm kinh nghiệm</h1>
          <p class="sub-title">Tổng điểm hiện tại: <b>${prog.xp} XP</b> · Đã mở khóa <b>${passedChaptersCount}</b> chương học.</p>
        </div>
      </div>
      <div class="panel">
        ${badges.map(b => `
          <div class="achievement">
            <div class="achievement-icon" style="${b.unlocked ? '' : 'filter:grayscale(1);opacity:.45'}">${b.icon}</div>
            <div style="flex:1">
              <b>${esc(b.title)}</b>
              <small>${esc(b.desc)}</small>
            </div>
            <span class="status ${b.unlocked ? '' : 'neutral'}">${b.unlocked ? 'Đã đạt được' : 'Chưa mở khóa'}</span>
          </div>`).join('')}
      </div>`;
  }

  function peopleView(filterText = '') {
    const users = getUsers();
    const q = filterText.trim().toLowerCase();
    const filtered = users.filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.code.toLowerCase().includes(q));

    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">QUẢN TRỊ TÀI KHOẢN</span>
          <h1 class="page-title">Danh sách người dùng hệ thống</h1>
          <p class="sub-title">Quản lý tài khoản sinh viên, giảng viên và quản trị viên theo mã định danh duy nhất.</p>
        </div>
        <button class="btn btn-primary" id="openAddUserModalBtn">+ Thêm tài khoản</button>
      </div>
      <div class="toolbar">
        <input id="userSearchInput" class="search-box" placeholder="Tìm theo tên, email hoặc mã số..." value="${esc(filterText)}">
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mã số</th><th>Họ và tên</th><th>Email</th><th>Vai trò</th><th>Lớp / Đơn vị</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              ${filtered.map(u => `
                <tr>
                  <td><b>${esc(u.code)}</b></td>
                  <td>${esc(u.name)}</td>
                  <td>${esc(u.email)}</td>
                  <td>${u.role === 'student' ? 'Sinh viên' : u.role === 'teacher' ? 'Giảng viên' : 'Quản trị viên'}</td>
                  <td>${esc(u.className || '-')}</td>
                  <td><span class="status ${u.status === 'Hoạt động' ? '' : 'pending'}">${esc(u.status)}</span></td>
                  <td style="display:flex;gap:6px">
                    <button class="small-btn" data-toggle-user-id="${esc(u.id)}">Đổi trạng thái</button>
                    <button class="small-btn danger-btn" data-delete-user-id="${esc(u.id)}">Xóa</button>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function logsView() {
    const logs = getLogs();
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">GIÁM SÁT HỆ THỐNG</span>
          <h1 class="page-title">Nhật ký thao tác & Hoạt động</h1>
          <p class="sub-title">Ghi nhận các thay đổi dữ liệu và tương tác quan trọng trên TinHocPortal 4.0.</p>
        </div>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Vai trò</th><th>Hành động</th><th>Kết quả</th></tr></thead>
            <tbody>
              ${logs.map(l => `
                <tr>
                  <td>${esc(l.time)}</td>
                  <td><b>${esc(l.user)}</b></td>
                  <td>${esc(l.role)}</td>
                  <td>${esc(l.action)}</td>
                  <td><span class="status">${esc(l.status)}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function helpView() {
    return `
      <div class="welcome-row">
        <div>
          <span class="eyebrow">TRỢ GIÚP & BẢO TOÀN DỮ LIỆU</span>
          <h1 class="page-title">Hướng dẫn sử dụng & Sao lưu dữ liệu</h1>
          <p class="sub-title">TinHocPortal 4.0 lưu tiến độ trực tiếp trên trình duyệt. Hãy xuất bản sao lưu JSON định kỳ để không mất dữ liệu khi đổi máy hoặc xóa cache.</p>
        </div>
      </div>
      <div class="panel">
        <h3>Sao lưu & Khôi phục dữ liệu học tập (JSON)</h3>
        <p class="muted" style="line-height:1.7">Tải toàn bộ tiến độ học tập, điểm trắc nghiệm, bài thực hành đã nộp và danh sách tài khoản thành một tệp <code>.json</code>.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
          <button class="btn btn-primary" id="exportBackupBtn">⬇ Xuất bản sao lưu (.json)</button>
          <label class="btn btn-outline" style="cursor:pointer">
            ⬆ Khôi phục từ tệp (.json)
            <input type="file" id="importBackupInput" accept=".json,application/json" class="hidden">
          </label>
        </div>
      </div>
      <div class="panel">
        <h3>Quy trình học tập khuyến nghị</h3>
        <ul style="line-height:1.9;color:#4f5d75">
          <li><b>Bước 1:</b> Đọc bài giảng theo từng chương và làm bài kiểm tra 3 câu cuối chương (đạt từ 2/3 câu) để mở khóa chương tiếp theo.</li>
          <li><b>Bước 2:</b> Dùng tính năng <b>Flashcard</b> để ghi nhớ phím tắt và cú pháp hàm Excel.</li>
          <li><b>Bước 3:</b> Luyện tập trực tiếp tại <b>Phòng Lab Word · Excel · PowerPoint</b> và nộp bài cho giảng viên chấm điểm.</li>
          <li><b>Bước 4:</b> Làm bài <b>Trắc nghiệm 10 câu</b> để đánh giá năng lực tổng hợp của từng học phần.</li>
        </ul>
      </div>`;
  }

  function renderPage() {
    const rawHash = (location.hash || '#dashboard').replace('#', '').split('?')[0];
    const meta = PAGE_META[rawHash];
    const route = meta && meta.roles.includes(role) ? rawHash : 'dashboard';
    updateChrome(route);

    const app = $('#app');
    if (!app) return;

    const views = {
      dashboard: dashboardView,
      courses: coursesView,
      lesson: lessonView,
      flashcards: flashcardsView,
      quiz: quizView,
      practice: practiceView,
      submissions: submissionsView,
      assignments: assignmentsView,
      lessonsAdmin: lessonsAdminView,
      analysis: analysisView,
      achievements: achievementsView,
      people: peopleView,
      logs: logsView,
      help: helpView
    };

    app.innerHTML = (views[route] || dashboardView)();
    bindPageEvents(route);
  }

  function bindPageEvents(route) {
    // Courses page actions
    $$('[data-open-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedCourseId = btn.dataset.openCourse;
        const c = TINHOC_DATA.courses.find(x => x.id === selectedCourseId);
        if (c) selectedLessonId = c.modules[0].lessons[0].id;
        location.hash = '#lesson';
      });
    });
    $$('[data-quiz-course]').forEach(btn => {
      btn.addEventListener('click', () => {
        quizState.courseId = btn.dataset.quizCourse;
        quizState.questions = [];
        location.hash = '#quiz';
      });
    });

    // Lesson view events
    $('#courseSelect')?.addEventListener('change', e => {
      selectedCourseId = e.target.value;
      const c = TINHOC_DATA.courses.find(x => x.id === selectedCourseId);
      if (c) selectedLessonId = c.modules[0].lessons[0].id;
      renderPage();
    });

    $$('[data-lesson-id]').forEach(el => {
      el.addEventListener('click', () => {
        if (el.classList.contains('locked')) {
          toast('Vui lòng vượt qua bài kiểm tra cuối chương trước để mở khóa!');
          return;
        }
        selectedLessonId = el.dataset.lessonId;
        renderPage();
      });
    });

    $('#jumpPrevModBtn')?.addEventListener('click', () => {
      const course = TINHOC_DATA.courses.find(c => c.id === selectedCourseId) || TINHOC_DATA.courses[0];
      const idx = course.modules.findIndex(m => m.lessons.some(l => l.id === selectedLessonId));
      if (idx > 0) {
        selectedLessonId = course.modules[idx - 1].lessons[0].id;
        renderPage();
      }
    });

    $('#completeLessonBtn')?.addEventListener('click', () => {
      const prog = getProgress();
      if (!prog.completedLessons.includes(selectedLessonId)) {
        prog.completedLessons.push(selectedLessonId);
        prog.xp += 30;
        saveProgress(prog);
        addLog(`Hoàn thành bài giảng ${selectedLessonId}`);
        toast('Đã ghi nhận hoàn thành bài học (+30 XP)!');
        renderPage();
      }
    });

    $('#nextLessonBtn')?.addEventListener('click', () => {
      const flat = allLessonsFlat();
      const idx = flat.findIndex(x => x.lesson.id === selectedLessonId);
      if (idx >= 0 && idx < flat.length - 1) {
        const next = flat[idx + 1];
        if (!isModuleUnlocked(next.course, next.moduleIndex)) {
          toast('Hãy hoàn thành bài kiểm tra cuối chương bên dưới để mở khóa chương tiếp theo!');
          return;
        }
        selectedCourseId = next.course.id;
        selectedLessonId = next.lesson.id;
        renderPage();
      } else {
        toast('Bạn đã đi đến bài học cuối cùng của chương trình!');
      }
    });

    $('#submitChapterGateBtn')?.addEventListener('click', e => {
      const modId = e.currentTarget.dataset.modId;
      const course = TINHOC_DATA.courses.find(c => c.id === selectedCourseId) || TINHOC_DATA.courses[0];
      const modIdx = course.modules.findIndex(m => m.id === modId);
      const gateQuestions = (TINHOC_DATA.quizzes[course.id] || []).slice(modIdx * 3, modIdx * 3 + 3);
      let score = 0;
      gateQuestions.forEach((q, idx) => {
        const picked = $(`input[name="gate_q_${idx}"]:checked`);
        if (picked && Number(picked.value) === q.answer) score++;
      });
      const passed = score >= 2;
      const cp = getChapterPass();
      cp[modId] = { passed, score };
      saveChapterPass(cp);
      if (passed) {
        const prog = getProgress();
        prog.xp += 40;
        saveProgress(prog);
        addLog(`Mở khóa chương sau ${modId} (${score}/3 câu)`);
        toast(`Chúc mừng! Bạn đạt ${score}/3 câu và đã mở khóa chương tiếp theo (+40 XP).`);
      } else {
        toast(`Bạn đạt ${score}/3 câu. Cần tối thiểu 2/3 câu đúng để mở khóa chương tiếp theo.`);
      }
      renderPage();
    });

    // Flashcards
    $('#flashCourseSelect')?.addEventListener('change', e => {
      flashState = { courseId: e.target.value, index: 0, flipped: false };
      renderPage();
    });
    const flipAction = () => {
      flashState.flipped = !flashState.flipped;
      if (flashState.flipped) {
        const prog = getProgress();
        prog.xp += 5;
        saveProgress(prog);
      }
      renderPage();
    };
    $('#flipFlashcardBtn')?.addEventListener('click', flipAction);
    $('#flipFlashBtn2')?.addEventListener('click', flipAction);
    $('#prevFlashBtn')?.addEventListener('click', () => {
      const len = (TINHOC_DATA.quizzes[flashState.courseId] || []).length || 1;
      flashState.index = (flashState.index - 1 + len) % len;
      flashState.flipped = false;
      renderPage();
    });
    $('#nextFlashBtn')?.addEventListener('click', () => {
      const len = (TINHOC_DATA.quizzes[flashState.courseId] || []).length || 1;
      flashState.index = (flashState.index + 1) % len;
      flashState.flipped = false;
      renderPage();
    });

    // Quiz
    $('#quizCourseSelect')?.addEventListener('change', e => {
      quizState.courseId = e.target.value;
      quizState.questions = [];
      renderPage();
    });
    $('#resetQuizBtn')?.addEventListener('click', () => {
      quizState.questions = [];
      renderPage();
    });
    $$('input[name^="quiz_q_"]').forEach(inp => {
      inp.addEventListener('change', e => {
        const idx = e.target.name.replace('quiz_q_', '');
        quizState.answers[idx] = Number(e.target.value);
      });
    });
    $('#submitQuizBtn')?.addEventListener('click', () => {
      quizState.submitted = true;
      let correct = 0;
      quizState.questions.forEach((q, idx) => {
        if (Number(quizState.answers[idx]) === q.answer) correct++;
      });
      const score10 = +((correct / Math.max(1, quizState.questions.length)) * 10).toFixed(1);
      const course = TINHOC_DATA.courses.find(c => c.id === quizState.courseId) || TINHOC_DATA.courses[0];
      const hist = getQuizHistory();
      hist.unshift({
        courseId: course.id,
        courseTitle: course.title,
        correct,
        total: quizState.questions.length,
        score10,
        date: new Date().toLocaleDateString('vi-VN')
      });
      store.set('quizHistory', hist.slice(0, 30));
      const prog = getProgress();
      prog.xp += correct * 10;
      saveProgress(prog);
      addLog(`Hoàn thành trắc nghiệm ${course.code} (${score10} điểm)`);
      toast(`Đã nộp bài! Bạn đạt ${score10}/10 điểm.`);
      renderPage();
    });

    // Word Lab (DOM-state based, avoiding deprecated document.execCommand fragility)
    $$('[data-word-cmd]').forEach(btn => {
      btn.addEventListener('click', () => {
        const heading = $('#wordHeading');
        const paper = $('#wordPaper');
        if (!heading || !paper) return;
        const cmd = btn.dataset.wordCmd;
        if (cmd === 'bold') {
          const isBold = paper.dataset.bold === '1';
          paper.dataset.bold = isBold ? '0' : '1';
          heading.style.fontWeight = isBold ? '400' : '800';
          btn.classList.toggle('active', !isBold);
        } else if (cmd === 'italic') {
          const isIt = heading.style.fontStyle === 'italic';
          heading.style.fontStyle = isIt ? 'normal' : 'italic';
          btn.classList.toggle('active', !isIt);
        } else if (cmd === 'underline') {
          const isUn = heading.style.textDecoration === 'underline';
          heading.style.textDecoration = isUn ? 'none' : 'underline';
          btn.classList.toggle('active', !isUn);
        }
      });
    });

    $$('[data-word-align]').forEach(btn => {
      btn.addEventListener('click', () => {
        const heading = $('#wordHeading');
        const paper = $('#wordPaper');
        if (!heading || !paper) return;
        const align = btn.dataset.wordAlign;
        paper.dataset.align = align;
        heading.style.textAlign = align;
        $$('[data-word-align]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    $('#checkWordLabBtn')?.addEventListener('click', () => {
      const paper = $('#wordPaper');
      const isBold = paper?.dataset.bold === '1';
      const isCenter = paper?.dataset.align === 'center';
      if (!isBold || !isCenter) {
        toast('Gợi ý: Hãy bật nút Đậm và Căn giữa cho tiêu đề báo cáo trước khi nộp!');
        return;
      }
      const u = currentUser();
      saveSubmission({
        id: 'sub-' + Date.now(),
        student: u.name,
        studentCode: u.code,
        practiceId: 'pr-word-1',
        practiceTitle: 'Định dạng văn bản hành chính & tiêu đề báo cáo',
        submittedAt: new Date().toLocaleString('vi-VN'),
        status: 'Đã chấm',
        score: '9.5',
        feedback: 'Đạt chuẩn định dạng tiêu đề in đậm và căn giữa.'
      });
      addLog('Nộp bài thực hành Word Lab');
      toast('Tuyệt vời! Bài thực hành Word đạt 9.5 điểm và đã lưu.');
    });

    // Excel Lab (raw number parsing before formatting)
    const recalcExcel = () => {
      const table = $('#excelLabTable');
      if (!table) return 0;
      let grand = 0;
      $$('tbody tr', table).forEach(tr => {
        const qtyCell = $('[data-col="qty"]', tr);
        const priceCell = $('[data-col="price"]', tr);
        const totalCell = $('[data-col="total"]', tr);
        const qty = parseFloat((qtyCell?.textContent || '0').replace(/[^\d.-]/g, '')) || 0;
        const price = parseFloat((priceCell?.textContent || '0').replace(/[^\d.-]/g, '')) || 0;
        const rowTotal = qty * price;
        grand += rowTotal;
        if (totalCell) {
          totalCell.dataset.raw = String(rowTotal);
          totalCell.textContent = rowTotal.toLocaleString('vi-VN');
        }
      });
      const grandEl = $('#excelGrandTotal');
      if (grandEl) {
        grandEl.dataset.raw = String(grand);
        grandEl.textContent = grand.toLocaleString('vi-VN');
      }
      return grand;
    };

    $('#calcExcelLabBtn')?.addEventListener('click', () => {
      const total = recalcExcel();
      toast(`Đã tính lại công thức! Tổng cộng = ${total.toLocaleString('vi-VN')} VNĐ`);
    });

    $('#submitExcelLabBtn')?.addEventListener('click', () => {
      const total = recalcExcel();
      const u = currentUser();
      saveSubmission({
        id: 'sub-' + Date.now(),
        student: u.name,
        studentCode: u.code,
        practiceId: 'pr-excel-1',
        practiceTitle: `Tính thành tiền và tổng doanh thu (Tổng: ${total.toLocaleString('vi-VN')}đ)`,
        submittedAt: new Date().toLocaleString('vi-VN'),
        status: 'Đã chấm',
        score: '9.5',
        feedback: 'Công thức tính thành tiền và hàm SUM chính xác.'
      });
      addLog('Nộp bài thực hành Excel Lab');
      toast('Đã nộp bài thực hành Excel (9.5 điểm)!');
    });

    // PowerPoint Lab
    $('#pptTitleInput')?.addEventListener('input', e => {
      pptSlide.title = e.target.value;
      const h2 = $('#pptPreviewBox h2');
      if (h2) h2.textContent = pptSlide.title;
    });
    $('#pptSubInput')?.addEventListener('input', e => {
      pptSlide.subtitle = e.target.value;
      const p = $('#pptPreviewBox p');
      if (p) p.textContent = pptSlide.subtitle;
    });
    $('#switchPptThemeBtn')?.addEventListener('click', () => {
      pptSlide.theme = (pptSlide.theme + 1) % PPT_THEMES.length;
      const box = $('#pptPreviewBox');
      if (box) box.style.background = PPT_THEMES[pptSlide.theme];
    });
    $('#submitPptLabBtn')?.addEventListener('click', () => {
      const u = currentUser();
      saveSubmission({
        id: 'sub-' + Date.now(),
        student: u.name,
        studentCode: u.code,
        practiceId: 'pr-ppt-1',
        practiceTitle: `Thiết kế slide: ${pptSlide.title || 'Slide mở đầu'}`,
        submittedAt: new Date().toLocaleString('vi-VN'),
        status: 'Chờ chấm',
        score: '-',
        feedback: ''
      });
      addLog('Nộp bài thực hành PowerPoint Lab');
      toast('Đã gửi bài thiết kế Slide cho giảng viên!');
    });

    $$('[data-quick-submit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = getPractices().find(x => x.id === btn.dataset.quickSubmit);
        if (!pr) return;
        const u = currentUser();
        saveSubmission({
          id: 'sub-' + Date.now(),
          student: u.name,
          studentCode: u.code,
          practiceId: pr.id,
          practiceTitle: pr.title,
          submittedAt: new Date().toLocaleString('vi-VN'),
          status: 'Chờ chấm',
          score: '-',
          feedback: ''
        });
        toast(`Đã nộp bài: ${pr.title}`);
      });
    });

    // Teacher grading modal
    $$('[data-grade-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sub = getAllSubmissions().find(s => s.id === btn.dataset.gradeSub);
        if (!sub) return;
        openModal(
          `Chấm điểm: ${sub.student}`,
          `<div class="form-grid">
            <div class="field"><label>Điểm số (thang 10)</label><input id="gradeScoreInput" type="number" step="0.5" min="0" max="10" value="${sub.score !== '-' ? esc(sub.score) : '8.5'}"></div>
            <div class="field full"><label>Nhận xét của giảng viên</label><textarea id="gradeFeedbackInput">${esc(sub.feedback || 'Hoàn thành tốt yêu cầu thực hành.')}</textarea></div>
          </div>`,
          `<button type="button" class="btn btn-primary" id="saveGradeBtn">Lưu điểm</button>`
        );
        $('#saveGradeBtn')?.addEventListener('click', () => {
          sub.score = $('#gradeScoreInput')?.value || '8.5';
          sub.feedback = $('#gradeFeedbackInput')?.value || '';
          sub.status = 'Đã chấm';
          saveSubmission(sub);
          addLog(`Chấm điểm ${sub.score} cho ${sub.student}`);
          closeModal();
          toast('Đã lưu điểm và nhận xét!');
          renderPage();
        });
      });
    });

    // Teacher create practice & lesson
    $('#createPracticeForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = getPractices();
      list.push({
        id: 'pr-' + Date.now(),
        title: String(fd.get('title') || '').trim(),
        tool: String(fd.get('tool') || 'Word'),
        level: 'Nâng cao',
        duration: '20 phút',
        description: String(fd.get('description') || '').trim()
      });
      savePractices(list);
      addLog(`Tạo bài thực hành mới: ${fd.get('title')}`);
      toast('Đã đăng bài thực hành mới!');
      renderPage();
    });

    $('#createLessonForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const course = TINHOC_DATA.courses.find(c => c.id === fd.get('courseId'));
      if (course) {
        course.modules[0].lessons.push({
          id: 'l-custom-' + Date.now(),
          title: String(fd.get('title') || '').trim(),
          duration: '15 phút',
          objectives: String(fd.get('objectives') || '').trim(),
          content: [String(fd.get('content') || '').trim()],
          example: 'Áp dụng trực tiếp vào bài tập thực hành trên lớp.',
          tips: ['Ôn tập lại các bước chính sau giờ học.']
        });
        addLog(`Thêm bài giảng vào ${course.code}`);
        toast('Đã thêm bài giảng vào chương trình!');
        e.target.reset();
      }
    });

    // Competency detail modal (synced with computeStudentAnalytics)
    $$('[data-view-competency]').forEach(btn => {
      btn.addEventListener('click', () => {
        const student = computeStudentAnalytics().find(a => a.id === btn.dataset.viewCompetency);
        if (!student) return;
        openModal(
          `Hồ sơ năng lực: ${student.name}`,
          `<p><b>Mã sinh viên:</b> ${esc(student.code)} · <b>Lớp:</b> ${esc(student.className)}</p>
           <p><b>Tiến độ học liệu:</b> ${student.lessonPct}%</p>
           <p><b>Điểm trung bình tổng hợp:</b> ${student.avgScore}/10</p>
           <p><b>Số lượt trắc nghiệm:</b> ${student.quizCount} · <b>Bài thực hành đã nộp:</b> ${student.submittedCount}</p>
           <p><b>Khuyến nghị:</b> ${student.needSupport ? 'Cần nhắc nhở hoàn thành thêm bài giảng và luyện tập Lab.' : 'Duy trì nhịp độ học tập tốt, sẵn sàng cho bài đánh giá cuối kỳ.'}</p>`
        );
      });
    });

    // Admin Users management (ID-based operations prevent search-filter index mismatch)
    $('#userSearchInput')?.addEventListener('input', e => {
      const val = e.target.value;
      const app = $('#app');
      if (app) {
        app.innerHTML = peopleView(val);
        bindPageEvents('people');
        const inp = $('#userSearchInput');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(val.length, val.length);
        }
      }
    });

    $$('[data-toggle-user-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const users = getUsers();
        const u = users.find(x => x.id === btn.dataset.toggleUserId);
        if (!u) return;
        u.status = u.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động';
        saveUsers(users);
        addLog(`Đổi trạng thái tài khoản ${u.code} sang ${u.status}`);
        toast(`Đã cập nhật trạng thái: ${u.status}`);
        renderPage();
      });
    });

    $$('[data-delete-user-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const users = getUsers();
        const target = users.find(x => x.id === btn.dataset.deleteUserId);
        if (!target) return;
        if (target.email === 'admin@tinhocportal.vn') {
          toast('Không thể xóa tài khoản quản trị mặc định!');
          return;
        }
        saveUsers(users.filter(x => x.id !== target.id));
        addLog(`Xóa tài khoản ${target.name} (${target.code})`);
        toast(`Đã xóa tài khoản ${target.name}`);
        renderPage();
      });
    });

    $('#openAddUserModalBtn')?.addEventListener('click', () => {
      openModal(
        'Thêm tài khoản mới',
        `<div class="form-grid">
          <div class="field"><label>Họ và tên</label><input id="newUserName" placeholder="Nguyễn Văn B"></div>
          <div class="field"><label>Email</label><input id="newUserEmail" type="email" placeholder="sinhvien@tinhocportal.vn"></div>
          <div class="field"><label>Vai trò</label><select id="newUserRole"><option value="student">Sinh viên</option><option value="teacher">Giảng viên</option><option value="admin">Quản trị viên</option></select></div>
          <div class="field"><label>Lớp / Đơn vị</label><input id="newUserClass" value="THVP-01"></div>
        </div>`,
        `<button type="button" class="btn btn-primary" id="confirmAddUserBtn">Tạo tài khoản</button>`
      );
      $('#confirmAddUserBtn')?.addEventListener('click', () => {
        const name = ($('#newUserName')?.value || '').trim();
        const email = ($('#newUserEmail')?.value || '').trim();
        const uRole = $('#newUserRole')?.value || 'student';
        const className = ($('#newUserClass')?.value || 'THVP-01').trim();
        if (!name || !email) {
          toast('Vui lòng nhập đầy đủ họ tên và email!');
          return;
        }
        const users = getUsers();
        const prefix = uRole === 'student' ? 'SV' : uRole === 'teacher' ? 'GV' : 'QT';
        const code = prefix + String(Math.floor(10000 + Math.random() * 90000));
        users.push({ id: 'u-' + Date.now(), code, name, email, role: uRole, className, status: 'Hoạt động', progress: 0 });
        saveUsers(users);
        addLog(`Tạo tài khoản mới ${name} (${code})`);
        closeModal();
        toast(`Đã tạo tài khoản ${name} (${code})`);
        renderPage();
      });
    });

    // Backup & Restore JSON
    $('#exportBackupBtn')?.addEventListener('click', () => {
      const dataStr = store.exportAll();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `TinHocPortal4_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Đã tải xuống tệp sao lưu dữ liệu (.json)!');
    });

    $('#importBackupInput')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importAll(String(reader.result || ''));
          toast('Khôi phục dữ liệu thành công! Đang tải lại giao diện...');
          setTimeout(() => location.reload(), 600);
        } catch (err) {
          toast('Lỗi đọc tệp sao lưu: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  }

  // --- AUTH & SHELL EVENTS ---
  function enterRole(newRole, studentEmail = '') {
    role = newRole;
    activeStudentEmail = studentEmail.trim().toLowerCase();
    localStorage.setItem(STORAGE_PREFIX + 'role', role);
    localStorage.setItem(STORAGE_PREFIX + 'activeStudentEmail', activeStudentEmail);
    setScreen('app');
    renderPage();
  }

  function initAuthAndChrome() {
    const goAuth = (isReg = false) => {
      registerMode = isReg;
      $('#registerNameWrap')?.classList.toggle('hidden', !registerMode);
      $('#registerExtra')?.classList.toggle('hidden', !registerMode);
      if ($('#loginBtn')) $('#loginBtn').innerHTML = registerMode ? 'Tạo tài khoản sinh viên <span>→</span>' : 'Đăng nhập <span>→</span>';
      if ($('#authModeBtn')) $('#authModeBtn').innerHTML = registerMode ? 'Đã có tài khoản? <b>Đăng nhập ngay</b>' : 'Chưa có tài khoản? <b>Đăng ký sinh viên</b>';
      setScreen('auth');
    };

    $('#publicLogin')?.addEventListener('click', () => goAuth(false));
    $('#publicRegister')?.addEventListener('click', () => goAuth(true));
    $('#heroRegister')?.addEventListener('click', () => goAuth(false));
    $('#bottomRegister')?.addEventListener('click', () => goAuth(true));
    $('#heroExplore')?.addEventListener('click', () => $('#publicCourses')?.scrollIntoView({ behavior: 'smooth' }));
    $('#backLanding')?.addEventListener('click', () => setScreen('visitor'));

    $('#authModeBtn')?.addEventListener('click', () => goAuth(!registerMode));

    $$('[data-demo]').forEach(btn => {
      btn.addEventListener('click', () => {
        const acc = DEMO_ACCOUNTS[btn.dataset.demo];
        if (!acc) return;
        if ($('#authEmail')) $('#authEmail').value = acc.email;
        if ($('#authPassword')) $('#authPassword').value = acc.password;
        toast(`Đã điền tài khoản demo: ${acc.name}`);
      });
    });

    $('#loginBtn')?.addEventListener('click', () => {
      const email = ($('#authEmail')?.value || '').trim().toLowerCase();
      const pass = $('#authPassword')?.value || '';
      if (!email || !pass) {
        toast('Vui lòng nhập email và mật khẩu!');
        return;
      }

      if (registerMode) {
        const name = ($('#demoName')?.value || '').trim() || 'Sinh viên mới';
        const className = ($('#authClass')?.value || '').trim() || 'THVP-01';
        const users = getUsers();
        if (users.some(u => u.email.toLowerCase() === email)) {
          toast('Email này đã được đăng ký!');
          return;
        }
        const code = 'SV' + String(Math.floor(100000 + Math.random() * 900000));
        users.push({ id: 'u-' + Date.now(), code, name, email, role: 'student', className, status: 'Hoạt động', progress: 0 });
        saveUsers(users);
        const regAccounts = store.get('studentAccounts', {}, 'admin');
        regAccounts[email] = { password: btoa(unescape(encodeURIComponent(pass))), name, code, className };
        store.set('studentAccounts', regAccounts, 'admin');
        toast(`Đăng ký thành công! Chào mừng ${name}`);
        enterRole('student', email);
        return;
      }

      const demoMatch = Object.values(DEMO_ACCOUNTS).find(a => a.email.toLowerCase() === email && a.password === pass);
      if (demoMatch) {
        enterRole(demoMatch.role, demoMatch.role === 'student' ? demoMatch.email : '');
        return;
      }

      const regAccounts = store.get('studentAccounts', {}, 'admin');
      const custom = regAccounts[email];
      if (custom && custom.password === btoa(unescape(encodeURIComponent(pass)))) {
        enterRole('student', email);
        return;
      }

      toast('Email hoặc mật khẩu chưa chính xác. Bạn có thể chọn nhanh tài khoản demo bên dưới!');
    });

    $('#logoutBtn')?.addEventListener('click', () => {
      role = 'visitor';
      activeStudentEmail = '';
      localStorage.setItem(STORAGE_PREFIX + 'role', 'visitor');
      localStorage.removeItem(STORAGE_PREFIX + 'activeStudentEmail');
      setScreen('visitor');
      toast('Đã đăng xuất khỏi hệ thống');
    });

    $('#switchRole')?.addEventListener('click', () => {
      const order = ['student', 'teacher', 'admin'];
      const next = order[(order.indexOf(role) + 1) % order.length];
      enterRole(next, next === 'student' ? 'student@tinhocportal.vn' : '');
      toast(`Đã chuyển nhanh sang vai trò: ${TINHOC_DATA.roles[next].roleLabel}`);
    });

    $('#menuBtn')?.addEventListener('click', () => $('#sidebar')?.classList.toggle('open'));
    $('#notificationBtn')?.addEventListener('click', () => {
      openModal(
        'Thông báo hệ thống TinHocPortal 4.0',
        `<p>• Phiên bản <b>4.0</b> đã cập nhật đồng bộ dữ liệu phân tích năng lực sinh viên theo thời gian thực.</p>
         <p>• Bạn có thể sao lưu toàn bộ tiến độ học tập sang tệp JSON ở mục <b>Hướng dẫn & Sao lưu</b>.</p>`
      );
    });

    window.addEventListener('hashchange', () => {
      $('#sidebar')?.classList.remove('open');
      if (role !== 'visitor') renderPage();
    });
  }

  // --- AI STUDY ASSISTANT WIDGET ---
  function mountAiWidget() {
    const launcher = document.createElement('button');
    launcher.className = 'ai-chat-launcher';
    launcher.type = 'button';
    launcher.innerHTML = '✦ <span>Trợ lý Tin học</span>';

    const panel = document.createElement('div');
    panel.className = 'ai-chat-panel hidden';
    panel.innerHTML = `
      <div class="ai-chat-head">
        <div><b>Trợ lý học tập TinHocPortal 4.0</b><small>Đặt câu hỏi tự nhiên về Tin học và kiến thức học tập</small></div>
        <button type="button" id="closeAiChatBtn">×</button>
      </div>
      <div class="ai-chat-messages" id="aiChatMessages" aria-live="polite" aria-label="Nội dung trò chuyện">
        <div class="chat-bubble bot">Xin chào! Mình là trợ lý học tập TinHocPortal. Bạn có thể hỏi tự nhiên về Tin học, kỹ năng số, Word, Excel, PowerPoint hoặc các chủ đề học tập khác.</div>
      </div>
      <form class="ai-chat-form" id="aiChatForm">
        <input id="aiChatInput" placeholder="Nhập câu hỏi của bạn..." autocomplete="off" maxlength="2000" aria-label="Câu hỏi cho trợ lý">
        <button type="submit" aria-label="Gửi câu hỏi">→</button>
      </form>`;

    document.body.append(launcher, panel);

    launcher.addEventListener('click', () => panel.classList.toggle('hidden'));
    $('#closeAiChatBtn', panel)?.addEventListener('click', () => panel.classList.add('hidden'));

    const conversation = [];
    const form = $('#aiChatForm', panel);
    form?.addEventListener('submit', async e => {
      e.preventDefault();
      const inp = $('#aiChatInput', panel);
      const box = $('#aiChatMessages', panel);
      const submitButton = $('button[type="submit"]', form);
      const text = (inp?.value || '').trim();
      if (!text || !box || form.dataset.pending === 'true') return;

      conversation.push({ role: 'user', content: text });
      box.insertAdjacentHTML('beforeend', `<div class="chat-bubble user">${esc(text)}</div>`);
      inp.value = '';
      box.scrollTop = box.scrollHeight;

      const pending = document.createElement('div');
      pending.className = 'chat-bubble bot chat-pending';
      pending.textContent = 'Trợ lý đang suy nghĩ…';
      box.append(pending);
      form.dataset.pending = 'true';
      inp.disabled = true;
      if (submitButton) submitButton.disabled = true;

      try {
        const apiBaseUrl = (window.TINHOCPORTAL_CONFIG?.apiBaseUrl || '').replace(/\/$/, '');
        const response = await fetch(`${apiBaseUrl}/api/ai/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: conversation.slice(-12) })
        });
        const contentType = response.headers.get('content-type') || '';
        const result = contentType.includes('application/json')
          ? await response.json().catch(() => ({}))
          : null;
        if (!response.ok) {
          const message = result?.error || (response.status === 404
            ? 'Không tìm thấy backend AI. Hãy chạy node --env-file=.env server.mjs rồi mở http://127.0.0.1:3000.'
            : `Backend AI trả về lỗi HTTP ${response.status}. Hãy kiểm tra máy chủ rồi thử lại.`);
          throw new Error(message);
        }
        if (!result) {
          throw new Error('Backend AI không trả về JSON hợp lệ. Hãy mở ứng dụng qua http://127.0.0.1:3000 sau khi chạy server.');
        }
        if (typeof result.answer !== 'string' || !result.answer.trim()) {
          throw new Error('Trợ lý chưa trả lời. Hãy thử gửi lại câu hỏi.');
        }
        conversation.push({ role: 'assistant', content: result.answer });
        pending.textContent = result.answer;
      } catch (error) {
        conversation.pop();
        pending.textContent = error instanceof TypeError
          ? 'Không kết nối được máy chủ. Hãy chạy backend bằng lệnh node --env-file=.env server.mjs rồi thử lại.'
          : error.message;
        pending.classList.add('chat-error');
      } finally {
        form.dataset.pending = 'false';
        inp.disabled = false;
        if (submitButton) submitButton.disabled = false;
        inp.focus();
        box.scrollTop = box.scrollHeight;
      }
    });
  }

  // Boot
  initAuthAndChrome();
  mountAiWidget();
  if (role === 'visitor') {
    setScreen('visitor');
  } else {
    setScreen('app');
    renderPage();
  }
})();
