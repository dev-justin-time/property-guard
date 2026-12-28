/* PropertyGuard Cleaning Vendor Setup
   Vendor profile, setup checklist, activation, jobs and earnings. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  var UI = PG.rentalUI;
  if (!R || !UI) return;

  function $(id) { return document.getElementById(id); }
  var esc = R.esc;
  var money = R.money;

  var currentVendorId = '';

  function readVendor() {
    try {
      var p = new URLSearchParams(location.search || '');
      if (p.get('vendor')) currentVendorId = p.get('vendor');
    } catch (e) {}
  }
  function writeVendor() {
    try {
      var p = new URLSearchParams(location.search || '');
      p.set('vendor', currentVendorId);
      history.replaceState(null, '', location.pathname + '?' + p.toString());
    } catch (e) {}
  }

  function flash(id, msg, kind) {
    var el = $(id);
    if (!el) return;
    el.innerHTML = msg ? '<div class="' + (kind === 'blocked' ? 'pg-result-blocked' : 'pg-result-ok') + '">' + msg + '</div>' : '';
  }

  function populateVendorSelect() {
    var sel = $('rt-vendor-select');
    if (!sel) return;
    var vendors = R.getState().vendors;
    if (!vendors.some(function (v) { return v.id === currentVendorId; })) {
      currentVendorId = vendors.length ? vendors[0].id : '';
    }
    sel.innerHTML = vendors.map(function (v) {
      return '<option value="' + esc(v.id) + '"' + (v.id === currentVendorId ? ' selected' : '') + '>' +
        esc(v.name) + ' — ' + esc(v.status) + '</option>';
    }).join('');
    sel.disabled = !vendors.length;
  }

  function renderStats(vendor) {
    var el = $('rt-vendor-stats');
    if (!el) return;
    if (!vendor) {
      el.innerHTML = '';
      return;
    }
    var vs = R.vendorStats(vendor.id);
    var score = R.setupScore(vendor);
    var openJobs = R.jobsForVendor(vendor.id).filter(function (j) { return j.status === 'scheduled' || j.status === 'in_progress'; });
    var today = R.todayISO();
    var next = openJobs.filter(function (j) { return j.date >= today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0] || null;
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Vendor status</span><span class="pg-stat-value" style="font-size:18px">' +
        (vendor.status === 'active' ? 'Active' : vendor.status === 'pending' ? 'Setup pending' : 'Inactive') + '</span>' +
        '<p class="pg-muted text-xs mt-1">' + score.done + ' of ' + score.total + ' required setup items</p></article>' +
      '<article class="pg-card"><span class="pg-label">Open jobs</span><span class="pg-stat-value pg-num">' + vs.open + '</span>' +
        '<p class="pg-muted text-xs mt-1">' + money(vs.openPay) + ' upcoming pay</p></article>' +
      '<article class="pg-card"><span class="pg-label">Earned this month</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + money(vs.monthEarnings) + '</span>' +
        '<p class="pg-muted text-xs mt-1">' + vs.doneMonth + ' completed job' + (vs.doneMonth === 1 ? '' : 's') + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">Next job</span><span class="pg-stat-value" style="font-size:18px">' + (next ? R.fmtDate(next.date) : 'None scheduled') + '</span>' +
        '<p class="pg-muted text-xs mt-1">' + (next ? esc(next.window || '') + ' • ' + money(next.pay) : 'Confirmed stays create new jobs') + '</p></article>';
  }

  function renderProfile(vendor) {
    if ($('rt-vp-name')) $('rt-vp-name').value = vendor.name || '';
    if ($('rt-vp-contact')) $('rt-vp-contact').value = vendor.contactName || '';
    if ($('rt-vp-email')) $('rt-vp-email').value = vendor.email || '';
    if ($('rt-vp-phone')) $('rt-vp-phone').value = vendor.phone || '';
    if ($('rt-vp-rate')) $('rt-vp-rate').value = vendor.ratePerTurnover || '';
    if ($('rt-vp-deep')) $('rt-vp-deep').value = vendor.deepCleanRate || '';
    if ($('rt-vp-avail')) $('rt-vp-avail').value = vendor.availability || '';
    if ($('rt-vp-response')) $('rt-vp-response').value = vendor.responseHours || 4;
    if ($('rt-vp-supplies')) $('rt-vp-supplies').checked = !!vendor.suppliesIncluded;
    if ($('rt-vp-linens')) $('rt-vp-linens').checked = !!vendor.linensIncluded;
    if ($('rt-vp-notes')) $('rt-vp-notes').value = vendor.notes || '';
    if ($('rt-vendor-areas')) {
      $('rt-vendor-areas').innerHTML = R.PROPERTIES.map(function (p) {
        var on = (vendor.serviceAreas || []).indexOf(p) !== -1;
        return '<label class="rt-check"><input type="checkbox" class="rt-vp-area" value="' + esc(p) + '"' + (on ? ' checked' : '') + '><span>' + esc(p) + '</span></label>';
      }).join('');
    }
  }

  function renderSetup(vendor) {
    var score = R.setupScore(vendor);
    var pct = score.total ? Math.round(score.done / score.total * 100) : 0;
    if ($('rt-vendor-score')) $('rt-vendor-score').textContent = score.done + ' of ' + score.total + ' required items complete';
    if ($('rt-vendor-progress')) $('rt-vendor-progress').style.width = pct + '%';
    if ($('rt-vendor-checklist')) {
      $('rt-vendor-checklist').innerHTML = R.setupChecklist(vendor).map(function (item) {
        return '<label class="rt-check"><input type="checkbox" class="rt-vp-setup" data-key="' + item.key + '"' + (item.done ? ' checked' : '') + '>' +
          '<span>' + esc(item.label) + (item.required ? ' <strong style="color:#D4AF37">*</strong>' : '') + '</span></label>';
      }).join('');
    }
    if ($('rt-vp-coi-exp')) $('rt-vp-coi-exp').value = (vendor.setup && vendor.setup.coiExpires) || '';
    if ($('rt-vp-bank')) $('rt-vp-bank').value = vendor.bankName || '';
    if ($('rt-vp-last4')) $('rt-vp-last4').value = vendor.acctLast4 || '';
    var activate = $('rt-vendor-activate');
    var deactivate = $('rt-vendor-deactivate');
    if (activate) activate.hidden = vendor.status === 'active';
    if (deactivate) deactivate.hidden = vendor.status !== 'active';
  }

  function renderJobs(vendor) {
    var el = $('rt-vendor-jobs');
    if (!el) return;
    var jobs = R.jobsForVendor(vendor.id).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!jobs.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No jobs assigned to this vendor yet. When a listing is linked to you and a stay is confirmed, the checkout-day turnover job appears here.</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Job</th><th>Date</th><th>Home</th><th>Window</th><th class="text-right">Pay</th><th>Status</th><th>Action</th>' +
      '</tr></thead><tbody>' + jobs.map(function (j) {
        var listing = R.listingById(j.listingId);
        var action = '';
        if (j.status === 'scheduled') {
          action = '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-job-action="in_progress" data-job="' + esc(j.id) + '">Start</button> ' +
            '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-job-action="done" data-job="' + esc(j.id) + '">Mark done</button>';
        } else if (j.status === 'in_progress') {
          action = '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-job-action="done" data-job="' + esc(j.id) + '">Mark done</button>';
        } else {
          action = '<span class="pg-muted text-xs">' + (j.financePosted ? 'Posted to expense ledger' : '—') + '</span>';
        }
        return '<tr>' +
          '<td class="pg-num">' + esc(j.id) + '<br><span class="pg-muted text-[11px]">' + esc(j.bookingId || '') + '</span></td>' +
          '<td class="whitespace-nowrap">' + R.fmtDate(j.date) + '</td>' +
          '<td>' + esc(listing ? listing.title : j.listingId) + '<br><span class="pg-muted text-[11px]">' + esc(listing ? listing.property + ' • Unit ' + listing.unitId : '') + '</span></td>' +
          '<td class="pg-muted">' + esc(j.window || '') + '</td>' +
          '<td class="pg-num text-right">' + money(j.pay) + '</td>' +
          '<td>' + UI.jobStatusBadge(j.status) + '</td>' +
          '<td class="whitespace-nowrap">' + action + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pg-muted text-xs" style="margin-top:8px">Job type: turnover after guest checkout. Deep cleans are quoted at ' + money(vendor.deepCleanRate || 0) + ' and scheduled by the host or manager.</p>';
  }

  function renderAll() {
    populateVendorSelect();
    var vendor = currentVendorId ? R.vendorById(currentVendorId) : null;
    if ($('rt-vendor-empty')) $('rt-vendor-empty').hidden = !!vendor;
    if ($('rt-vendor-content')) $('rt-vendor-content').hidden = !vendor;
    renderStats(vendor);
    if (!vendor) return;
    if ($('rt-vendor-status-badge')) $('rt-vendor-status-badge').innerHTML = UI.vendorStatusBadge(vendor.status);
    renderProfile(vendor);
    renderSetup(vendor);
    renderJobs(vendor);
  }

  function openNewVendorForm() {
    var areaChecks = R.PROPERTIES.map(function (p) {
      return '<label class="rt-check"><input type="checkbox" class="rt-new-v-area" value="' + esc(p) + '"><span>' + esc(p) + '</span></label>';
    }).join('');
    var html = '<form id="rt-new-vendor-form" class="rt-modal-body" novalidate>' +
      '<div class="rt-form-grid">' +
        '<div><label class="pg-label" for="rt-nv-name">Cleaning company</label><input id="rt-nv-name" class="pg-input" type="text" placeholder="Your company name"></div>' +
        '<div><label class="pg-label" for="rt-nv-contact">Contact name</label><input id="rt-nv-contact" class="pg-input" type="text" placeholder="Your name"></div>' +
        '<div><label class="pg-label" for="rt-nv-email">Email</label><input id="rt-nv-email" class="pg-input" type="email" placeholder="you@example.com"></div>' +
        '<div><label class="pg-label" for="rt-nv-phone">Phone</label><input id="rt-nv-phone" class="pg-input" type="tel" placeholder="(310) 555-0100"></div>' +
        '<div><label class="pg-label" for="rt-nv-rate">Rate per turnover ($)</label><input id="rt-nv-rate" class="pg-input" type="number" min="1" step="1" value="70"></div>' +
        '<div><label class="pg-label" for="rt-nv-deep">Deep clean rate ($)</label><input id="rt-nv-deep" class="pg-input" type="number" min="0" step="1" value="150"></div>' +
      '</div>' +
      '<div><span class="pg-label">Service areas</span><div class="rt-check-grid">' + areaChecks + '</div></div>' +
      '<div id="rt-new-vendor-result" aria-live="polite"></div>' +
      '<p class="rt-disclaimer">New vendors start in "Setup pending". Complete the checklist on the setup page, then activate the vendor.</p>' +
      '<div class="rt-row"><button type="submit" class="rt-btn rt-btn-main">Register vendor</button>' +
      '<button type="button" class="rt-btn rt-btn-outline" data-rt-close>Cancel</button></div>' +
    '</form>';
    UI.openModal({ title: 'Register a cleaning vendor', html: html, narrow: true });
  }

  function bind() {
    if ($('rt-vendor-select')) {
      $('rt-vendor-select').addEventListener('change', function () {
        currentVendorId = this.value;
        writeVendor();
        flash('rt-vendor-page-result', '');
        flash('rt-vendor-setup-result', '');
        renderAll();
      });
    }
    if ($('rt-new-vendor')) {
      $('rt-new-vendor').addEventListener('click', openNewVendorForm);
    }

    document.addEventListener('submit', function (e) {
      if (!e.target) return;
      if (e.target.id === 'rt-vendor-page-form') {
        e.preventDefault();
        var areas = [];
        document.querySelectorAll('.rt-vp-area:checked').forEach(function (c) { areas.push(c.value); });
        var res = R.updateVendor(currentVendorId, {
          name: ($('rt-vp-name') || {}).value, contactName: ($('rt-vp-contact') || {}).value,
          email: ($('rt-vp-email') || {}).value, phone: ($('rt-vp-phone') || {}).value,
          ratePerTurnover: ($('rt-vp-rate') || {}).value, deepCleanRate: ($('rt-vp-deep') || {}).value,
          availability: ($('rt-vp-avail') || {}).value, responseHours: ($('rt-vp-response') || {}).value,
          suppliesIncluded: !!($('rt-vp-supplies') || {}).checked, linensIncluded: !!($('rt-vp-linens') || {}).checked,
          notes: ($('rt-vp-notes') || {}).value, serviceAreas: areas
        });
        if (!res.ok) {
          flash('rt-vendor-page-result', '<strong>Profile not saved.</strong><ul>' + (res.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', 'blocked');
          return;
        }
        flash('rt-vendor-page-result', 'Profile saved for ' + esc(res.vendor.name) + '. New jobs use the updated rate.');
        renderAll();
        return;
      }

      if (e.target.id === 'rt-vendor-setup-form') {
        e.preventDefault();
        var setup = {};
        document.querySelectorAll('.rt-vp-setup').forEach(function (c) { setup[c.getAttribute('data-key')] = c.checked; });
        setup.coiExpires = ($('rt-vp-coi-exp') || {}).value || '';
        var res2 = R.updateVendor(currentVendorId, {
          setup: setup,
          bankName: ($('rt-vp-bank') || {}).value,
          acctLast4: ($('rt-vp-last4') || {}).value
        });
        if (!res2.ok) {
          flash('rt-vendor-setup-result', '<strong>Checklist not saved.</strong><ul>' + (res2.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', 'blocked');
          return;
        }
        var score = R.setupScore(res2.vendor);
        flash('rt-vendor-setup-result', score.complete
          ? 'Setup checklist saved. All required items are complete. You can activate the vendor.'
          : 'Setup checklist saved. Still required: ' + esc(score.missing.join('; ')) + '.');
        renderAll();
        return;
      }

      if (e.target.id === 'rt-new-vendor-form') {
        e.preventDefault();
        var areas2 = [];
        e.target.querySelectorAll('.rt-new-v-area:checked').forEach(function (c) { areas2.push(c.value); });
        var res3 = R.addVendor({
          name: ($('rt-nv-name') || {}).value, contactName: ($('rt-nv-contact') || {}).value,
          email: ($('rt-nv-email') || {}).value, phone: ($('rt-nv-phone') || {}).value,
          ratePerTurnover: ($('rt-nv-rate') || {}).value, deepCleanRate: ($('rt-nv-deep') || {}).value,
          serviceAreas: areas2
        });
        var resEl = $('rt-new-vendor-result');
        if (!res3.ok) {
          if (resEl) resEl.innerHTML = '<div class="pg-result-blocked"><strong>Vendor not registered.</strong><ul>' +
            (res3.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
          return;
        }
        currentVendorId = res3.vendor.id;
        writeVendor();
        UI.closeModal();
        flash('rt-vendor-page-result', 'Vendor registered: ' + esc(res3.vendor.name) + ' (' + esc(res3.vendor.id) + '). Status: setup pending.');
        renderAll();
      }
    });

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#rt-vendor-activate')) {
        var res = R.setVendorStatus(currentVendorId, 'active');
        if (!res.ok) {
          flash('rt-vendor-setup-result', '<strong>Vendor not activated.</strong><ul>' + (res.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', 'blocked');
          return;
        }
        flash('rt-vendor-setup-result', esc(res.vendor.name) + ' is now active. Hosts and managers can assign this vendor to listings.');
        renderAll();
        return;
      }
      if (t.closest('#rt-vendor-deactivate')) {
        var res2 = R.setVendorStatus(currentVendorId, 'inactive');
        if (!res2.ok) {
          flash('rt-vendor-setup-result', '<strong>Vendor not updated.</strong> ' + esc((res2.reasons || []).join(' ')), 'blocked');
          return;
        }
        flash('rt-vendor-setup-result', esc(res2.vendor.name) + ' is now inactive. New jobs will not be assigned until the vendor is active again.');
        renderAll();
        return;
      }
      var jobBtn = t.closest('[data-job-action]');
      if (jobBtn) {
        var out = R.setJobStatus(jobBtn.getAttribute('data-job'), jobBtn.getAttribute('data-job-action'));
        if (!out.ok) {
          flash('rt-vendor-page-result', '<strong>Job not updated.</strong> ' + esc((out.reasons || []).join(' ')), 'blocked');
          return;
        }
        flash('rt-vendor-page-result', 'Job ' + esc(out.job.id) + ' is now ' + esc(out.job.status) + '.' +
          (out.financePosted ? ' ' + money(out.job.pay) + ' was posted to the host finance expense ledger.' : ''));
        renderAll();
      }
    });
  }

  function init() {
    if (!$('rt-vendor-stats')) return;
    readVendor();
    bind();
    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
