(() => {
  window.TP_ROLE_PAGES ||= {};
  // ===== Ngân hàng câu hỏi & đề ôn tập =====
  const KEY = 'tp4_questionBank';
  const load = () => {
    try { return { custom: {}, exams: [], ...JSON.parse(localStorage.getItem(KEY)) }; }
    catch { return { custom: {}, exams: [] }; }
  };
  const save = data => localStorage.setItem(KEY, JSON.stringify(data));

  function parseCsv(text) {
    text = text.replace(/^\uFEFF/, '');
    const first = text.split('\n')[0];
    const sep = first.split(';').length > first.split(',').length ? ';' : ',';
    const rows = [[]];
    let cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch !== '"') cell += ch;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (ch === '"' && !cell) quoted = true;
      else if (ch === sep) { rows.at(-1).push(cell); cell = ''; }
      else if (ch === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
      else if (ch !== '\r') cell += ch;
    }
    rows.at(-1).push(cell);
    return rows.filter(r => r.some(v => v.trim()));
  }

  function toQuestion([q, a, b, c, d, correct, explain = '']) {
    const options = [a, b, c, d].map(v => (v || '').trim());
    const answer = 'ABCD'.indexOf((correct || '').trim().toUpperCase());
    if (!q?.trim() || options.some(v => !v) || (correct || '').trim().length !== 1 || answer < 0) return null;
    return { id: 'q-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), q: q.trim(), options, answer, explain: explain.trim() };
  }

  const B = { load, save, parseCsv, toQuestion };
  let courseId = TINHOC_DATA.courses[0].id;
  function bankSection(esc) {
    const data = B.load();
    const questions = data.custom[courseId] || [];
    const field = (id, label) => `<div class="field"><label for="${id}">${label}</label><input id="${id}"></div>`;
    return `
      <div class="welcome-row"><div><h2>Câu hỏi & đề ôn tập</h2><p class="sub-title">Dữ liệu chỉ lưu trên trình duyệt này.</p></div>
        <select id="bankCourse" class="control course-select">${TINHOC_DATA.courses.map(c => `<option value="${esc(c.id)}" ${c.id === courseId ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}</select></div>
      <section class="panel"><h3>Tải lên từ tệp CSV</h3>
        <p>Cột: Câu hỏi, A, B, C, D, Đáp án (A–D), Giải thích. Dòng đầu là tiêu đề. Excel: lưu dạng “CSV UTF-8”.</p>
        <div class="form-grid">${field('bankExamName', 'Tên đề ôn tập (để trống nếu chỉ thêm câu hỏi)')}<div class="field"><label for="bankFile">Tệp CSV</label><input id="bankFile" type="file" accept=".csv"></div></div>
        <button class="btn btn-light" id="bankTemplate">Tải tệp mẫu</button></section>
      <section class="panel"><h3>Thêm một câu hỏi</h3><div class="form-grid">
        ${field('bankQ', 'Câu hỏi')}${['A', 'B', 'C', 'D'].map(x => field('bank' + x, 'Lựa chọn ' + x)).join('')}
        <div class="field"><label for="bankAnswer">Đáp án đúng</label><select id="bankAnswer" class="control"><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
        ${field('bankExplain', 'Giải thích')}</div><button class="btn btn-primary" id="bankAdd">Thêm câu hỏi</button></section>
      <section class="panel"><h3>Câu hỏi đã thêm (${questions.length})</h3>
        ${questions.map(q => `<p><label><input type="checkbox" data-bank-pick="${esc(q.id)}"> ${esc(q.q)} <b>(${esc(q.options[q.answer])})</b></label> <button class="small-btn" data-bank-del="${esc(q.id)}">Xóa</button></p>`).join('') || '<p>Chưa có câu hỏi nào.</p>'}
        <div class="form-grid">${field('bankPickName', 'Tên đề từ các câu đã chọn')}</div><button class="btn btn-primary" id="bankMake">Tạo đề</button></section>
      <section class="panel"><h3>Đề ôn tập</h3>
        ${data.exams.map(e => `<p>${esc(e.title)} · ${e.questions.length} câu <button class="small-btn" data-exam-del="${esc(e.id)}">Xóa</button></p>`).join('') || '<p>Chưa có đề nào.</p>'}</section>`;
    }
  function bindBank({ toast, renderPage, addLog }) {
    const $ = id => document.getElementById(id);
    const commit = (data, message) => {
      try { B.save(data); } catch { return toast('Không lưu được: bộ nhớ trình duyệt đã đầy.'); }
      addLog(message); toast(message); renderPage();
    };
    const addExam = (data, title, questions) => data.exams.push({ id: 'exam-' + Date.now(), courseId, title, questions });
    const add = (questions, title) => {
      const data = B.load();
      (data.custom[courseId] ||= []).push(...questions);
      if (title) addExam(data, title, questions);
      commit(data, `Đã thêm ${questions.length} câu hỏi${title ? ' và đề ' + title : ''}`);
    };
    $('bankCourse').onchange = e => { courseId = e.target.value; renderPage(); };
    $('bankAdd').onclick = () => {
      const q = B.toQuestion(['bankQ', 'bankA', 'bankB', 'bankC', 'bankD', 'bankAnswer', 'bankExplain'].map(id => $(id).value));
      if (!q) return toast('Hãy nhập đủ câu hỏi và 4 lựa chọn.');
      add([q]);
    };
    $('bankFile').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 500000) return toast('Tệp quá lớn (tối đa 500 KB).');
      const rows = B.parseCsv(await file.text()).slice(1);
      const questions = rows.map(B.toQuestion);
      const bad = questions.findIndex(q => !q);
      if (!rows.length || bad >= 0) return toast(rows.length ? `Dữ liệu sai ở câu thứ ${bad + 1}, chưa nhập câu nào.` : 'Tệp không có câu hỏi.');
      add(questions, $('bankExamName').value.trim());
    };
    $('bankTemplate').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFFCâu hỏi,A,B,C,D,Đáp án,Giải thích\n1 Byte bằng bao nhiêu bit?,4,8,16,32,B,1 Byte = 8 bit\n'], { type: 'text/csv' }));
      a.download = 'mau-cau-hoi.csv';
      a.click();
    };
    $('bankMake').onclick = () => {
      const data = B.load();
      const ids = [...document.querySelectorAll('[data-bank-pick]:checked')].map(x => x.dataset.bankPick);
      const title = $('bankPickName').value.trim();
      if (!title || !ids.length) return toast('Hãy chọn câu hỏi và đặt tên đề.');
      addExam(data, title, (data.custom[courseId] || []).filter(q => ids.includes(q.id)));
      commit(data, 'Đã tạo đề ' + title);
    };
    document.querySelectorAll('[data-bank-del]').forEach(btn => btn.onclick = () => {
      const data = B.load();
      data.custom[courseId] = data.custom[courseId].filter(q => q.id !== btn.dataset.bankDel);
      commit(data, 'Đã xóa câu hỏi');
    });
    document.querySelectorAll('[data-exam-del]').forEach(btn => btn.onclick = () => {
      const data = B.load();
      data.exams = data.exams.filter(e => e.id !== btn.dataset.examDel);
      commit(data, 'Đã xóa đề ôn tập');
    });
    }
  // Ghi chú sinh viên đang được lưu chung trong feedback: tách ra để không bị ghi đè
  const NOTE = 'Ghi chú của sinh viên: ';
  const splitNote = x => x.feedback?.startsWith(NOTE) ? { ...x, studentNote: x.feedback.slice(NOTE.length), feedback: '' } : x;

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
        { route: 'assignments', icon: '🧩', text: 'Bài tập & đề ôn tập' }
      ]},
      { caption: 'ĐÁNH GIÁ LỚP HỌC', items: [
        { route: 'submissions', icon: '📝', text: 'Chấm bài sinh viên' },
        { route: 'analysis', icon: '📊', text: 'Phân tích năng lực' },
        { route: 'practice', icon: '⌘', text: 'Xem trước phòng Lab' }
      ]}
    ],
    submissions({ getAllSubmissions, esc }) {
      const items = getAllSubmissions().map(splitNote);
      return `
        <div class="welcome-row"><div><span class="eyebrow">ĐÁNH GIÁ SẢN PHẨM</span><h1 class="page-title">Chấm điểm bài thực hành sinh viên</h1><p class="sub-title">Xem bài đã gửi và mở biểu mẫu chấm điểm, nhận xét.</p></div></div>
        <section class="panel"><div class="table-wrap"><table><thead><tr><th>Mã SV</th><th>Sinh viên</th><th>Bài thực hành</th><th>Thời gian nộp</th><th>Trạng thái</th><th>Điểm</th><th>Nhận xét</th><th>Thao tác</th></tr></thead><tbody>${items.length ? items.map(item => `<tr><td><b>${esc(item.studentCode || 'SV')}</b></td><td>${esc(item.student)}</td><td>${esc(item.practiceTitle)}</td><td>${esc(item.submittedAt)}</td><td><span class="status ${item.status === 'Đã chấm' ? '' : 'pending'}">${esc(item.status)}</span></td><td><b>${esc(item.score)}</b></td><td>${item.studentNote ? `<small>SV: ${esc(item.studentNote)}</small><br>` : ''}${esc(item.feedback || '—')}</td><td><button class="small-btn" data-grade-sub="${esc(item.id)}">Chấm điểm</button></td></tr>`).join('') : '<tr><td colspan="8" class="align-center empty-state">Chưa có bài nộp nào.</td></tr>'}</tbody></table></div></section>`;
    },
    practice({ LAB_EXERCISES, esc }) {
      const tools = [...new Set(LAB_EXERCISES.map(item => item.tool))];
      return `
        <div class="welcome-row"><div><span class="eyebrow">THIẾT KẾ HOẠT ĐỘNG</span><h1 class="page-title">Danh mục phòng Lab</h1><p class="sub-title">Xem trước nội dung và cấp độ các bài thực hành đang có. Giao bài riêng tại mục “Giao bài thực hành”.</p></div><a class="btn btn-primary" href="#assignments">Tạo bài giao →</a></div>
        <div class="teacher-lab-overview">${tools.map(tool => {
          const items = LAB_EXERCISES.filter(item => item.tool === tool);
          return `<section class="panel teacher-lab-tool"><div class="panel-head"><div><span class="eyebrow">${esc(tool.toUpperCase())}</span><h2>${items.length} bài thực hành</h2></div><span class="tag">${[...new Set(items.map(item => item.level))].length} cấp độ</span></div><div class="teacher-lab-cards">${items.map(item => `<article class="teacher-lab-card"><div class="teacher-lab-card-top"><span class="tag ${item.level === 'Nâng cao' ? 'orange' : item.level === 'Trung cấp' ? 'green' : ''}">${esc(item.level)}</span><small>${esc(item.duration)}</small></div><h3>${esc(item.title)}</h3><p>${esc(item.objective)}</p><div class="teacher-lab-deliverable"><b>Sản phẩm:</b> ${esc(item.deliverable)}</div></article>`).join('')}</div></section>`;
        }).join('')}</div>`;
    },
    analysis({ computeStudentAnalytics, esc }) {
      const analytics = computeStudentAnalytics();
      return `
        <div class="welcome-row"><div><span class="eyebrow">PHÂN TÍCH LỚP HỌC</span><h1 class="page-title">Năng lực và cảnh báo học tập</h1><p class="sub-title">Tổng hợp tiến độ bài giảng, kết quả trắc nghiệm và điểm thực hành của sinh viên.</p></div></div>
        <section class="panel"><div class="table-wrap"><table><thead><tr><th>Mã SV</th><th>Họ và tên</th><th>Lớp</th><th>Tiến độ</th><th>Lượt Quiz</th><th>Bài thực hành</th><th>Điểm TB</th><th>Đánh giá</th><th>Hồ sơ</th></tr></thead><tbody>${analytics.map(item => `<tr><td><b>${esc(item.code)}</b></td><td>${esc(item.name)}</td><td>${esc(item.className)}</td><td>${item.lessonPct}%</td><td>${item.quizCount}</td><td>${item.submittedCount}</td><td><b>${item.avgScore}</b></td><td><span class="status ${item.needSupport ? 'pending' : ''}">${esc(item.statusLabel)}</span></td><td><button class="small-btn" data-view-competency="${esc(item.id)}">Xem chi tiết</button></td></tr>`).join('')}</tbody></table></div></section>`;
    },
    bindSubmissions({ getAllSubmissions, openModal, esc, saveSubmission, addLog, closeModal, toast, renderPage }) {
      document.querySelectorAll('[data-grade-sub]').forEach(button => button.addEventListener('click', () => {
        const submission = getAllSubmissions().map(splitNote).find(item => item.id === button.dataset.gradeSub);
        if (!submission) return;
        openModal(`Chấm điểm: ${submission.student}`, `<div class="form-grid"><div class="field"><label>Điểm số (thang 10)</label><input id="gradeScoreInput" type="number" step="0.5" min="0" max="10" value="${submission.score !== '-' ? esc(submission.score) : '8.5'}"></div>${submission.studentNote ? `<p class="field full"><b>Ghi chú của sinh viên:</b> ${esc(submission.studentNote)}</p>` : ''}<div class="field full"><label>Nhận xét của giảng viên</label><textarea id="gradeFeedbackInput">${esc(submission.feedback || 'Hoàn thành tốt yêu cầu thực hành.')}</textarea></div></div>`, '<button type="button" class="btn btn-primary" id="saveGradeBtn">Lưu điểm</button>');
        document.querySelector('#saveGradeBtn')?.addEventListener('click', () => {
          const raw = document.querySelector('#gradeScoreInput')?.value ?? '';
          if (raw === '' || !(Number(raw) >= 0 && Number(raw) <= 10)) return toast('Điểm phải từ 0 đến 10.');
          submission.score = raw;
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
      bindBank({ toast, renderPage, addLog });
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
        </section>${bankSection(esc)}`;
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
