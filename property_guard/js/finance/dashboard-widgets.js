/* PropertyGuard Owner Dashboard finance widgets
   Shows capital by category and per-vendor autopay limits on the owner dashboard. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  if (!fin) return;

  var esc = fin.escapeHtml;
  var money = fin.fmtMoney0;

  function renderCapitalWidget() {
    var el = document.getElementById('pg-capital-widget');
    if (!el) return;
    var state = fin.getState();
    var byCat = fin.capitalByCategory(state);
    var total = byCat.reduce(function (s, c) { return s + c.amount; }, 0);
    var top = byCat.slice(0, 5);
    el.innerHTML =
      '<div class="flex items-center justify-between gap-2 mb-3">' +
        '<h2 class="font-headline font-bold text-[15px]">Capital by Category</h2>' +
        '<a href="../finance/CapitalTracker.html" class="text-[#D4AF37] text-xs font-semibold hover:underline">Open tracker →</a>' +
      '</div>' +
      '<p class="text-2xl font-bold pg-num mb-3">' + money(total) + '</p>' +
      (top.length ? top.map(function (c) {
        var pct = total > 0 ? (c.amount / total * 100) : 0;
        return '<div class="mb-2.5">' +
          '<div class="flex justify-between text-xs mb-1"><span>' + esc(c.category) + '</span><span class="pg-num">' + money(c.amount) + ' · ' + Math.round(pct) + '%</span></div>' +
          '<div class="h-1.5 rounded-full bg-[#2A2A2A] overflow-hidden"><div class="h-full rounded-full bg-[#D4AF37]" style="width:' + pct.toFixed(1) + '%"></div></div>' +
        '</div>';
      }).join('') : '<p class="text-xs text-gray-400">No capital entries yet.</p>');
  }

  function renderAutopayWidget() {
    var el = document.getElementById('pg-autopay-widget');
    if (!el) return;
    var state = fin.getState();
    var totals = fin.totals(state);
    var limit = Number(state.settings.ownerMonthlyLimit || 0);
    var month = fin.currentMonthKey();
    el.innerHTML =
      '<div class="flex items-center justify-between gap-2 mb-3">' +
        '<h2 class="font-headline font-bold text-[15px]">Vendor Autopay Limits</h2>' +
        '<a href="../payments/VendorOrdersAutopay.html" class="text-[#D4AF37] text-xs font-semibold hover:underline">Manage orders →</a>' +
      '</div>' +
      '<div class="flex justify-between text-xs mb-1"><span>Owner monthly orders</span><span class="pg-num">' + fin.fmtMoney(totals.ownerSpend) + ' / ' + fin.fmtMoney(limit) + '</span></div>' +
      '<div class="h-1.5 rounded-full bg-[#2A2A2A] overflow-hidden mb-3"><div class="h-full rounded-full bg-[#D4AF37]" style="width:' + (limit > 0 ? Math.min(100, totals.ownerSpend / limit * 100).toFixed(1) : '0') + '%"></div></div>' +
      state.vendors.map(function (v) {
        var spent = fin.vendorSpend(state, v.id, month);
        return '<div class="flex items-center justify-between gap-2 py-1.5 border-b border-[#2A2A2A] last:border-b-0 text-xs">' +
          '<span class="truncate">' + esc(v.name) + '</span>' +
          '<span class="flex items-center gap-2 shrink-0"><span class="pg-badge ' + (v.autopay ? 'pg-badge-success' : 'pg-badge-muted') + '">' + (v.autopay ? 'Auto ' + money(v.autopayLimit) : 'Off') + '</span>' +
          '<span class="pg-num text-gray-400">' + money(spent) + ' / ' + money(v.monthlyLimit) + '</span></span>' +
        '</div>';
      }).join('');
  }

  function init() {
    renderCapitalWidget();
    renderAutopayWidget();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
