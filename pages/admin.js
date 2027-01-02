(() => {
  window.TP_ROLE_PAGES ||= {};
  window.TP_ROLE_PAGES.admin = {
    bindPage(route, context) {
      if (route === 'people') this.bindPeople(context);
      if (route === 'analysis') this.bindAnalysis(context);
    },
    menu: [
      { caption: 'QUẢN TRỊ HỆ THỐNG', items: [
        { route: 'dashboard', icon: '⊞', text: 'Tổng quan hệ thống' },
        { route: 'people', icon: '👥', text: 'Tài khoản & Phân quyền' },
        { route: 'analysis', icon: '📈', text: 'Báo cáo học tập toàn trường' },
        { route: 'logs', icon: '🛡️', text: 'Nhật ký hoạt động' },
        { route: 'courses', icon: '📚', text: 'Danh mục chương' }
      ]}
    ],
    analysis({ computeStudentAnalytics, esc }) {
      const analytics = computeStudentAnalytics();
      return `
        <div class="welcome-row"><div><span class="eyebrow">BÁO CÁO TOÀN TRƯỜNG</span><h1 class="page-title">Tổng hợp năng lực học tập</h1><p class="sub-title">Theo dõi tiến độ, kết quả đánh giá và nhu cầu hỗ trợ trên toàn hệ thống.</p></div></div>
        <section class="panel"><div class="table-wrap"><table><thead><tr><th>Mã SV</th><th>Họ và tên</th><th>Lớp</th><th>Tiến độ</th><th>Lượt Quiz</th><th>Bài thực hành</th><th>Điểm TB</th><th>Đánh giá</th><th>Hồ sơ</th></tr></thead><tbody>${analytics.map(item => `<tr><td><b>${esc(item.code)}</b></td><td>${esc(item.name)}</td><td>${esc(item.className)}</td><td>${item.lessonPct}%</td><td>${item.quizCount}</td><td>${item.submittedCount}</td><td><b>${item.avgScore}</b></td><td><span class="status ${item.needSupport ? 'pending' : ''}">${esc(item.statusLabel)}</span></td><td><button class="small-btn" data-view-competency="${esc(item.id)}">Xem chi tiết</button></td></tr>`).join('')}</tbody></table></div></section>`;
    },
    bindAnalysis({ computeStudentAnalytics, openModal, esc }) {
      document.querySelectorAll('[data-view-competency]').forEach(button => button.addEventListener('click', () => {
        const student = computeStudentAnalytics().find(item => item.id === button.dataset.viewCompetency);
        if (!student) return;
        openModal(`Hồ sơ năng lực: ${student.name}`, `<p><b>Mã sinh viên:</b> ${esc(student.code)} · <b>Lớp:</b> ${esc(student.className)}</p><p><b>Tiến độ học liệu:</b> ${student.lessonPct}%</p><p><b>Điểm trung bình tổng hợp:</b> ${student.avgScore}/10</p><p><b>Số lượt trắc nghiệm:</b> ${student.quizCount} · <b>Bài thực hành đã nộp:</b> ${student.submittedCount}</p><p><b>Khuyến nghị:</b> ${student.needSupport ? 'Cần nhắc nhở hoàn thành thêm bài giảng và luyện tập Lab.' : 'Duy trì nhịp độ học tập tốt, sẵn sàng cho bài đánh giá cuối kỳ.'}</p>`);
      }));
    },
    bindPeople({ getUsers, saveUsers, addLog, toast, renderPage, openModal, closeModal, getFilterText, setFilterText, renderPeople, esc }) {
      document.querySelector('#userSearchInput')?.addEventListener('input', event => {
        const value = event.target.value;
        setFilterText(value);
        renderPeople(value);
        const input = document.querySelector('#userSearchInput');
        input?.focus();
        input?.setSelectionRange(value.length, value.length);
      });
      document.querySelectorAll('[data-toggle-user-id]').forEach(button => button.addEventListener('click', () => {
        const users = getUsers();
        const user = users.find(item => item.id === button.dataset.toggleUserId);
        if (!user) return;
        user.status = user.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động';
        saveUsers(users);
        addLog(`Đổi trạng thái tài khoản ${user.code} sang ${user.status}`);
        toast(`Đã cập nhật trạng thái: ${user.status}`);
        renderPage();
      }));
      document.querySelectorAll('[data-delete-user-id]').forEach(button => button.addEventListener('click', () => {
        const users = getUsers();
        const target = users.find(item => item.id === button.dataset.deleteUserId);
        if (!target) return;
        if (target.email === 'admin@tinhocportal.vn') { toast('Không thể xóa tài khoản quản trị mặc định!'); return; }
        saveUsers(users.filter(item => item.id !== target.id));
        addLog(`Xóa tài khoản ${target.name} (${target.code})`);
        toast(`Đã xóa tài khoản ${target.name}`);
        renderPage();
      }));
      document.querySelector('#openAddUserModalBtn')?.addEventListener('click', () => {
        openModal('Thêm tài khoản mới', `<div class="form-grid"><div class="field"><label>Họ và tên</label><input id="newUserName" placeholder="Nguyễn Văn B"></div><div class="field"><label>Email</label><input id="newUserEmail" type="email" placeholder="sinhvien@tinhocportal.vn"></div><div class="field"><label>Vai trò</label><select id="newUserRole"><option value="student">Sinh viên</option><option value="teacher">Giảng viên</option><option value="admin">Quản trị viên</option></select></div><div class="field"><label>Lớp / Đơn vị</label><input id="newUserClass" value="THVP-01"></div></div>`, '<button type="button" class="btn btn-primary" id="confirmAddUserBtn">Tạo tài khoản</button>');
        document.querySelector('#confirmAddUserBtn')?.addEventListener('click', () => {
          const name = (document.querySelector('#newUserName')?.value || '').trim();
          const email = (document.querySelector('#newUserEmail')?.value || '').trim();
          const role = document.querySelector('#newUserRole')?.value || 'student';
          const className = (document.querySelector('#newUserClass')?.value || 'THVP-01').trim();
          if (!name || !email) { toast('Vui lòng nhập đầy đủ họ tên và email!'); return; }
          const users = getUsers();
          const prefix = role === 'student' ? 'SV' : role === 'teacher' ? 'GV' : 'QT';
          const code = prefix + String(Math.floor(10000 + Math.random() * 90000));
          users.push({ id: 'u-' + Date.now(), code, name, email, role, className, status: 'Hoạt động', progress: 0 });
          saveUsers(users);
          addLog(`Tạo tài khoản mới ${name} (${code})`);
          closeModal();
          toast(`Đã tạo tài khoản ${name} (${code})`);
          renderPage();
        });
      });
    },
    dashboard({ getCurrentUser, getUsers, getAllSubmissions, computeStudentAnalytics, getLogs, esc }) {
      const user = getCurrentUser();
      const users = getUsers();
      const submissions = getAllSubmissions();
      const analytics = computeStudentAnalytics();
      const average = analytics.length ? (analytics.reduce((sum, item) => sum + item.avgScore, 0) / analytics.length).toFixed(1) : '—';
      const logs = getLogs().slice(0, 5);
      return `
        <div class="welcome-row"><div><span class="eyebrow">${esc(user.roleLabel.toUpperCase())}</span><h1 class="page-title">Trung tâm quản trị TinHocPortal 4.0</h1><p class="sub-title">Tổng quan tài khoản, kết quả học tập và hoạt động hệ thống.</p></div><a href="#people" class="btn btn-primary">Quản lý tài khoản →</a></div>
        <div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Tài khoản hệ thống</span><div class="stat-icon">👥</div></div><div class="stat-value">${users.length}</div><div class="stat-foot">Sinh viên, giảng viên và admin</div></div><div class="stat-card"><div class="stat-top"><span>Sinh viên có dữ liệu</span><div class="stat-icon">📊</div></div><div class="stat-value">${analytics.length}</div><div class="stat-foot">Điểm năng lực trung bình ${average}</div></div><div class="stat-card"><div class="stat-top"><span>Bài thực hành</span><div class="stat-icon">📝</div></div><div class="stat-value">${submissions.length}</div><div class="stat-foot">Tổng bài đã nộp trong hệ thống</div></div><div class="stat-card"><div class="stat-top"><span>Hoạt động ghi nhận</span><div class="stat-icon">🛡️</div></div><div class="stat-value">${getLogs().length}</div><div class="stat-foot">Xem nhật ký quản trị chi tiết</div></div></div>
        <div class="dashboard-grid"><section class="panel admin-dashboard-panel"><div class="panel-head"><h2>Lối tắt quản trị</h2></div><a class="history-item" href="#people"><div class="history-mark">👥</div><div class="history-copy"><b>Người dùng và phân quyền</b><small>Thêm, tìm hoặc cập nhật tài khoản</small></div><span class="quick-arrow">→</span></a><a class="history-item" href="#analysis"><div class="history-mark">▥</div><div class="history-copy"><b>Báo cáo học tập</b><small>Xem tiến độ và kết quả tổng hợp</small></div><span class="quick-arrow">→</span></a><a class="history-item" href="#logs"><div class="history-mark">◷</div><div class="history-copy"><b>Nhật ký hệ thống</b><small>Tra cứu các hoạt động đã ghi nhận</small></div><span class="quick-arrow">→</span></a></section><section class="panel"><div class="panel-head"><h2>Hoạt động gần đây</h2><a href="#logs">Mở nhật ký →</a></div>${logs.length ? logs.map(log => `<div class="activity"><span class="activity-dot"></span><div><b>${esc(log.action)}</b><small>${esc(log.user)} (${esc(log.role)}) · ${esc(log.time)}</small></div></div>`).join('') : '<p class="muted empty-state">Chưa có hoạt động nào được ghi nhận.</p>'}</section></div>`;
    },

    people({ getUsers, esc, filterText = '' }) {
      const users = getUsers();
      const query = filterText.trim().toLowerCase();
      const filtered = users.filter(user => !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query) || user.code.toLowerCase().includes(query));
      return `
        <div class="welcome-row"><div><span class="eyebrow">QUẢN TRỊ TÀI KHOẢN</span><h1 class="page-title">Danh sách người dùng hệ thống</h1><p class="sub-title">Quản lý tài khoản sinh viên, giảng viên và quản trị viên theo mã định danh duy nhất.</p></div><button class="btn btn-primary" id="openAddUserModalBtn">+ Thêm tài khoản</button></div>
        <div class="toolbar"><label class="sr-only" for="userSearchInput">Tìm người dùng</label><input id="userSearchInput" class="search-box" placeholder="Tìm theo tên, email hoặc mã số..." value="${esc(filterText)}"></div>
        <section class="panel admin-people-panel"><div class="table-wrap"><table><thead><tr><th>Mã số</th><th>Họ và tên</th><th>Email</th><th>Vai trò</th><th>Lớp / Đơn vị</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
          ${filtered.length ? filtered.map(user => `<tr><td><b>${esc(user.code)}</b></td><td>${esc(user.name)}</td><td>${esc(user.email)}</td><td>${user.role === 'student' ? 'Sinh viên' : user.role === 'teacher' ? 'Giảng viên' : 'Quản trị viên'}</td><td>${esc(user.className || '-')}</td><td><span class="status ${user.status === 'Hoạt động' ? '' : 'pending'}">${esc(user.status)}</span></td><td class="inline-actions"><button class="small-btn" data-toggle-user-id="${esc(user.id)}">Đổi trạng thái</button><button class="small-btn danger-btn" data-delete-user-id="${esc(user.id)}">Xóa</button></td></tr>`).join('') : '<tr><td colspan="7" class="align-center empty-state">Không tìm thấy tài khoản phù hợp.</td></tr>'}
        </tbody></table></div></section>`;
    },

    logs({ getLogs, esc }) {
      const logs = getLogs();
      return `
        <div class="welcome-row"><div><span class="eyebrow">GIÁM SÁT HỆ THỐNG</span><h1 class="page-title">Nhật ký thao tác & Hoạt động</h1><p class="sub-title">Ghi nhận các thay đổi dữ liệu và tương tác quan trọng trên TinHocPortal 4.0.</p></div></div>
        <section class="panel admin-logs-panel"><div class="table-wrap"><table><thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Vai trò</th><th>Hành động</th><th>Kết quả</th></tr></thead><tbody>
          ${logs.length ? logs.map(log => `<tr><td>${esc(log.time)}</td><td><b>${esc(log.user)}</b></td><td>${esc(log.role)}</td><td>${esc(log.action)}</td><td><span class="status">${esc(log.status)}</span></td></tr>`).join('') : '<tr><td colspan="5" class="align-center empty-state">Chưa có hoạt động nào được ghi nhận.</td></tr>'}
        </tbody></table></div></section>`;
    }
  };
})();
