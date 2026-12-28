/* PropertyGuard CPA Tax Center UI
   Filing tracker, payroll tax calculators, sales/local tax calculators,
   expense entry and reports. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  var cpa = PG.cpa;
  if (!fin || !cpa) return;

  function $(id) { return document.getElementById(id); }
  var esc = fin.escapeHtml;
  var money = fin.fmtMoney;

  function statusBadge(row) {
    var map = {
      'paid': ['pg-badge-success', 'Paid'],
      'filed': ['pg-badge-gold', 'Filed'],
      'overdue': ['pg-badge-danger', 'Overdue'],
      'due-soon': ['pg-badge-warning', 'Due soon'],
      'upcoming': ['pg-badge-muted', 'Upcoming']
    };
    var item = map[row.status] || map.upcoming;
    var due = row.days < 0 ? Math.abs(row.days) + ' days late' : row.days === 0 ? 'Due today' : 'in ' + row.days + ' days';
    return '<span class="pg-badge ' + item[0] + '">' + item[1] + '</span><br><span class="pg-muted text-[11px]">' + due + '</span>';
  }

  // ---------- Stats ----------
  function renderStats() {
    var el = $('cpa-stats');
    if (!el) return;
    var report = cpa.runReport();
    var fmt = new Date(report.generatedAt).toLocaleDateString();
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Operating Expenses</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + money(report.expenseTotal) + '</span><p class="pg-muted text-xs mt-1">' + report.expenses.length + ' categories • ' + Math.round(report.expenseRatio * 100) + '% of income</p></article>' +
      '<article class="pg-card"><span class="pg-label">Capital Tracked (YTD)</span><span class="pg-stat-value pg-num">' + money(report.capitalTotal) + '</span><p class="pg-muted text-xs mt-1">' + report.capital.length + ' capital categories</p></article>' +
      '<article class="pg-card"><span class="pg-label">Open Filings</span><span class="pg-stat-value pg-num">' + report.openFilings + '</span><p class="pg-muted text-xs mt-1">' + report.overdueFilings + ' overdue • ' + esc(fmt) + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">Next Due</span><span class="pg-stat-value text-xl">' + (report.nextFiling ? esc(report.nextFiling.agency) : '—') + '</span><p class="pg-muted text-xs mt-1">' + (report.nextFiling ? esc(report.nextFiling.period) + ' • due ' + esc(report.nextFiling.dueDate) : 'No open filings') + '</p></article>';
  }

  // ---------- Filing tracker ----------
  function renderTracker() {
    var el = $('cpa-tracker');
    if (!el) return;
    var rows = cpa.getSchedule(new Date(), 2);
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Agency / Filing</th><th>Period</th><th>Due</th><th>Amount</th><th>Confirmation #</th><th>Status</th><th>Actions</th>' +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr data-cpa-row="' + esc(r.key) + '">' +
          '<td><span class="font-semibold">' + esc(r.agency) + '</span><br><span class="text-xs">' + esc(r.name) + '</span><br><span class="pg-muted text-[11px]">' + esc(r.form) + '</span></td>' +
          '<td class="whitespace-nowrap">' + esc(r.period) + '</td>' +
          '<td class="whitespace-nowrap pg-num">' + esc(r.dueDate) + '</td>' +
          '<td><input class="pg-input cpa-amount w-28" type="number" min="0" step="0.01" placeholder="0.00" value="' + esc(r.amount) + '"></td>' +
          '<td><input class="pg-input cpa-conf w-32" type="text" placeholder="Confirmation" value="' + esc(r.confirmation) + '"></td>' +
          '<td>' + statusBadge(r) + '</td>' +
          '<td class="whitespace-nowrap">' +
            '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-cpa-action="save">Save</button> ' +
            '<button type="button" class="pg-btn pg-btn-sm" data-cpa-action="filed">Mark filed</button> ' +
            '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-cpa-action="paid">Mark paid</button>' +
            (r.savedStatus ? ' <button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-cpa-action="reopen">Reopen</button>' : '') +
          '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pg-muted text-xs mt-3">' + esc(cpa.RATES_NOTE) + '</p>';
  }

  function handleTrackerClick(btn) {
    var action = btn.getAttribute('data-cpa-action');
    var row = btn.closest('[data-cpa-row]');
    if (!row) return;
    var key = row.getAttribute('data-cpa-row');
    var amount = row.querySelector('.cpa-amount').value;
    var confirmation = row.querySelector('.cpa-conf').value;
    var patch = { amount: amount === '' ? '' : fin.round2(amount), confirmation: confirmation };
    if (action === 'save') patch.status = (cpa.getSchedule(new Date(), 2).filter(function (r) { return r.key === key; })[0] || {}).savedStatus || undefined;
    if (action === 'filed') patch.status = 'filed';
    if (action === 'paid') patch.status = 'paid';
    if (action === 'reopen') { patch.status = ''; patch.filedAt = ''; patch.paidAt = ''; }
    if (patch.status === undefined) delete patch.status;
    cpa.saveFiling(key, patch);
    renderAll();
    var el = $('cpa-tracker-msg');
    if (el) el.innerHTML = '<div class="pg-result-ok">Filing record updated.</div>';
  }

  // ---------- Payroll and FICA ----------
  function renderPayrollResult() {
    var el = $('cpa-payroll-result');
    if (!el) return;
    var result = cpa.computePayrollTaxes({
      grossWages: ($('cp-wages') || {}).value,
      ytdWagesBefore: ($('cp-ytd') || {}).value,
      rates: {
        ssRate: ($('cp-ss-rate') || {}).value,
        ssWageBase: ($('cp-ss-base') || {}).value,
        medicareRate: ($('cp-medicare') || {}).value,
        futaRate: ($('cp-futa-rate') || {}).value,
        futaWageBase: ($('cp-futa-base') || {}).value,
        uiRate: ($('cp-ui-rate') || {}).value,
        ettRate: ($('cp-ett-rate') || {}).value,
        sdiRate: ($('cp-sdi-rate') || {}).value,
        uiWageLimit: ($('cp-ui-limit') || {}).value,
        wcPer100: ($('cp-wc-rate') || {}).value
      }
    });
    var rows = [
      ['FICA — Social Security (employer)', result.socialSecurity, '6.2% up to the Social Security wage base'],
      ['FICA — Medicare (employer)', result.medicare, '1.45% of all wages, no limit'],
      ['FICA employer subtotal', result.ficaEmployer, 'Reported on Form 941'],
      ['FICA employee withholding', result.ficaEmployee, 'Includes 0.9% additional Medicare over the threshold'],
      ['FUTA (federal unemployment)', result.futa, '6.0% on first $7,000 less state credit'],
      ['EDD — UI (unemployment)', result.ui, 'Employer-paid, wage limit applies'],
      ['EDD — ETT (training tax)', result.ett, 'Employer-paid, same wage limit as UI'],
      ['EDD — SDI withholding', result.sdi, 'Employee-paid, withheld from pay'],
      ['Workers\' comp estimate', result.workersComp, 'Payroll × carrier rate per $100']
    ];
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Item</th><th class="text-right">Amount</th><th>Rule / note</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="' + (/subtotal|employee withholding/.test(r[0]) ? 'font-semibold' : '') + '">' + esc(r[0]) + '</td><td class="pg-num text-right">' + money(r[1]) + '</td><td class="pg-muted text-xs">' + esc(r[2]) + '</td></tr>';
      }).join('') +
      '<tr><td class="font-bold text-[#F4E4C1]">Employer payroll tax cost</td><td class="pg-num text-right font-bold text-[#F4E4C1]">' + money(result.employerTotal) + '</td><td class="pg-muted text-xs">Employer taxes added on top of gross wages</td></tr>' +
      '<tr><td class="font-bold">Employee withholding</td><td class="pg-num text-right font-bold">' + money(result.employeeTotal) + '</td><td class="pg-muted text-xs">FICA employee share + SDI withheld from pay. CA income tax withholding (PIT) uses EDD tables and is not estimated here.</td></tr>' +
      '</tbody></table></div>';
  }

  // ---------- Sales and local taxes ----------
  function renderSalesResult() {
    var el = $('cpa-sales-result');
    if (el) {
      var r = cpa.computeSalesTax(($('cpa-sales-amount') || {}).value, ($('cpa-sales-rate') || {}).value);
      el.innerHTML = '<div class="pg-result-info">Sales tax <strong>' + money(r.tax) + '</strong> on ' + money(r.sales) + ' taxable sales at ' + (r.rate * 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') + '%. Total collected: <strong>' + money(r.total) + '</strong>.</div>';
    }
    var lc = $('cpa-lacity-result');
    if (lc) {
      var l = cpa.computeLaCityTax(($('cpa-lacity-gross') || {}).value, ($('cpa-lacity-rate') || {}).value, ($('cpa-lacity-exempt') || {}).value);
      lc.innerHTML = '<div class="pg-result-info">Taxable gross receipts <strong>' + money(l.taxable) + '</strong> after ' + money(l.exemption) + ' exemption. LA City business tax estimate: <strong>' + money(l.tax) + '</strong>.</div>';
    }
    var wc = $('cpa-wc-result');
    if (wc) {
      var w = cpa.computeWorkersComp(($('cpa-wc-payroll') || {}).value, ($('cpa-wc-rate') || {}).value);
      wc.innerHTML = '<div class="pg-result-info">Workers\' comp premium estimate: <strong>' + money(w.premium) + '</strong> on ' + money(w.payroll) + ' payroll at $' + w.ratePer100.toFixed(2) + ' per $100.</div>';
    }
  }

  // ---------- Expenses and P&L ----------
  function fillExpenseSelects() {
    var cat = $('cpa-exp-category');
    if (cat) {
      cat.innerHTML = fin.EXPENSE_CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
    }
    var prop = $('cpa-exp-property');
    if (prop) {
      prop.innerHTML = fin.PROPERTIES.concat(['Portfolio']).map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join('');
    }
    if ($('cpa-exp-date') && !$('cpa-exp-date').value) $('cpa-exp-date').value = fin.todayISO();
    var income = $('cpa-income-input');
    if (income) income.value = fin.getState().settings.monthlyIncome;
  }

  function renderExpenses() {
    var state = fin.getState();
    var table = $('cpa-expenses-table');
    if (table) {
      var rows = state.expenses.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      if (!rows.length) table.innerHTML = '<p class="pg-muted text-sm">No expenses recorded yet.</p>';
      else {
        table.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Vendor / Payee</th><th>Property</th><th class="text-right">Amount</th><th></th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td class="pg-muted whitespace-nowrap">' + esc(r.date) + '</td><td><span class="pg-badge pg-badge-muted">' + esc(r.category) + '</span></td><td>' + esc(r.description) + '</td><td class="pg-muted">' + esc(r.vendor || '—') + '</td><td class="pg-muted">' + esc(r.property || '—') + '</td><td class="pg-num text-right">' + money(r.amount) + '</td><td><button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-exp-delete="' + esc(r.id) + '">Delete</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      }
    }
    var sum = $('cpa-expenses-summary');
    if (sum) {
      var byCat = fin.expensesByCategory(state);
      var total = byCat.reduce(function (s, c) { return s + c.amount; }, 0);
      sum.innerHTML = byCat.map(function (c) {
        var pct = total > 0 ? c.amount / total * 100 : 0;
        return '<div class="mb-2.5"><div class="flex justify-between text-xs mb-1"><span>' + esc(c.category) + '</span><span class="pg-num">' + money(c.amount) + ' · ' + pct.toFixed(1) + '%</span></div><div class="pg-bar"><span style="width:' + pct.toFixed(1) + '%"></span></div></div>';
      }).join('') + '<div class="flex justify-between pt-2 mt-2 border-t border-[#2A2A2A] text-sm font-bold"><span>Total operating expenses</span><span class="pg-num">' + money(total) + '</span></div>';
    }
  }

  // ---------- Reports ----------
  function renderReport() {
    var el = $('cpa-report');
    if (!el) return;
    var report = cpa.runReport();
    var expenseRows = report.expenses.map(function (c) {
      return '<tr><td>' + esc(c.category) + '</td><td class="pg-num text-right">' + money(c.amount) + '</td><td class="pg-num text-right">' + (report.expenseTotal > 0 ? (c.amount / report.expenseTotal * 100).toFixed(1) : '0.0') + '%</td></tr>';
    }).join('');
    var capitalRows = report.capital.map(function (c) {
      return '<tr><td>' + esc(c.category) + '</td><td class="pg-num text-right">' + money(c.amount) + '</td><td class="pg-num text-right">' + (report.capitalTotal > 0 ? (c.amount / report.capitalTotal * 100).toFixed(1) : '0.0') + '%</td></tr>';
    }).join('');
    var nextRows = report.schedule.slice(0, 8).map(function (r) {
      return '<tr><td>' + esc(r.agency) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.period) + '</td><td class="pg-num">' + esc(r.dueDate) + '</td><td>' + esc(r.status) + '</td></tr>';
    }).join('');
    el.innerHTML =
      '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">' +
        '<div class="pg-subcard"><span class="pg-label">Monthly Income</span><span class="pg-num text-lg font-bold">' + money(report.income) + '</span></div>' +
        '<div class="pg-subcard"><span class="pg-label">Operating Expenses</span><span class="pg-num text-lg font-bold text-[#FFDAD6]">' + money(report.expenseTotal) + '</span></div>' +
        '<div class="pg-subcard"><span class="pg-label">Net Operating Income</span><span class="pg-num text-lg font-bold text-[#BBF7D0]">' + money(report.noi) + '</span></div>' +
        '<div class="pg-subcard"><span class="pg-label">Capital (YTD, below NOI)</span><span class="pg-num text-lg font-bold">' + money(report.capitalTotal) + '</span></div>' +
      '</div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">' +
        '<div><h3 class="pg-h2 mb-2">Expenses by Category</h3><div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Category</th><th class="text-right">Amount</th><th class="text-right">Share</th></tr></thead><tbody>' + (expenseRows || '<tr><td colspan="3" class="pg-muted">No expenses.</td></tr>') + '</tbody></table></div></div>' +
        '<div><h3 class="pg-h2 mb-2">Capital by Category</h3><div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Category</th><th class="text-right">Amount</th><th class="text-right">Share</th></tr></thead><tbody>' + (capitalRows || '<tr><td colspan="3" class="pg-muted">No capital.</td></tr>') + '</tbody></table></div></div>' +
      '</div>' +
      '<div><h3 class="pg-h2 mb-2">Upcoming Filings</h3><div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Agency</th><th>Filing</th><th>Period</th><th>Due</th><th>Status</th></tr></thead><tbody>' + nextRows + '</tbody></table></div></div>' +
      '<p class="pg-muted text-xs">' + esc(cpa.RATES_NOTE) + '</p>';
  }

  function exportReportCsv() {
    var report = cpa.runReport();
    var rows = [
      ['PropertyGuard CPA Report'], ['Generated', new Date().toLocaleString()], [],
      ['P&L Summary'], ['Monthly income', report.income], ['Operating expenses', report.expenseTotal], ['Net operating income', report.noi], ['Capital YTD', report.capitalTotal], [],
      ['Expenses by category'], ['Category', 'Amount', 'Share %']
    ];
    report.expenses.forEach(function (c) { rows.push([c.category, c.amount, (report.expenseTotal > 0 ? c.amount / report.expenseTotal * 100 : 0).toFixed(2)]); });
    rows.push([], ['Capital by category'], ['Category', 'Amount', 'Share %']);
    report.capital.forEach(function (c) { rows.push([c.category, c.amount, (report.capitalTotal > 0 ? c.amount / report.capitalTotal * 100 : 0).toFixed(2)]); });
    rows.push([], ['Filing schedule'], ['Agency', 'Filing', 'Period', 'Due date', 'Status', 'Amount', 'Confirmation']);
    report.schedule.forEach(function (r) { rows.push([r.agency, r.name, r.period, r.dueDate, r.status, r.amount, r.confirmation]); });
    fin.downloadCsv('propertyguard-cpa-report.csv', rows);
  }

  function renderAll() {
    renderStats();
    renderTracker();
    renderExpenses();
    renderReport();
  }

  function init() {
    if (!$('cpa-tabs')) return;
    fillExpenseSelects();
    renderAll();
    renderPayrollResult();
    renderSalesResult();

    var tabs = $('cpa-tabs');
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.cpa-tab') : null;
      if (!btn) return;
      var name = btn.getAttribute('data-tab');
      tabs.querySelectorAll('.cpa-tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      document.querySelectorAll('.cpa-panel').forEach(function (p) { p.hidden = p.id !== 'cpa-panel-' + name; });
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-cpa-action]') : null;
      if (btn) { handleTrackerClick(btn); return; }
      var del = e.target.closest ? e.target.closest('[data-exp-delete]') : null;
      if (del) {
        fin.removeLedgerEntry('expenses', del.getAttribute('data-exp-delete'));
        renderAll();
      }
    });

    var payrollForm = $('cpa-payroll-form');
    if (payrollForm) {
      payrollForm.addEventListener('submit', function (e) { e.preventDefault(); renderPayrollResult(); });
    }
    var payrollInputs = payrollForm ? payrollForm.querySelectorAll('input') : [];
    Array.prototype.forEach.call(payrollInputs, function (inp) {
      inp.addEventListener('input', renderPayrollResult);
    });

    var expForm = $('cpa-expense-form');
    if (expForm) {
      expForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var result = fin.addExpense({
          date: ($('cpa-exp-date') || {}).value,
          property: ($('cpa-exp-property') || {}).value,
          category: ($('cpa-exp-category') || {}).value,
          description: ($('cpa-exp-description') || {}).value,
          vendor: ($('cpa-exp-vendor') || {}).value,
          amount: ($('cpa-exp-amount') || {}).value
        });
        var box = $('cpa-exp-result');
        if (result.ok) {
          if (box) box.innerHTML = '<div class="pg-result-ok">Expense added: ' + money(result.entry.amount) + ' — ' + esc(result.entry.category) + '.</div>';
          if ($('cpa-exp-description')) $('cpa-exp-description').value = '';
          if ($('cpa-exp-vendor')) $('cpa-exp-vendor').value = '';
          if ($('cpa-exp-amount')) $('cpa-exp-amount').value = '';
          renderAll();
        } else if (box) {
          box.innerHTML = '<div class="pg-result-blocked">' + esc((result.reasons || []).join(' ')) + '</div>';
        }
      });
    }

    var incomeBtn = $('cpa-income-save');
    if (incomeBtn) {
      incomeBtn.addEventListener('click', function () {
        fin.setSettings({ monthlyIncome: ($('cpa-income-input') || {}).value });
        renderAll();
        var box = $('cpa-exp-result');
        if (box) box.innerHTML = '<div class="pg-result-ok">Monthly income saved for P&amp;L reporting.</div>';
      });
    }

    ['cpa-sales-amount', 'cpa-sales-rate', 'cpa-lacity-gross', 'cpa-lacity-rate', 'cpa-lacity-exempt', 'cpa-wc-payroll', 'cpa-wc-rate'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('input', renderSalesResult);
    });
    ['cpa-sales-form', 'cpa-lacity-form', 'cpa-wc-form'].forEach(function (id) {
      var f = $(id);
      if (f) f.addEventListener('submit', function (e) { e.preventDefault(); renderSalesResult(); });
    });

    var exportBtn = $('cpa-export');
    if (exportBtn) exportBtn.addEventListener('click', exportReportCsv);
    var printBtn = $('cpa-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    var resetBtn = $('cpa-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Reset all finance data, including orders, capital, expenses and filing records?')) return;
        fin.reset();
        fillExpenseSelects();
        renderAll();
        renderPayrollResult();
        renderSalesResult();
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
