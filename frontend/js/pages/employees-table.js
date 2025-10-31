import { showNotify } from '../ui/notify.js';
import { confirmDialog } from '../ui/confirm.js';

const API = '';
const PER_PAGE = 5;

export function mountEmployeesTable() {
  const table = document.getElementById('employeesTable');
  if (!table) return;

  const tbody = table.querySelector('tbody');
  const searchInput = document.getElementById('searchId');
  const btnSearch = document.getElementById('btnSearch');
  const btnRefresh = document.getElementById('btnRefresh');

  const pagination = document.getElementById('pagination');
  const btnPrev = document.getElementById('prevPage');
  const btnNext = document.getElementById('nextPage');
  const pageInfo = document.getElementById('pageInfo');

  const state = {
    data: [],
    page: 1,
    totalPages: 1,
    isSearchMode: false,
  };

  const updatePager = () => {
    if (!pagination) return;

    pagination.style.display = state.isSearchMode ? 'none' : 'flex';

    pageInfo.textContent = `Trang ${state.page} / ${state.totalPages}`;
    btnPrev.disabled = state.page <= 1;
    btnNext.disabled = state.page >= state.totalPages;
  };

  const renderPage = () => {
    if (!state.data.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">No employee.</td></tr>`;
      updatePager();
      return;
    }

    const start = (state.page - 1) * PER_PAGE;
    const rows = state.isSearchMode
      ? state.data
      : state.data.slice(start, start + PER_PAGE);

    tbody.innerHTML = rows
      .map(
        (emp) =>
          `<tr>` +
          `<td>${emp.id}</td>` +
          `<td>${emp.name}</td>` +
          `<td>${emp.department}</td>` +
          `<td>${emp.leaveBalance}</td>` +
          `<td>` +
          `<button class="btn btn--small btn--danger" data-id="${emp.id}">Delete</button>` +
          `</td>` +
          `</tr>`
      )
      .join('');

    updatePager();
  };
  const setData = (arr, { searchMode = false } = {}) => {
    state.isSearchMode = searchMode;
    state.data = Array.isArray(arr) ? arr : [];
    state.totalPages = Math.max(1, Math.ceil(state.data.length / PER_PAGE));
    if (state.page > state.totalPages) state.page = state.totalPages;
    renderPage();
  };

  const loadAll = async () => {
    state.page = 1;
    state.isSearchMode = false;
    searchInput.value = '';
    tbody.innerHTML = `<tr><td colspan="5" class="muted">Loading...</td></tr>`;
    try {
      const res = await fetch(`${API}/employees`, { cache: 'no-store' });
      if (!res.ok) throw new Error('fetch_failed');
      const data = await res.json();
      setData(data, { searchMode: false });
    } catch {
      tbody.innerHTML = `<tr><td colspan="5" class="form-error">can not get data.</td></tr>`;
      showNotify('error get employees.', 'error');
      state.data = [];
      state.page = 1;
      state.totalPages = 1;
      updatePager();
    }
  };

  const searchById = async () => {
    const id = (searchInput?.value || '').trim();
    if (!id) {
      showNotify('please enter id.', 'warning');
      return;
    }
    tbody.innerHTML = `<tr><td colspan="5" class="muted">finding...</td></tr>`;
    try {
      const res = await fetch(`${API}/employees/${id}`);
      const data = await res.json();
      if (data?.error) {
        setData([], { searchMode: true });
        tbody.innerHTML = `<tr><td colspan="5" class="form-error">${data.error}</td></tr>`;
        showNotify(data.error, 'error');
        return;
      }
      state.page = 1;
      setData([data], { searchMode: true });
    } catch {
      showNotify('can not find this employee.', 'error');
      setData([], { searchMode: true });
    }
  };

  const deleteEmployee = async (id) => {
    const ok = await confirmDialog(`are you sure delete this employee ${id}?`, {
      okText: 'Xóa',
      cancelText: 'Hủy',
    });
    if (!ok) return;

    try {
      const res = await fetch(`${API}/employees/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data?.error) {
        showNotify(data.error, 'error');
        return;
      }
      showNotify(data?.message || 'delete success.', 'success');

      if (state.isSearchMode) {
        await loadAll();
        return;
      }

      const idx = state.data.findIndex((e) => String(e.id) === String(id));
      if (idx !== -1) state.data.splice(idx, 1);

      const oldTotalPages = state.totalPages;
      state.totalPages = Math.max(1, Math.ceil(state.data.length / PER_PAGE));
      if (state.page > state.totalPages) {
        state.page = state.totalPages;
      }

      if (state.totalPages !== oldTotalPages && state.data.length > 0) {
        await loadAll();
      } else {
        renderPage();
      }
    } catch {
      showNotify('can not delete employee.', 'error');
    }
  };

  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-id]');
    if (btn) deleteEmployee(btn.getAttribute('data-id'));
  });

  btnSearch?.addEventListener('click', searchById);
  btnRefresh?.addEventListener('click', loadAll);

  btnPrev?.addEventListener('click', () => {
    if (state.isSearchMode) return;
    if (state.page > 1) {
      state.page--;
      renderPage();
    }
  });
  btnNext?.addEventListener('click', () => {
    if (state.isSearchMode) return;
    if (state.page < state.totalPages) {
      state.page++;
      renderPage();
    }
  });

  loadAll();
}
