import { showNotify } from '../ui/notify.js';

const API = '';
const PER_PAGE = 5;

export function mountLeavesTable() {
  const table = document.getElementById('leavesTable');
  if (!table) return;

  const tbody = table.querySelector('tbody');
  const btnRefresh = document.getElementById('btnRefreshLeaves');

  const pagination = document.getElementById('leavePagination');
  const btnPrev = document.getElementById('leavePrevPage');
  const btnNext = document.getElementById('leaveNextPage');
  const pageInfo = document.getElementById('leavePageInfo');

  const state = {
    leaves: [],
    employeesMap: new Map(),
    page: 1,
    totalPages: 1,
  };

  const updatePager = () => {
    if (!pagination) return;
    pageInfo.textContent = `Trang ${state.page} / ${state.totalPages}`;
    btnPrev.disabled = state.page <= 1;
    btnNext.disabled = state.page >= state.totalPages;
  };

  const renderPage = () => {
    if (!state.leaves.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="muted">No leave requests.</td></tr>`;
      updatePager();
      return;
    }

    const start = (state.page - 1) * PER_PAGE;
    const rows = state.leaves.slice(start, start + PER_PAGE);

    tbody.innerHTML = rows
      .map((leave, index) => {
        const isApproved = leave.approved === true;

        const rowNum = (state.page - 1) * PER_PAGE + index + 1;
        const empName =
          state.employeesMap.get(String(leave.employeeId)) ||
          `(ID: ${leave.employeeId})`;
        const startDate = new Date(leave.startDate).toLocaleDateString('vi-VN');
        const endDate = new Date(leave.endDate).toLocaleDateString('vi-VN');

        const statusHtml = isApproved
          ? `<span class="status-badge status-badge--approved">Approved</span>`
          : `<span class="status-badge status-badge--pending">Pending</span>`;

        const actionHtml = isApproved
          ? `<button class="btn btn--small btn--success" disabled>Approved</button>`
          : `<button class="btn btn--small btn--success" data-id="${leave.id}">Approve</button>`;

        return (
          `<tr>` +
          `<td>${rowNum}</td>` +
          `<td>${empName}</td>` +
          `<td>${startDate}</td>` +
          `<td>${endDate}</td>` +
          `<td>${leave.reason || ''}</td>` +
          `<td>${statusHtml}</td>` +
          `<td>${actionHtml}</td>` +
          `</tr>`
        );
      })
      .join('');

    updatePager();
  };

  const setLeaveData = (arr) => {
    state.leaves = Array.isArray(arr) ? arr : [];
    state.totalPages = Math.max(1, Math.ceil(state.leaves.length / PER_PAGE));
    if (state.page > state.totalPages) state.page = state.totalPages;
    renderPage();
  };

  const approveLeave = async (id) => {
    try {
      const res = await fetch(`${API}/leave/${id}/approve`, {
        method: 'PATCH',
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        showNotify(data?.error || 'can not approve.', 'error');
        return;
      }
      showNotify(data?.message || 'success.', 'success');
      await fetchLeaves();
    } catch (err) {
      showNotify('error.', 'error');
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API}/employees`);
      if (!res.ok) throw new Error('fetch_employees_failed');
      const employees = await res.json();

      state.employeesMap.clear();
      employees.forEach((emp) => {
        state.employeesMap.set(String(emp.id), emp.name);
      });
    } catch (err) {
      showNotify('error get list employee.', 'error');
      console.error(err);
    }
  };

  const fetchLeaves = async () => {
    state.page = 1;
    tbody.innerHTML = `<tr><td colspan="7" class="muted">Loading...</td></tr>`;
    try {
      const res = await fetch(`${API}/leave`);
      if (!res.ok) throw new Error('fetch_leaves_failed');
      const data = await res.json();
      setLeaveData(data.reverse());
    } catch {
      tbody.innerHTML = `<tr><td colspan="7" class="form-error">Can not get data.</td></tr>`;
      showNotify('error', 'error');
      setLeaveData([]);
    }
  };

  const initializePage = async () => {
    tbody.innerHTML = `<tr><td colspan="7" class="muted">Loadig...</td></tr>`;
    await fetchEmployees();
    await fetchLeaves();
  };

  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-id]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Loading...';
      approveLeave(btn.getAttribute('data-id'));
    }
  });

  btnRefresh?.addEventListener('click', initializePage);

  btnPrev?.addEventListener('click', () => {
    if (state.page > 1) {
      state.page--;
      renderPage();
    }
  });
  btnNext?.addEventListener('click', () => {
    if (state.page < state.totalPages) {
      state.page++;
      renderPage();
    }
  });

  initializePage();
}
