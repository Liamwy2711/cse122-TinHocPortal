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
      const items = computeStudentAnalytics().map(item => ({ ...item, supportClass: item.needSupport ? 'pending' : '' }));
      return window.TP_ROLE_TEMPLATES.render('admin', 'analysis', { items });
    },
    bindAnalysis({ computeStudentAnalytics, openModal, esc }) {
      document.querySelectorAll('[data-view-competency]').forEach(button => button.addEventListener('click', () => {
        const student = computeStudentAnalytics().find(item => item.id === button.dataset.viewCompetency);
        if (!student) return;
        openModal(`Hồ sơ năng lực: ${student.name}`, window.TP_ROLE_TEMPLATES.render('admin', 'competency-modal', { ...student, recommendation: student.needSupport ? 'Cần nhắc nhở hoàn thành thêm bài giảng và luyện tập Lab.' : 'Duy trì nhịp độ học tập tốt, sẵn sàng cho bài đánh giá cuối kỳ.' }));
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
        openModal('Thêm tài khoản mới', window.TP_ROLE_TEMPLATES.render('admin', 'add-user-modal'), window.TP_ROLE_TEMPLATES.render('admin', 'add-user-actions'));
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
      return window.TP_ROLE_TEMPLATES.render('admin', 'dashboard', { roleLabel: user.roleLabel.toUpperCase(), userCount: users.length, studentCount: analytics.length, average, submissionCount: submissions.length, logCount: getLogs().length, logs });
    },

    people({ getUsers, esc, filterText = '' }) {
      const users = getUsers();
      const query = filterText.trim().toLowerCase();
      const filtered = users.filter(user => !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query) || user.code.toLowerCase().includes(query));
      const rows = filtered.map(item => ({ ...item, roleLabel: item.role === 'student' ? 'Sinh viên' : item.role === 'teacher' ? 'Giảng viên' : 'Quản trị viên', className: item.className || '-', statusClass: item.status === 'Hoạt động' ? '' : 'pending' }));
      return window.TP_ROLE_TEMPLATES.render('admin', 'people', { users: rows, filterText });
    },

    logs({ getLogs, esc }) {
      return window.TP_ROLE_TEMPLATES.render('admin', 'logs', { logs: getLogs() });
    }
  };
})();
