//frontend/js/ui/confirm.js
export function confirmDialog(message, opts = {}) {
  const { okText = 'OK', cancelText = 'Cancel' } = opts;

  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'cfm__overlay';

    const box = document.createElement('div');
    box.className = 'cfm__box';
    box.innerHTML = `
      <div class="cfm__msg">${message}</div>
      <div class="cfm__actions">
        <button class="btn btn--outline" data-cancel>${cancelText}</button>
        <button class="btn btn--primary" data-ok>${okText}</button>
      </div>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const cleanup = () => overlay.remove();

    const onOk = () => {
      cleanup();
      resolve(true);
    };
    const onCancel = () => {
      cleanup();
      resolve(false);
    };

    box.querySelector('[data-ok]').addEventListener('click', onOk);
    box.querySelector('[data-cancel]').addEventListener('click', onCancel);

    // ESC / Enter
    const keyHandler = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
      if (e.key === 'Enter') {
        onOk();
      }
    };
    document.addEventListener('keydown', keyHandler, { once: true });
  });
}
