//frontend/main.js
import { includePartials } from './js/core/partials.js';
import { initSidebarUI } from './js/ui/sidebar.js';
import { showNotify } from './js/ui/notify.js';

async function loadIntoApp(path) {
  const app = document.getElementById('app');
  app.innerHTML = `<div class="card"><p class="muted">Loading…</p></div>`;

  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error();
    app.innerHTML = await res.text();
    return true;
  } catch {
    app.innerHTML = `<div class="card"><p style="color:#c00">can not get: ${path}</p></div>`;
    return false;
  }
}

async function render() {
  const hash = location.hash || '#/dashboard';
  const app = document.getElementById('app');

  switch (hash) {
    case '#/dashboard':
      if (await loadIntoApp('./components/dashboard.html')) {
        showNotify('Welcome to HRM Labs Dashboard', 'info');
      }
      break;
    case '#/employees/add':
      if (await loadIntoApp('./components/employees-form.html')) {
        const { mountEmployeesForm } = await import('./js/pages/employees.js');
        mountEmployeesForm();
      }
      break;
    case '#/employees/list':
      if (await loadIntoApp('./components/employees-table.html')) {
        try {
          const { mountEmployeesTable } = await import(
            './js/pages/employees-table.js'
          );
          mountEmployeesTable();
        } catch (err) {
          console.error(err);
          app.insertAdjacentHTML(
            'beforeend',
            `<p style="color:#c00;margin-top:8px;">Missing file: js/pages/employees-table.js</p>`
          );
        }
      }
      break;
    case '#/leaves/add':
      if (await loadIntoApp('./components/leaves-form.html')) {
        const { mountLeavesForm } = await import('./js/pages/leaves.js').catch(
          () => ({})
        );
        mountLeavesForm?.();
      }
      break;

    case '#/leaves/list':
      if (await loadIntoApp('./components/leaves-table.html')) {
        const { mountLeavesTable } = await import(
          './js/pages/leaves-table.js'
        ).catch(() => ({}));
        mountLeavesTable?.();
      }
      break;
    default:
      app.innerHTML = `<div class="card"><p class="muted">Page is being updated or does not exist.</p></div>`;
      break;
  }
}

const boot = async () => {
  await includePartials();
  initSidebarUI();
  window.addEventListener('hashchange', render);
  render();
};

boot();
