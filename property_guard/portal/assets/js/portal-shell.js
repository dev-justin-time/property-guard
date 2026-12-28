(function () {
  'use strict';

  function addRentalNav() {
    var nav = document.querySelector('.pg-nav');
    if (!nav || nav.querySelector('[data-rt-nav-link]')) return;
    var path = (location.pathname || '').replace(/\\/g, '/');
    var cfg = null;
    if (path.indexOf('/portal/owner/') !== -1 && path.indexOf('/short-term-rentals/') === -1) {
      cfg = { label: 'Short-Term Rentals', items: [
        ['../short-term-rentals/OwnerListingPortal.html', 'Owner Listing Portal'],
        ['../../vendor/short-term-rentals/CleaningVendorSetup.html', 'Cleaning Vendors'],
        ['../../public/ShortTermRentals.html', 'Public Stays']
      ] };
    } else if (path.indexOf('/portal/manager/') !== -1 && path.indexOf('/short-term-rentals/') === -1) {
      cfg = { label: 'Short-Term Rentals', items: [
        ['../short-term-rentals/ListingManager.html', 'Listing Manager'],
        ['../../vendor/short-term-rentals/CleaningVendorSetup.html', 'Cleaning Vendors'],
        ['../../public/ShortTermRentals.html', 'Public Stays']
      ] };
    } else if (path.indexOf('/portal/tenant/') !== -1 && path.indexOf('/short-term-rentals/') === -1) {
      cfg = { label: 'Short-Term Rentals', items: [
        ['../short-term-rentals/TenantListingAccess.html', 'Listing Access'],
        ['../../public/ShortTermRentals.html', 'Public Stays']
      ] };
    }
    if (!cfg) return;
    var group = document.createElement('div');
    group.className = 'pg-nav-group';
    group.innerHTML = '<span class="pg-nav-label">' + cfg.label + '</span>' + cfg.items.map(function (it) {
      return '<a class="pg-nav-link" data-rt-nav-link href="' + it[0] + '">' + it[1] + '</a>';
    }).join('');
    var groups = nav.querySelectorAll('.pg-nav-group');
    var ref = null;
    for (var i = 0; i < groups.length; i++) {
      var lab = groups[i].querySelector('.pg-nav-label');
      var txt = lab ? lab.textContent.trim() : '';
      if (/^(Shared|Public|Account)/i.test(txt)) { ref = groups[i]; break; }
    }
    if (ref) nav.insertBefore(group, ref); else nav.appendChild(group);
  }

  function init() {
    var body = document.body;
    if (!body || !body.classList.contains('pg-has-sidebar')) return;
    addRentalNav();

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
