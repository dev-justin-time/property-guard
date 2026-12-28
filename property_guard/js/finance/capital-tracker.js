/* PropertyGuard Capital Tracker UI
   Tracks all capital by category and posts vendor capital orders automatically. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  if (!fin) return;

  function $(id) { return document.getElementById(id); }
  var esc = fin.escapeHtml;
  var money = fin.fmtMoney;

  function fillSelects() {
    var state = fin.getState();
    var propSel = $('ct-property');
    if (propSel) {
      propSel.innerHTML = fin.PROPERTIES.map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join('');
    }
    var catSel = $('ct-category');
    if (catSel) {
      catSel.innerHTML = fin.CAPITAL_CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
    }
    var fundSel = $('ct-funding');
    if (fundSel) {
      fundSel.innerHTML = fin.FUNDING_SOURCES.map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + '</option>'; }).join('');
    }
    if ($('ct-date') && !$('ct-date').value) $('ct-date').value = fin.todayISO();

    var filterCat = $('ct-filter-category');
    if (filterCat) {
      var cur = filterCat.value;
      filterCat.innerHTML = '<option value="">All categories</option>' + fin.CAPITAL_CATEGORIES.map(function (c) {
        return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
      }).join('');
      filterCat.value = cur;
    }
    var filterProp = $('ct-filter-property');
    if (filterProp) {
      var curP = filterProp.value;
      filterProp.innerHTML = '<option value="">All properties</option>' + fin.PROPERTIES.concat(['Portfolio']).map(function (p) {
        return '<option value="' + esc(p) + '">' + esc(p) + '</option>';
      }).join('');
      filterProp.value = curP;
    }
  }

  function renderStats() {
    var el = $('ct-stats');
    if (!el) return;
    var state = fin.getState();
    var byCat = fin.capitalByCategory(state);
    var total = byCat.reduce(function (s, c) { return s + c.amount; }, 0);
    var year = String(new Date().getFullYear());
    var yearTotal = state.capital.filter(function (c) { return String(c.date || '').indexOf(year) === 0; }).reduce(function (s, c) { return s + Number(c.amount || 0); }, 0);
    var top = byCat[0];
    var orderCount = state.capital.filter(function (c) { return c.source === 'order'; }).length;
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Total Capital Tracked</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + money(total) + '</span><p class="pg-muted text-xs mt-1">' + state.capital.length + ' items across ' + byCat.length + ' categories</p></article>' +
      '<article class="pg-card"><span class="pg-label">This Year (' + year + ')</span><span class="pg-stat-value pg-num">' + money(yearTotal) + '</span><p class="pg-muted text-xs mt-1">All capital entries dated this year</p></article>' +
      '<article class="pg-card"><span class="pg-label">Largest Category</span><span class="pg-stat-value text-xl">' + (top ? esc(top.category) : '—') + '</span><p class="pg-muted text-xs mt-1">' + (top ? money(top.amount) + ' • ' + Math.round(top.share * 100) + '% of capital' : 'No capital entries yet') + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">From Vendor Orders</span><span class="pg-stat-value pg-num">' + orderCount + '</span><p class="pg-muted text-xs mt-1">Capital orders posted from Vendor Orders &amp; Autopay</p></article>';
  }

  function renderCategories() {
    var el = $('ct-categories');
    if (!el) return;
    var state = fin.getState();
    var byCat = fin.capitalByCategory(state);
    var total = byCat.reduce(function (s, c) { return s + c.amount; }, 0);
    var map = {};
    byCat.forEach(function (c) { map[c.category] = c; });
    el.innerHTML = fin.CAPITAL_CATEGORIES.map(function (cat) {
      var row = map[cat] || { amount: 0, count: 0 };
      var pct = total > 0 ? row.amount / total * 100 : 0;
      return '<div class="pg-subcard flex flex-col gap-2" data-cat-card="' + esc(cat) + '">' +
        '<div class="flex justify-between items-baseline gap-2"><span class="text-sm font-semibold">' + esc(cat) + '</span><span class="pg-num text-sm">' + money(row.amount) + '</span></div>' +
        '<div class="pg-bar"><span style="width:' + pct.toFixed(1) + '%"></span></div>' +
        '<span class="pg-muted text-[11px]">' + row.count + ' item' + (row.count === 1 ? '' : 's') + ' • ' + pct.toFixed(1) + '% of total</span>' +
      '</div>';
    }).join('');
  }

  function renderTable() {
    var el = $('ct-table');
    if (!el) return;
    var state = fin.getState();
    var cat = ($('ct-filter-category') || {}).value || '';
    var prop = ($('ct-filter-property') || {}).value || '';
    var rows = state.capital.filter(function (c) {
      return (!cat || c.category === cat) && (!prop || c.property === prop);
    }).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    if (!rows.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No capital entries match these filters.</p>';
      return;
    }
    var total = rows.reduce(function (s, r) { return s + Number(r.amount || 0); }, 0);
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Date</th><th>Property</th><th>Category</th><th>Description</th><th>Vendor / Payee</th><th>Funding</th><th class="text-right">Amount</th><th>Source</th><th></th>' +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' +
          '<td class="pg-muted whitespace-nowrap">' + esc(r.date) + '</td>' +
          '<td>' + esc(r.property) + '</td>' +
          '<td><span class="pg-badge pg-badge-gold">' + esc(r.category) + '</span></td>' +
          '<td>' + esc(r.description) + (r.ref ? '<br><span class="pg-muted text-[11px]">Ref: ' + esc(r.ref) + '</span>' : '') + '</td>' +
          '<td class="pg-muted">' + esc(r.vendor || '—') + '</td>' +
          '<td class="pg-muted">' + esc(r.funding || '—') + '</td>' +
          '<td class="pg-num text-right">' + money(r.amount) + '</td>' +
          '<td>' + (r.source === 'order' ? '<span class="pg-badge pg-badge-success">Vendor order</span>' : '<span class="pg-badge pg-badge-muted">Manual</span>') + '</td>' +
          '<td><button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-ct-delete="' + esc(r.id) + '">Delete</button></td>' +
        '</tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="6" class="pg-muted">Total shown</td><td class="pg-num text-right font-bold">' + money(total) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
  }

  function renderAll() {
    renderStats();
    renderCategories();
    renderTable();
  }

  function exportCsv() {
    var state = fin.getState();
    var rows = [['Date', 'Property', 'Category', 'Description', 'Vendor', 'Funding', 'Reference', 'Amount', 'Source']];
    state.capital.forEach(function (r) {
      rows.push([r.date, r.property, r.category, r.description, r.vendor || '', r.funding || '', r.ref || '', r.amount, r.source || 'manual']);
    });
    fin.downloadCsv('propertyguard-capital-by-category.csv', rows);
  }

  function init() {
    if (!$('ct-form')) return;
    fillSelects();
    renderAll();

    $('ct-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var result = fin.addCapital({
        date: ($('ct-date') || {}).value,
        property: ($('ct-property') || {}).value,
        category: ($('ct-category') || {}).value,
        description: ($('ct-description') || {}).value,
        vendor: ($('ct-vendor') || {}).value,
        funding: ($('ct-funding') || {}).value,
        ref: ($('ct-ref') || {}).value,
        amount: ($('ct-amount') || {}).value
      });
      var box = $('ct-result');
      if (result.ok) {
        if (box) box.innerHTML = '<div class="pg-result-ok">Added ' + money(result.entry.amount) + ' to ' + esc(result.entry.category) + '.</div>';
        if ($('ct-description')) $('ct-description').value = '';
        if ($('ct-vendor')) $('ct-vendor').value = '';
        if ($('ct-ref')) $('ct-ref').value = '';
        if ($('ct-amount')) $('ct-amount').value = '';
        renderAll();
      } else if (box) {
        box.innerHTML = '<div class="pg-result-blocked">' + esc((result.reasons || []).join(' ')) + '</div>';
      }
    });

    ['ct-filter-category', 'ct-filter-property'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('change', renderTable);
    });

    document.addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('[data-ct-delete]') : null;
      if (!del) return;
      if (!window.confirm('Delete this capital entry?')) return;
      fin.removeLedgerEntry('capital', del.getAttribute('data-ct-delete'));
      renderAll();
    });

    var exportBtn = $('ct-export');
    if (exportBtn) exportBtn.addEventListener('click', exportCsv);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
