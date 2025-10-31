import { showNotify } from '../ui/notify.js';

const API = '';

async function loadEmployeesIntoSelect() {
  const $select = document.getElementById('leaveEmpId');
  if (!$select) return;

  try {
    const res = await fetch(`${API}/employees`);
    if (!res.ok) throw new Error('API Error');

    const employees = await res.json();

    if (employees.length === 0) {
      $select.innerHTML =
        '<option value="" disabled selected>-- No employee --</option>';
      return;
    }

    $select.innerHTML =
      '<option value="" disabled selected>-- select one employee --</option>';

    employees.forEach((emp) => {
      const $option = document.createElement('option');
      $option.value = emp.id;
      $option.textContent = `${emp.name} (Balance: ${emp.leaveBalance})`;
      $select.appendChild($option);
    });
  } catch (err) {
    console.error('Failed to load employees:', err);
    $select.innerHTML =
      '<option value="" disabled selected>-- error get list --</option>';
    showNotify('can not get list from server.', 'error');
  }
}

function setupFormSubmission() {
  const $form = document.getElementById('leaveForm');
  if (!$form) return;

  const $select = document.getElementById('leaveEmpId');
  const $startDate = document.getElementById('leaveStartDate');
  const $endDate = document.getElementById('leaveEndDate');
  const $reason = document.getElementById('leaveReason');
  const $err = document.getElementById('leaveFormError');

  const setErr = (msg) => {
    if ($err) {
      $err.textContent = msg || '';
    } else if (msg) {
      showNotify(msg, 'error');
    }
  };

  $form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setErr('');

    const payload = {
      employeeId: $select.value,
      startDate: $startDate.value,
      endDate: $endDate.value,
      reason: $reason.value.trim(),
    };

    if (!payload.employeeId) return setErr('please select employee.');
    if (!payload.startDate) return setErr('please choose start date.');
    if (!payload.endDate) return setErr('please choose end date.');
    if (!payload.reason) return setErr('please enter reason.');

    try {
      const res = await fetch(`${API}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        showNotify(data?.error || 'can not create.', 'error');
        return;
      }

      showNotify('sent successfully', 'success');
      $form.reset();
      location.hash = '#/leaves/list';
    } catch (err) {
      console.error('Submit leave error:', err);
      showNotify('cannot connect to server. Please try again.', 'error');
    }
  });
}

export function mountLeavesForm() {
  loadEmployeesIntoSelect();
  setupFormSubmission();
}
