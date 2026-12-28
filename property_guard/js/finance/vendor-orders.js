/* PropertyGuard Vendor Orders & Autopay UI
   Places defined online orders for preapproved users and manages owner limits. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  if (!fin) return;

  function $(id) { return document.getElementById(id); }
  var esc = fin.escapeHtml;
  var money = fin.fmtMoney;

  function statusBadge(status) {
    if (status === 'placed') return '<span class="pg-badge pg-badge-success">Placed</span>';
    if (status === 'approved') return '<span class="pg-badge pg-badge-success">Approved</span>';
    if (status === 'pending') return '<span class="pg-badge pg-badge-warning">Pending owner</span>';
    if (status === 'rejected') return '<span class="pg-badge pg-badge-danger">Rejected</span>';
    return '<span class="pg-badge pg-badge-muted">' + esc(status) + '</span>';
  }

  function kindBadge(kind) {
    return kind === 'capital'
      ? '<span class="pg-badge pg-badge-gold">Capital</span>'
      : '<span class="pg-badge pg-badge-muted">Expense</span>';
  }

  function renderStats() {
    var el = $('vo-stats');
    if (!el) return;
    var state = fin.getState();
    var totals = fin.totals(state);
    var limit = Number(state.settings.ownerMonthlyLimit || 0);
    var spent = totals.ownerSpend;
    var pct = limit > 0 ? Math.min(100, spent / limit * 100) : 0;
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Owner Monthly Limit</span><span class="pg-stat-value pg-num">' + money(limit) + '</span><p class="pg-muted text-xs mt-1">Set in Owner Dashboard Limits below</p></article>' +
      '<article class="pg-card"><span class="pg-label">Committed This Month</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + money(spent) + '</span><div class="pg-bar mt-2"><span style="width:' + pct.toFixed(1) + '%"></span></div></article>' +
      '<article class="pg-card"><span class="pg-label">Remaining</span><span class="pg-stat-value pg-num">' + money(totals.ownerRemaining) + '</span><p class="pg-muted text-xs mt-1">Placed, approved and pending orders count</p></article>' +
      '<article class="pg-card"><span class="pg-label">Pending Approvals</span><span class="pg-stat-value pg-num text-[#FDE68A]">' + totals.pendingOrders + '</span><p class="pg-muted text-xs mt-1">' + money(totals.pendingAmount) + ' waiting for owner</p></article>';
  }

  function populateUserSelect() {
    var sel = $('vo-user');
    if (!sel) return;
    var state = fin.getState();
    var current = sel.value;
    sel.innerHTML = '<option value="">Select a user…</option>' + state.users.map(function (u) {
      return '<option value="' + esc(u.id) + '">' + esc(u.name) + ' — ' + esc(u.role) + (u.preapproved ? '' : ' (not preapproved)') + '</option>';
    }).join('');
    if (current) sel.value = current;
    if (!sel.value) {
      var owner = state.users.filter(function (u) { return u.role === 'Owner'; })[0];
      if (owner) sel.value = owner.id;
    }
  }

  function populateVendorSelect() {
    var sel = $('vo-vendor');
    if (!sel) return;
    var state = fin.getState();
    var current = sel.value;
    sel.innerHTML = '<option value="">Select an online vendor…</option>' + state.vendors.map(function (v) {
      return '<option value="' + esc(v.id) + '">' + esc(v.name) + (v.autopay ? ' — autopay on' : ' — autopay off') + '</option>';
    }).join('');
    if (current) sel.value = current;
    if (!sel.value && state.vendors[0]) sel.value = state.vendors[0].id;
  }

  function populateOrderSelect() {
    var sel = $('vo-order');
    var vendorSel = $('vo-vendor');
    if (!sel || !vendorSel) return;
    var state = fin.getState();
    var vendor = fin.vendorById(state, vendorSel.value);
    var current = sel.value;
    sel.innerHTML = '<option value="">Select a defined order…</option>' + (vendor ? vendor.orders.map(function (o) {
      return '<option value="' + esc(o.id) + '">' + esc(o.name) + ' — ' + money(o.price) + ' (' + esc(o.category) + ')</option>';
    }).join('') : '');
    if (current) {
      var exists = vendor && vendor.orders.some(function (o) { return o.id === current; });
      if (exists) sel.value = current;
    }
    if (!sel.value && vendor && vendor.orders[0]) sel.value = vendor.orders[0].id;
  }

  function populatePropertySelect() {
    var sel = $('vo-property');
    if (!sel) return;
    var current = sel.value;
    sel.innerHTML = fin.PROPERTIES.map(function (p) {
      return '<option value="' + esc(p) + '">' + esc(p) + '</option>';
    }).join('');
    if (current) sel.value = current;
  }

  function updateOrderSummary() {
    var el = $('vo-order-summary');
    if (!el) return;
    var state = fin.getState();
    var user = fin.userById(state, ($('vo-user') || {}).value);
    var vendor = fin.vendorById(state, ($('vo-vendor') || {}).value);
    var def = vendor ? fin.orderDef(vendor, ($('vo-order') || {}).value) : null;
    var qty = Math.max(1, parseInt(($('vo-qty') || {}).value, 10) || 1);
    if (!vendor || !def) {
      el.innerHTML = '<p class="pg-muted text-xs">Choose a vendor and a defined order to see the total and rules.</p>';
      return;
    }
    var total = fin.round2(def.price * qty);
    var accessOk = user && user.preapproved && (vendor.preapprovedUsers || []).indexOf(user.id) !== -1;
    var autoOk = state.settings.autopayEnabled && vendor.autopay && total <= Number(vendor.autopayLimit || 0) && total <= Number(state.settings.approvalThreshold || 0);
    var needsOwner = user && user.role === 'Owner' ? false : !(accessOk && autoOk);
    el.innerHTML =
      '<div class="pg-subcard flex flex-col gap-1.5 text-xs">' +
        '<div class="flex justify-between"><span class="pg-muted">Unit price × qty</span><span class="pg-num">' + money(def.price) + ' × ' + qty + '</span></div>' +
        '<div class="flex justify-between text-sm font-semibold"><span>Order total</span><span class="pg-num text-[#D4AF37]">' + money(total) + '</span></div>' +
        '<div class="flex justify-between"><span class="pg-muted">Posts to</span><span>' + (def.kind === 'capital' ? 'Capital' : 'Expense') + ' → ' + esc(def.category) + '</span></div>' +
        '<div class="flex justify-between"><span class="pg-muted">User access</span><span>' + (accessOk ? '<span class="pg-badge pg-badge-success">Preapproved</span>' : '<span class="pg-badge pg-badge-danger">Not allowed</span>') + '</span></div>' +
        '<div class="flex justify-between"><span class="pg-muted">Routing</span><span>' + (needsOwner ? '<span class="pg-badge pg-badge-warning">Needs owner approval</span>' : '<span class="pg-badge pg-badge-success">Placed automatically</span>') + '</span></div>' +
      '</div>';
  }

  function renderOwnerForm() {
    var state = fin.getState();
    if ($('vo-owner-limit')) $('vo-owner-limit').value = state.settings.ownerMonthlyLimit;
    if ($('vo-approval-threshold')) $('vo-approval-threshold').value = state.settings.approvalThreshold;
    if ($('vo-autopay-master')) $('vo-autopay-master').checked = !!state.settings.autopayEnabled;
  }

  function renderApprovals() {
    var el = $('vo-approvals');
    if (!el) return;
    var state = fin.getState();
    var pending = state.orders.filter(function (o) { return o.status === 'pending'; });
    if (!pending.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No orders are waiting for owner approval.</p>';
      return;
    }
    el.innerHTML = pending.map(function (o) {
      return '<div class="pg-subcard flex items-center justify-between gap-3 mt-2">' +
        '<div class="min-w-0"><p class="text-sm font-semibold truncate">' + esc(o.name) + ' × ' + o.qty + '</p>' +
        '<p class="pg-muted text-xs">' + esc(o.vendorName) + ' • ' + esc(o.userName) + ' • ' + money(o.total) + '</p></div>' +
        '<div class="flex gap-2 shrink-0"><button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-approve="' + esc(o.id) + '">Approve</button>' +
        '<button type="button" class="pg-btn pg-btn-danger pg-btn-sm" data-reject="' + esc(o.id) + '">Reject</button></div></div>';
    }).join('');
  }

  function renderVendors() {
    var el = $('vo-vendors');
    if (!el) return;
    var state = fin.getState();
    var users = state.users;
    el.innerHTML = state.vendors.map(function (v) {
      var spent = fin.vendorSpend(state, v.id);
      var pct = v.monthlyLimit > 0 ? Math.min(100, spent / v.monthlyLimit * 100) : 0;
      var accessRows = users.map(function (u) {
        var checked = (v.preapprovedUsers || []).indexOf(u.id) !== -1;
        return '<label class="flex items-center gap-2 text-xs py-0.5 cursor-pointer">' +
          '<input type="checkbox" class="vo-access accent-[#D4AF37]" data-vendor="' + esc(v.id) + '" data-user="' + esc(u.id) + '"' + (checked ? ' checked' : '') + '>' +
          '<span>' + esc(u.name) + (u.preapproved ? '' : ' <span class="pg-muted">(not preapproved)</span>') + '</span></label>';
      }).join('');
      return '<div class="pg-card flex flex-col gap-3" data-vendor-card="' + esc(v.id) + '">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div><h3 class="text-sm font-bold">' + esc(v.name) + '</h3><p class="pg-muted text-xs">' + esc(v.category) + '</p></div>' +
          (v.autopay ? '<span class="pg-badge pg-badge-success">Autopay on</span>' : '<span class="pg-badge pg-badge-muted">Autopay off</span>') +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="pg-label">Autopay limit (per order)</label><input class="pg-input vo-vendor-autopay-limit" type="number" min="0" step="1" value="' + v.autopayLimit + '"></div>' +
          '<div><label class="pg-label">Monthly vendor limit</label><input class="pg-input vo-vendor-monthly" type="number" min="0" step="1" value="' + v.monthlyLimit + '"></div>' +
        '</div>' +
        '<label class="flex items-center gap-2 text-xs cursor-pointer"><input type="checkbox" class="vo-vendor-autopay accent-[#D4AF37]"' + (v.autopay ? ' checked' : '') + '><span>Enable autopay for this vendor</span></label>' +
        '<div><div class="flex justify-between text-xs mb-1"><span class="pg-muted">Spent this month</span><span class="pg-num">' + money(spent) + ' / ' + money(v.monthlyLimit) + '</span></div><div class="pg-bar"><span style="width:' + pct.toFixed(1) + '%"></span></div></div>' +
        '<div><p class="pg-label">Preapproved users for ' + esc(v.name) + '</p>' + accessRows + '</div>' +
        '<button type="button" class="pg-btn pg-btn-sm vo-vendor-save" data-vendor="' + esc(v.id) + '">Save vendor limits</button>' +
      '</div>';
    }).join('');
  }

  function renderUsers() {
    var el = $('vo-users');
    if (!el) return;
    var state = fin.getState();
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>User</th><th>Role</th><th>Preapproved</th><th>Per-order limit</th><th>Monthly limit</th><th>Used this month</th><th>Remaining</th><th></th>' +
      '</tr></thead><tbody>' + state.users.map(function (u) {
        var spent = fin.userSpend(state, u.id);
        var remaining = Math.max(0, Number(u.monthlyLimit || 0) - spent);
        return '<tr data-user-row="' + esc(u.id) + '">' +
          '<td><span class="font-semibold">' + esc(u.name) + '</span></td>' +
          '<td class="pg-muted">' + esc(u.role) + '</td>' +
          '<td><label class="inline-flex items-center gap-1.5 text-xs cursor-pointer"><input type="checkbox" class="vo-user-preapproved accent-[#D4AF37]"' + (u.preapproved ? ' checked' : '') + '><span>' + (u.preapproved ? 'Yes' : 'No') + '</span></label></td>' +
          '<td><input class="pg-input vo-user-perorder w-28" type="number" min="0" step="1" value="' + (u.perOrderLimit || 0) + '"' + (u.preapproved ? '' : ' disabled') + '></td>' +
          '<td><input class="pg-input vo-user-monthly w-28" type="number" min="0" step="1" value="' + (u.monthlyLimit || 0) + '"' + (u.preapproved ? '' : ' disabled') + '></td>' +
          '<td class="pg-num">' + money(spent) + '</td>' +
          '<td class="pg-num">' + money(remaining) + '</td>' +
          '<td><button type="button" class="pg-btn pg-btn-sm vo-user-save" data-user="' + esc(u.id) + '">Save</button></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderOrders() {
    var el = $('vo-orders');
    if (!el) return;
    var state = fin.getState();
    var orders = state.orders || [];
    if (!orders.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No orders yet. Place a defined order above to start tracking capital and expenses.</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Placed</th><th>Order</th><th>User</th><th>Vendor</th><th>Property</th><th>Qty</th><th class="text-right">Total</th><th>Posts to</th><th>Status</th><th></th>' +
      '</tr></thead><tbody>' + orders.map(function (o) {
        var date = String(o.placedAt || '').slice(0, 10);
        var actions = o.status === 'pending'
          ? '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-approve="' + esc(o.id) + '">Approve</button> <button type="button" class="pg-btn pg-btn-danger pg-btn-sm" data-reject="' + esc(o.id) + '">Reject</button>'
          : '';
        return '<tr>' +
          '<td class="pg-muted whitespace-nowrap">' + esc(date) + '<br><span class="text-[11px]">' + esc(o.id) + '</span></td>' +
          '<td><span class="font-semibold">' + esc(o.name) + '</span><br><span class="pg-muted text-[11px]">' + esc(o.sku || '') + (o.note ? ' • ' + esc(o.note) : '') + '</span></td>' +
          '<td>' + esc(o.userName || '') + '</td>' +
          '<td>' + esc(o.vendorName || '') + '</td>' +
          '<td class="pg-muted">' + esc(o.property || '') + '</td>' +
          '<td class="pg-num">' + o.qty + '</td>' +
          '<td class="pg-num text-right">' + money(o.total) + '</td>' +
          '<td>' + kindBadge(o.kind) + ' <span class="pg-muted text-xs">' + esc(o.category) + '</span></td>' +
          '<td>' + statusBadge(o.status) + '</td>' +
          '<td class="whitespace-nowrap">' + actions + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderResult(result) {
    var el = $('vo-order-result');
    if (!el) return;
    if (!result) { el.innerHTML = ''; return; }
    if (result.ok) {
      el.innerHTML = '<div class="pg-result-ok"><strong>' + (result.status === 'placed' ? 'Order placed.' : 'Order sent to owner for approval.') + '</strong> ' +
        esc(result.order.name) + ' × ' + result.order.qty + ' — ' + money(result.total) + ' • ' + esc(result.order.id) +
        (result.status === 'placed' ? ' • posted to ' + esc(result.order.kind) + ' (' + esc(result.order.category) + ')' : ' • limit reserved until owner decides') +
        '</div>';
    } else {
      el.innerHTML = '<div class="pg-result-blocked"><strong>Order blocked.</strong><ul>' +
        result.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
    }
  }

  function renderAll() {
    renderStats();
    renderOwnerForm();
    renderApprovals();
    renderVendors();
    renderUsers();
    renderOrders();
    updateOrderSummary();
  }

  function init() {
    if (!$('vo-order-form')) return;
    populateUserSelect();
    populateVendorSelect();
    populateOrderSelect();
    populatePropertySelect();
    renderAll();

    var vendorSel = $('vo-vendor');
    if (vendorSel) {
      vendorSel.addEventListener('change', function () {
        $('vo-order').value = '';
        populateOrderSelect();
        updateOrderSummary();
      });
    }
    ['vo-order', 'vo-qty', 'vo-user'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('change', updateOrderSummary);
    });
    var qtyEl = $('vo-qty');
    if (qtyEl) qtyEl.addEventListener('input', updateOrderSummary);

    var orderForm = $('vo-order-form');
    if (orderForm) {
      orderForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var result = fin.placeOrder({
          userId: ($('vo-user') || {}).value,
          vendorId: ($('vo-vendor') || {}).value,
          orderId: ($('vo-order') || {}).value,
          qty: ($('vo-qty') || {}).value,
          property: ($('vo-property') || {}).value,
          note: ($('vo-note') || {}).value
        });
        renderResult(result);
        if (result.ok) {
          if ($('vo-note')) $('vo-note').value = '';
          populateVendorSelect();
          populateOrderSelect();
        }
        renderAll();
      });
    }

    var ownerForm = $('vo-owner-form');
    if (ownerForm) {
      ownerForm.addEventListener('submit', function (e) {
        e.preventDefault();
        fin.setSettings({
          ownerMonthlyLimit: ($('vo-owner-limit') || {}).value,
          approvalThreshold: ($('vo-approval-threshold') || {}).value,
          autopayEnabled: !!($('vo-autopay-master') || {}).checked
        });
        var msg = $('vo-owner-result');
        if (msg) msg.innerHTML = '<div class="pg-result-ok">Owner limits saved.</div>';
        renderAll();
      });
    }

    document.addEventListener('click', function (e) {
      var approve = e.target.closest ? e.target.closest('[data-approve]') : null;
      if (approve) {
        var r = fin.approveOrder(approve.getAttribute('data-approve'));
        if (!r.ok) {
          var res = $('vo-order-result');
          if (res) res.innerHTML = '<div class="pg-result-blocked"><strong>Cannot approve.</strong> ' + esc((r.reasons || []).join(' ')) + '</div>';
        }
        renderAll();
        return;
      }
      var reject = e.target.closest ? e.target.closest('[data-reject]') : null;
      if (reject) {
        fin.rejectOrder(reject.getAttribute('data-reject'));
        renderAll();
        return;
      }
      var vSave = e.target.closest ? e.target.closest('.vo-vendor-save') : null;
      if (vSave) {
        var vid = vSave.getAttribute('data-vendor');
        var card = vSave.closest('[data-vendor-card]');
        fin.setVendorLimit(vid, 'autopay', card.querySelector('.vo-vendor-autopay').checked);
        fin.setVendorLimit(vid, 'autopayLimit', card.querySelector('.vo-vendor-autopay-limit').value);
        fin.setVendorLimit(vid, 'monthlyLimit', card.querySelector('.vo-vendor-monthly').value);
        renderAll();
        return;
      }
      var uSave = e.target.closest ? e.target.closest('.vo-user-save') : null;
      if (uSave) {
        var uid = uSave.getAttribute('data-user');
        var row = uSave.closest('[data-user-row]');
        var pre = row.querySelector('.vo-user-preapproved');
        fin.setUserLimit(uid, 'preapproved', pre.checked);
        if (pre.checked) {
          fin.setUserLimit(uid, 'perOrderLimit', row.querySelector('.vo-user-perorder').value);
          fin.setUserLimit(uid, 'monthlyLimit', row.querySelector('.vo-user-monthly').value);
        }
        renderAll();
        return;
      }
    });

    document.addEventListener('change', function (e) {
      if (e.target.classList && e.target.classList.contains('vo-access')) {
        fin.setUserVendorAccess(e.target.getAttribute('data-user'), e.target.getAttribute('data-vendor'), e.target.checked);
        renderVendors();
        populateUserSelect();
        updateOrderSummary();
      }
    });

    var resetBtn = $('vo-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Reset vendor orders, limits and seeded finance data?')) return;
        fin.reset();
        populateUserSelect();
        populateVendorSelect();
        populateOrderSelect();
        renderResult(null);
        renderAll();
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
