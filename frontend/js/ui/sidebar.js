//frontend/js/ui/sidebar.js
export function initSidebarUI() {
  const triggerBtn = document.getElementById('sidebarTrigger');
  if (!triggerBtn) return;

  const setup = () => {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    const menuEl = document.getElementById('sidebarMenu');

    if (!sidebar || !menuEl) return false;

    const open = () => {
      sidebar.classList.add('open');
      document.body.classList.add('sidebar-open');
      triggerBtn.setAttribute('aria-expanded', 'true');
      toggleBtn?.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
      triggerBtn.setAttribute('aria-expanded', 'false');
      toggleBtn?.setAttribute('aria-expanded', 'false');
    };
    const toggle = () => {
      sidebar.classList.contains('open') ? close() : open();
    };

    triggerBtn.addEventListener('click', toggle);
    toggleBtn?.addEventListener('click', toggle);

    document.addEventListener('click', (e) => {
      if (!sidebar.classList.contains('open')) return;
      const inside =
        sidebar.contains(e.target) ||
        triggerBtn.contains(e.target) ||
        toggleBtn?.contains(e.target);
      if (!inside) close();
    });

    menuEl.addEventListener('click', (e) => {
      const link = e.target.closest('[data-nav]');
      if (link) close();
    });

    menuEl.querySelectorAll('.sidebar__group-toggle').forEach((btn) => {
      if (btn.tagName === 'BUTTON' && btn.getAttribute('type') !== 'button') {
        btn.setAttribute('type', 'button');
      }
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
      });
      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          btn.click();
        }
      });
    });

    const highlight = () => {
      const hash = location.hash || '#/dashboard';
      menuEl.querySelectorAll('[data-nav]').forEach((a) => {
        const isActive = a.getAttribute('href') === hash;
        a.classList.toggle('active', isActive);
        if (isActive) {
          const submenu = a.closest('.sidebar__submenu');
          if (submenu) {
            const toggle = submenu.previousElementSibling;
            if (toggle?.classList.contains('sidebar__group-toggle')) {
              toggle.setAttribute('aria-expanded', 'true');
            }
          }
        }
      });
    };
    window.addEventListener('hashchange', highlight);
    highlight();

    return true;
  };

  if (!setup()) {
    const observer = new MutationObserver(() => {
      if (setup()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}
