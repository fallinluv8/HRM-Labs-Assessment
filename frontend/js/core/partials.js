//frontend/js/core/partials.js
export async function includePartials() {
  const blocks = document.querySelectorAll('[data-include]');
  await Promise.all(
    [...blocks].map(async (el) => {
      const url = el.getAttribute('data-include');
      const html = await fetch(url).then((r) => r.text());
      el.innerHTML = html;
    })
  );
}
