/* Nạp các file HTML tĩnh của từng vai trò và render dữ liệu an toàn vào template. */
(() => {
  const roles = ['student', 'teacher', 'admin'];
  const templates = new Map();
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function renderText(source, data) {
    let output = source.replace(/\{\{#([\w]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_match, key, body) => {
      const value = data[key];
      if (Array.isArray(value)) return value.map(item => renderText(body, { ...data, ...item })).join('');
      return value ? renderText(body, data) : '';
    });
    output = output.replace(/\{\{\^([\w]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_match, key, body) => {
      const value = data[key];
      return !value || (Array.isArray(value) && value.length === 0) ? renderText(body, data) : '';
    });
    output = output.replace(/\{\{\{([\w]+)\}\}\}/g, (_match, key) => String(data[key] ?? ''));
    return output.replace(/\{\{([\w]+)\}\}/g, (_match, key) => escapeHtml(data[key]));
  }

  const ready = Promise.all(roles.map(async role => {
    const response = await fetch(`pages/${role}/${role}.html`);
    if (!response.ok) throw new Error(`Không tải được pages/${role}/${role}.html (${response.status})`);
    const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
    templates.set(role, parsed);
  }));

  window.TP_ROLE_TEMPLATES = {
    ready,
    render(role, view, data = {}) {
      const template = templates.get(role)?.querySelector(`template[data-view="${view}"]`);
      if (!template) throw new Error(`Thiếu HTML template: ${role}/${view}`);
      return renderText(template.innerHTML, data);
    }
  };
})();
