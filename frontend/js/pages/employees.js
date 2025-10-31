// frontend/js/pages/employees.js
import { showNotify } from '../ui/notify.js';

const API = '';

export function mountEmployeesForm() {
  const form = document.getElementById('employeeForm');
  if (!form) return;

  const $id = document.getElementById('empId');
  const $name = document.getElementById('empName');
  const $dept = document.getElementById('empDept');
  const $leave = document.getElementById('empLeave');
  const $err = document.getElementById('empFormError');

  const setErr = (msg) => {
    if ($err) {
      $err.textContent = msg || '';
      $err.className = msg ? 'form-error' : 'muted';
    } else if (msg) {
      showNotify(msg, 'error');
    }
  };

  const clampNonNegative = (el) => {
    const v = Number(el.value);
    if (Number.isFinite(v) && v < 0) el.value = 0;
  };
  $leave.addEventListener('input', () => clampNonNegative($leave));
  $leave.addEventListener('blur', () => clampNonNegative($leave));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setErr('');

    const payload = {
      id: Number($id.value),
      name: ($name.value || '').trim(),
      department: ($dept.value || '').trim(),
      leaveBalance: Math.max(0, Number($leave.value || 0)),
    };

    if (!payload.id || payload.id < 1) return setErr('ID must >= 1.');
    if (!payload.name) return setErr('Name can not be blak.');
    if (!payload.department) return setErr('Department can not be blank.');
    if (!Number.isFinite(payload.leaveBalance))
      return setErr('Leave Balance must be a valid number.');

    try {
      const res = await fetch(`${API}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotify(data?.error || 'Create employee failed.', 'error');
        return;
      }

      showNotify('Employee created successfully!', 'success');
      form.reset();
      location.hash = '#/employees/list';
    } catch (err) {
      console.error(err);
      showNotify('can not connect server. please check backend.', 'error');
    }
  });
}
