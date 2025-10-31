// js/ui/notify.js
export function showNotify(message, type = 'info', timeout = 3000) {
  let container = document.getElementById('notify-container');

  if (!container) {
    container = document.createElement('div');
    container.id = 'notify-container';
    container.className = 'notify-container';
    document.body.appendChild(container);
  }

  const note = document.createElement('div');
  note.className = `notify notify--${type}`;
  note.textContent = message;

  container.appendChild(note);

  setTimeout(() => {
    note.classList.add('hide');
    setTimeout(() => note.remove(), 300);
  }, timeout);
}
