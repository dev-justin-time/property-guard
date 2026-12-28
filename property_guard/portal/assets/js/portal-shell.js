(function () {
  'use strict';

  function init() {
    var body = document.body;
    if (!body || !body.classList.contains('pg-has-sidebar')) return;

    var openBtn = document.getElementById('pg-menu-btn');
    var closeBtn = document.getElementById('pg-sidebar-close');
    var backdrop = document.getElementById('pg-sidebar-backdrop');

    function setOpen(open) {
      body.classList.toggle('pg-nav-open', open);
      if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        setOpen(!body.classList.contains('pg-nav-open'));
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
