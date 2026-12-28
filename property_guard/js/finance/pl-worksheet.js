/* PropertyGuard Real-Time P&L Worksheet
   Live income / expense worksheet, gross-to-net calculators, living trust
   funding checklist, death tax estimator and a 25-item savings checklist. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  if (!fin) return;

  var WS_KEY = 'pg_pl_worksheet_v1';

  function $(id) { return document.getElementById(id); }
  function num(v) { return fin.num(v); }
  function money(n) { return fin.fmtMoney(n); }
  function esc(s) { return fin.escapeHtml(s); }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

  var TRUST_STEPS = [
    { id: 'ts-draft', title: 'Draft the revocable living trust with an attorney', detail: 'Name the grantor, successor trustee and beneficiaries. Add a pour-over will and incapacity documents.', cost: 2500, gov: 'CA Probate Code; attorney drafted' },
    { id: 'ts-sign', title: 'Sign and notarize the trust and pour-over will', detail: 'Sign in front of a notary. Store originals in a safe place and give copies to the successor trustee.', cost: 150, gov: 'CA Probate Code §15400 et seq.' },
    { id: 'ts-ein', title: 'Get a trust tax ID number (EIN)', detail: 'Apply with the IRS. A funded trust may need its own EIN for bank accounts and reporting.', cost: 0, gov: 'IRS (free online)' },
    { id: 'ts-deeds', title: 'Record a deed for each property into the trust', detail: 'Use a grant deed and file with the LA County Registrar-Recorder. Check transfer tax and reassessment rules first.', cost: 300, gov: 'CA Revenue & Taxation Code; LA County Recorder' },
    { id: 'ts-pcort', title: 'File the Preliminary Change of Ownership Report', detail: 'Ask the assessor whether the trust transfer is exempt. Keep the exemption claim with the deed.', cost: 0, gov: 'CA RTC §480 et seq.' },
    { id: 'ts-bank', title: 'Retitle bank, brokerage and business accounts', detail: 'Banks usually ask for the trust certification. Keep personal accounts separate unless intended.', cost: 0, gov: 'Trust certification — CA Probate Code §13100' },
    { id: 'ts-llc', title: 'Assign LLC, partnership or corporation interests', detail: 'Sign an assignment of membership interest to the trust. Update the operating agreement if needed.', cost: 750, gov: 'Corp. Code / LLC operating agreement' },
    { id: 'ts-ins', title: 'Update insurance and notify the carrier', detail: 'Name the trust or add the trustee as an insured. Keep the same coverage limits during the transfer.', cost: 0, gov: 'Carrier policy terms' },
    { id: 'ts-benef', title: 'Update beneficiary designations', detail: 'Life insurance, IRAs and 401(k)s pass by beneficiary form, not by the trust. Review them every 3 years.', cost: 0, gov: 'Plan documents; IRC §1014 step-up' },
    { id: 'ts-personal', title: 'Fund personal property with an assignment schedule', detail: 'List vehicles, equipment, furniture and digital assets. Assign them to the trust in writing.', cost: 0, gov: 'CA Probate Code §18100' },
    { id: 'ts-incap', title: 'Prepare advance health care directive and durable power of attorney', detail: 'These cover decisions if the owner cannot act. A living trust alone does not cover every decision.', cost: 500, gov: 'CA Probate Code §4000 et seq.; §4401' },
    { id: 'ts-review', title: 'Review and re-certify the trust every 3–5 years', detail: 'Update after a purchase, sale, marriage, death or new law. Re-certify to banks when asked.', cost: 400, gov: 'Ongoing maintenance' }
  ];

  var TIPS = [
    { n: 1, cat: 'Tax', title: 'Split repairs from improvements', detail: 'Repairs are deductible now. Improvements must be capitalized and depreciated. Keep invoices, photos and notes.', saving: 'Keep every deduction you are owed', legal: 'Legal', rules: 'IRC §162, §263A; Tangible Property Regs.' },
    { n: 2, cat: 'Tax', title: 'Use a cost segregation study on large projects', detail: 'A qualified study can speed up depreciation on components such as lighting, paving, landscaping and appliances.', saving: 'Faster deductions (timing benefit)', legal: 'Legal with CPA / engineer support', rules: 'IRC §168; Tangible Property Regs.' },
    { n: 3, cat: 'Tax', title: 'Claim the QBI deduction', detail: 'Eligible rental activity may qualify for up to a 20% qualified business income deduction. Ask your CPA if your rentals qualify.', saving: 'Lower income tax rate', legal: 'Legal when activity qualifies', rules: 'IRC §199A' },
    { n: 4, cat: 'Tax', title: 'Use a 1031 exchange on sale', detail: 'Defer capital gain by reinvesting in like-kind property. Use a qualified intermediary and meet the 45-day and 180-day deadlines.', saving: 'Defer capital gains tax', legal: 'Legal; strict deadlines', rules: 'IRC §1031' },
    { n: 5, cat: 'Estate', title: 'Plan for a step-up in basis', detail: 'Assets held at death get a new basis for heirs. Coordinate this with your estate attorney and CPA.', saving: 'Less income tax on appreciation', legal: 'Legal', rules: 'IRC §1014' },
    { n: 6, cat: 'Estate', title: 'Fund a revocable living trust', detail: 'A funded trust avoids California probate and keeps assets managed if you are incapacitated.', saving: 'Avoid statutory probate fees and delay', legal: 'Legal; use an attorney', rules: 'CA Probate Code; trust funding steps' },
    { n: 7, cat: 'Estate', title: 'Review federal estate tax exposure', detail: 'The 2026 federal exclusion is $15 million per person with a 40% top rate. Spouses can elect portability.', saving: 'Use both spouses\' exemptions', legal: 'Legal planning', rules: 'IRC §§2001, 2010(c), 2056' },
    { n: 8, cat: 'Estate', title: 'Make annual exclusion gifts', detail: 'Gifts up to the annual exclusion per recipient do not use lifetime exemption. Use Form 709 when required.', saving: 'Move value out of the estate', legal: 'Legal with attorney review', rules: 'IRC §2503(b)' },
    { n: 9, cat: 'Tax', title: 'Check the CA pass-through entity tax (PTE)', detail: 'Certain partnerships and S-corps can elect to pay a 9.3% entity-level tax and owners get a credit. Verify current law and the credit limits.', saving: 'Federal SALT cap relief', legal: 'Legal election; confirm current year', rules: 'CA RTC §17052.10 (AB 150)' },
    { n: 10, cat: 'Tax', title: 'Consider an S-corp for the management company', detail: 'Reasonable salary plus distributions may reduce self-employment tax. You must run payroll and document reasonable compensation.', saving: 'Lower payroll tax on distributions', legal: 'Legal if salary is reasonable', rules: 'IRC §§1361–1379; IRS reasonable compensation' },
    { n: 11, cat: 'Tax', title: 'Maximize retirement contributions', detail: 'A SEP-IRA or Solo 401(k) for a self-employed owner can cut current taxable income.', saving: 'Current-year deduction', legal: 'Legal', rules: 'IRC §§401, 404, 408' },
    { n: 12, cat: 'Tax', title: 'Hire family members for real work', detail: 'Pay reasonable wages for actual duties. Do not create a job only to shift income.', saving: 'Income splitting at lower rates', legal: 'Legal if bona fide; special rules for minors', rules: 'IRC §162; family employment rules' },
    { n: 13, cat: 'Tax', title: 'Track mileage or actual vehicle cost', detail: 'Log landlord-business trips. Use the method that gives the larger deduction and keep a mileage log.', saving: 'Vehicle deduction', legal: 'Legal; personal use must be excluded', rules: 'IRC §162; standard mileage rules' },
    { n: 14, cat: 'Tax', title: 'Deduct all ordinary business expenses', detail: 'Software, bank fees, insurance, professional fees, advertising, supplies, licensing and dues are common deductions.', saving: 'Lower taxable income', legal: 'Legal; keep receipts', rules: 'IRC §162' },
    { n: 15, cat: 'Cost', title: 'Appeal an inflated property tax assessment', detail: 'Check for Prop 8 decline-in-value review or factual errors. File with the Assessment Appeals Board by the deadline.', saving: 'Lower property tax bill', legal: 'Legal', rules: 'CA RTC §1603; LA County AAB' },
    { n: 16, cat: 'Cost', title: 'Claim property tax exemptions you qualify for', detail: 'Homeowners\' exemption if you live on site, disabled veterans, and other exemptions can reduce the bill.', saving: 'Lower assessed tax', legal: 'Legal', rules: 'CA RTC §218; LA County Assessor' },
    { n: 17, cat: 'Estate', title: 'Use the Prop 19 parent-child exclusion carefully', detail: 'A principal residence may avoid reassessment if the child moves in within one year and files the homeowners\' exemption. Other property has a value cap.', saving: 'Avoid reassessment', legal: 'Conditional; confirm with assessor', rules: 'CA Const. art. XIII A §2.1 (Prop 19)' },
    { n: 18, cat: 'Cost', title: 'Shop insurance every year', detail: 'Compare carriers and raise deductibles only when you can absorb the risk. Never drop liability or workers\' comp.', saving: 'Lower premium', legal: 'Legal; keep required coverage', rules: 'CA Insurance Code; lender and contract requirements' },
    { n: 19, cat: 'Cost', title: 'Run preventive maintenance', detail: 'Service HVAC, plumbing and roofs on a calendar. Catch small leaks before they become emergencies.', saving: 'Avoid emergency premiums and damage', legal: 'Legal; supports habitability duty', rules: 'Civ. Code §1941.1' },
    { n: 20, cat: 'Cost', title: 'Bid recurring vendor contracts', detail: 'Get three quotes, check CSLB license and collect a COI naming the owner as additional insured.', saving: 'Negotiate lower service cost', legal: 'Legal', rules: 'Bus. & Prof. Code §7031; contract terms' },
    { n: 21, cat: 'Cost', title: 'Use preapproved online orders with limits', detail: 'Define allowed items, set per-order and monthly limits, and turn autopay on only up to the vendor limit.', saving: 'Stop rogue spend and retail markups', legal: 'Internal control', rules: 'Company payment policy; cardholder terms' },
    { n: 22, cat: 'Cost', title: 'Cut water and utility cost', detail: 'Fix leaks, install low-flow fixtures and smart irrigation, and check utility rebates before buying.', saving: 'Lower monthly utility bills', legal: 'Legal', rules: 'Utility tariff; local rebate rules' },
    { n: 23, cat: 'Cost', title: 'Reduce vacancy and turnover', detail: 'Renew good tenants, turn units faster and use clear photos and accurate pricing.', saving: 'Preserve rent and cut turn cost', legal: 'Legal; follow fair housing law', rules: 'FEHA / Fair Housing Act' },
    { n: 24, cat: 'Cost', title: 'Bill back utilities where the law allows', detail: 'Submetering or a ratio utility billing system must fit the lease and local law. Do not bill what the lease does not allow.', saving: 'Shift usage cost fairly', legal: 'Conditional; review lease and local rules', rules: 'Civ. Code; local ordinances; lease terms' },
    { n: 25, cat: 'Cost', title: 'Reconcile the books every month', detail: 'Update the P&L worksheet monthly, keep receipts and file tax returns on time to avoid penalties and missed deductions.', saving: 'Avoid penalties and missed deductions', legal: 'Required good practice', rules: 'IRC §6656; EDD; CDTFA' }
  ];

  function loadWs() {
    try {
      var raw = window.localStorage.getItem(WS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.income && parsed.expenses) return parsed;
      }
    } catch (e) {}
    return defaultWs();
  }

  function defaultWs() {
    var state = fin.getState();
    var byCat = fin.expensesByCategory(state);
    var ws = {
      income: [
        { id: 'inc-gpr', label: 'Gross Potential Rent', amount: num(state.settings.monthlyIncome) },
        { id: 'inc-late', label: 'Late Fees', amount: 0 },
        { id: 'inc-other', label: 'Other Income', amount: 0 }
      ],
      vacancy: 0,
      expenses: byCat.map(function (c) { return { id: uid('line'), label: c.category, amount: c.amount }; }),
      gtn: { debtService: 0, capexReserve: 0, taxRate: 0 },
      estate: { gross: 4500000, debts: 150000, admin: 35000, charity: 0, marital: 0, exemption: 15000000, rate: 40 },
      trust: {},
      tips: {}
    };
    return ws;
  }

  function saveWs() {
    try { window.localStorage.setItem(WS_KEY, JSON.stringify(ws)); } catch (e) {}
  }

  var ws = null;

  function rowsHtml(list, kind) {
    return list.map(function (row) {
      return '<tr data-row-id="' + esc(row.id) + '">' +
        '<td><input class="pg-input pl-line-label" type="text" value="' + esc(row.label) + '" aria-label="Line label"></td>' +
        '<td><input class="pg-input pl-line-amount w-32 text-right pg-num" type="number" step="0.01" value="' + esc(row.amount) + '" aria-label="Amount"></td>' +
        '<td class="w-20"><button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-pl-del="' + kind + ':' + esc(row.id) + '">Remove</button></td>' +
      '</tr>';
    }).join('');
  }

  function renderRows() {
    if ($('pl-income-rows')) $('pl-income-rows').innerHTML = rowsHtml(ws.income, 'income');
    if ($('pl-expense-rows')) $('pl-expense-rows').innerHTML = rowsHtml(ws.expenses, 'expense');
  }

  function compute() {
    var gpr = ws.income.reduce(function (s, r) { return s + num(r.amount); }, 0);
    var vacancy = num(ws.vacancy);
    var egi = gpr - vacancy;
    var expenses = ws.expenses.reduce(function (s, r) { return s + num(r.amount); }, 0);
    var noi = egi - expenses;

    if ($('pl-total-income')) $('pl-total-income').textContent = money(gpr);
    if ($('pl-vacancy-out')) $('pl-vacancy-out').textContent = money(vacancy);
    if ($('pl-egi-out')) $('pl-egi-out').textContent = money(egi);
    if ($('pl-total-expenses')) $('pl-total-expenses').textContent = money(expenses);
    if ($('pl-noi')) $('pl-noi').textContent = money(noi);
    if ($('pl-margin')) $('pl-margin').textContent = egi > 0 ? (noi / egi * 100).toFixed(1) + '% NOI margin' : '—';
    if ($('pl-ratio')) $('pl-ratio').textContent = egi > 0 ? (expenses / egi * 100).toFixed(1) + '% expense ratio' : '—';
    if ($('pl-annual-noi')) $('pl-annual-noi').textContent = money(noi * 12);

    // Gross to net (property cash flow)
    var g = ws.gtn || {};
    var debt = num(g.debtService), capex = num(g.capexReserve), taxRate = num(g.taxRate);
    var beforeDebt = noi;
    var afterDebt = noi - debt;
    var afterReserve = afterDebt - capex;
    var taxEst = Math.max(0, noi) * taxRate / 100;
    var afterTax = afterReserve - taxEst;
    if ($('gtn-out')) {
      var rows = [
        ['Effective gross income', egi, 'Gross income less vacancy and credit loss'],
        ['Operating expenses', -expenses, 'All expense lines in the worksheet'],
        ['Net operating income (NOI)', noi, 'Before debt service, capital and income tax'],
        ['Debt service', -debt, 'Mortgage principal and interest'],
        ['Capital reserve', -capex, 'Set-aside for future capital work'],
        ['Estimated income tax', -taxEst, 'NOI × effective tax rate (planning estimate)'],
        ['Net after-tax cash flow', afterTax, 'Cash left after debt, reserve and tax']
      ];
      $('gtn-out').innerHTML = rows.map(function (r, i) {
        var strong = (i === 2 || i === 6);
        return '<tr><td class="' + (strong ? 'font-bold text-[#F4E4C1]' : '') + '">' + esc(r[0]) + '<br><span class="pg-muted text-[11px]">' + esc(r[2]) + '</span></td><td class="pg-num text-right ' + (strong ? 'font-bold text-[#F4E4C1]' : (r[1] < 0 ? 'text-[#FFDAD6]' : '')) + '">' + money(r[1]) + '</td></tr>';
      }).join('');
    }

    // Estate gross to net / death tax
    var e = ws.estate || {};
    var gross = Math.max(0, num(e.gross)), debts = Math.max(0, num(e.debts)), admin = Math.max(0, num(e.admin));
    var charity = Math.max(0, num(e.charity)), marital = Math.max(0, num(e.marital));
    var exemption = Math.max(0, num(e.exemption)), rate = Math.max(0, num(e.rate));
    var taxable = Math.max(0, gross - debts - admin - charity - marital);
    var taxableAfterExempt = Math.max(0, taxable - exemption);
    var tax = taxableAfterExempt * rate / 100;
    var netHeirs = Math.max(0, gross - debts - admin - tax - charity - marital);
    if ($('est-out')) {
      $('est-out').innerHTML = [
        ['Gross estate', gross, 'Total fair market value of assets'],
        ['Debts, final expenses and administration', -(debts + admin), 'Mortgage, final bills, trust and legal fees'],
        ['Charitable and marital deductions', -(charity + marital), 'Amounts that pass tax-free'],
        ['Taxable estate', taxable, 'Gross estate less allowed deductions'],
        ['Lifetime exemption used', Math.min(taxable, exemption), '2026 federal default: $15,000,000 per person'],
        ['Federal estate tax (' + rate + '%)', tax, 'Applies only above the available exemption'],
        ['California estate tax', 0, 'California has no state estate or inheritance tax'],
        ['Estimated net to heirs', netHeirs, 'Before probate cost; a funded trust reduces probate']
      ].map(function (r, i) {
        var strong = (i === 3 || i === 5 || i === 7);
        return '<tr><td class="' + (strong ? 'font-bold text-[#F4E4C1]' : '') + '"><span>' + esc(r[0]) + '</span><br><span class="pg-muted text-[11px]">' + esc(r[2]) + '</span></td><td class="pg-num text-right ' + (strong ? 'font-bold text-[#F4E4C1]' : (r[1] < 0 ? 'text-[#FFDAD6]' : '')) + '">' + money(r[1]) + '</td></tr>';
      }).join('');
    }
  }

  // ---------- Living trust checklist ----------
  function trustState(step) {
    ws.trust = ws.trust || {};
    if (!ws.trust[step.id]) ws.trust[step.id] = { cost: step.cost, status: 'Not started', notes: '' };
    return ws.trust[step.id];
  }

  function renderTrust() {
    var el = $('trust-rows');
    if (!el) return;
    el.innerHTML = TRUST_STEPS.map(function (step) {
      var st = trustState(step);
      return '<tr data-trust-id="' + esc(step.id) + '">' +
        '<td><span class="font-semibold text-sm">' + esc(step.title) + '</span><br><span class="pg-muted text-xs">' + esc(step.detail) + '</span><br><span class="pg-muted text-[11px]">Rule: ' + esc(step.gov) + '</span></td>' +
        '<td><input class="pg-input trust-cost w-28" type="number" min="0" step="50" value="' + esc(st.cost) + '" aria-label="Estimated cost"></td>' +
        '<td><select class="pg-select trust-status w-36" aria-label="Status">' + ['Not started', 'In progress', 'Done'].map(function (o) {
          return '<option' + (st.status === o ? ' selected' : '') + '>' + o + '</option>';
        }).join('') + '</select></td>' +
        '<td><input class="pg-input trust-notes" type="text" placeholder="Notes, attorney, filing date" value="' + esc(st.notes) + '"></td>' +
      '</tr>';
    }).join('');
    renderTrustTotals();
  }

  function renderTrustTotals() {
    if (!$('trust-total')) return;
    var total = 0, done = 0;
    TRUST_STEPS.forEach(function (step) {
      var st = trustState(step);
      total += num(st.cost);
      if (st.status === 'Done') done += 1;
    });
    $('trust-total').textContent = money(total);
    if ($('trust-done')) $('trust-done').textContent = done + ' of ' + TRUST_STEPS.length + ' funded (' + Math.round(done / TRUST_STEPS.length * 100) + '%)';
  }

  // ---------- Top 25 tips ----------
  function renderTips() {
    var el = $('tips-list');
    if (!el) return;
    ws.tips = ws.tips || {};
    el.innerHTML = TIPS.map(function (t) {
      var applied = !!ws.tips[t.n];
      return '<div class="pg-subcard flex gap-3 items-start" data-tip="' + t.n + '">' +
        '<input type="checkbox" class="tips-check accent-[#D4AF37] mt-1 w-4 h-4 shrink-0"' + (applied ? ' checked' : '') + ' aria-label="Mark tip ' + t.n + ' as applied">' +
        '<div class="flex-1 min-w-0">' +
          '<div class="flex flex-wrap items-center gap-2 mb-1"><span class="pg-badge pg-badge-gold">#' + t.n + '</span><span class="font-semibold text-sm">' + esc(t.title) + '</span><span class="pg-badge ' + (t.legal === 'Legal' ? 'pg-badge-success' : 'pg-badge-warning') + '">' + esc(t.legal) + '</span><span class="pg-badge pg-badge-muted">' + esc(t.cat) + '</span></div>' +
          '<p class="pg-muted text-xs">' + esc(t.detail) + '</p>' +
          '<p class="text-xs mt-1"><span class="text-[#D4AF37]">Saving:</span> ' + esc(t.saving) + ' · <span class="text-[#D4AF37]">Rule:</span> ' + esc(t.rules) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
    renderTipsCount();
  }

  function renderTipsCount() {
    var applied = Object.keys(ws.tips || {}).filter(function (k) { return ws.tips[k]; }).length;
    if ($('tips-count')) $('tips-count').textContent = applied + ' of ' + TIPS.length + ' tips marked as applied';
  }

  function renderAllInputs() {
    if ($('pl-vacancy')) $('pl-vacancy').value = ws.vacancy;
    if ($('gtn-debt')) $('gtn-debt').value = (ws.gtn || {}).debtService || 0;
    if ($('gtn-capex')) $('gtn-capex').value = (ws.gtn || {}).capexReserve || 0;
    if ($('gtn-tax-rate')) $('gtn-tax-rate').value = (ws.gtn || {}).taxRate || 0;
    var e = ws.estate || {};
    [['est-gross', 'gross'], ['est-debts', 'debts'], ['est-admin', 'admin'], ['est-charity', 'charity'], ['est-marital', 'marital'], ['est-exemption', 'exemption'], ['est-rate', 'rate']].forEach(function (pair) {
      if ($(pair[0])) $(pair[0]).value = e[pair[1]] !== undefined ? e[pair[1]] : '';
    });
  }

  function syncLineInputs(kind, rowEl) {
    var list = kind === 'income' ? ws.income : ws.expenses;
    var id = rowEl.getAttribute('data-row-id');
    var rec = list.filter(function (r) { return r.id === id; })[0];
    if (!rec) return;
    rec.label = rowEl.querySelector('.pl-line-label').value;
    rec.amount = num(rowEl.querySelector('.pl-line-amount').value);
  }

  function init() {
    if (!$('pl-worksheet')) return;
    ws = loadWs();
    ws.gtn = ws.gtn || { debtService: 0, capexReserve: 0, taxRate: 0 };
    ws.estate = ws.estate || { gross: 0, debts: 0, admin: 0, charity: 0, marital: 0, exemption: 15000000, rate: 40 };
    ws.trust = ws.trust || {};
    ws.tips = ws.tips || {};
    renderRows();
    renderAllInputs();
    renderTrust();
    renderTips();
    compute();

    var wrap = $('pl-worksheet');
    wrap.addEventListener('input', function (e) {
      var t = e.target;
      if (t.classList.contains('pl-line-label') || t.classList.contains('pl-line-amount')) {
        var row = t.closest('[data-row-id]');
        var table = t.closest('#pl-income-rows') ? 'income' : 'expense';
        if (row) syncLineInputs(table, row);
      } else if (t.id === 'pl-vacancy') {
        ws.vacancy = num(t.value);
      } else if (t.id === 'gtn-debt' || t.id === 'gtn-capex' || t.id === 'gtn-tax-rate') {
        ws.gtn[t.id === 'gtn-debt' ? 'debtService' : t.id === 'gtn-capex' ? 'capexReserve' : 'taxRate'] = num(t.value);
      } else if (/^est-/.test(t.id)) {
        var map = { 'est-gross': 'gross', 'est-debts': 'debts', 'est-admin': 'admin', 'est-charity': 'charity', 'est-marital': 'marital', 'est-exemption': 'exemption', 'est-rate': 'rate' };
        if (map[t.id]) ws.estate[map[t.id]] = num(t.value);
      } else if (t.classList.contains('trust-cost') || t.classList.contains('trust-notes')) {
        var tr = t.closest('[data-trust-id]');
        if (tr) {
          var st = trustState({ id: tr.getAttribute('data-trust-id'), cost: 0 });
          if (t.classList.contains('trust-cost')) st.cost = num(t.value);
          else st.notes = t.value;
          renderTrustTotals();
        }
      }
      saveWs();
      compute();
    });

    wrap.addEventListener('change', function (e) {
      var t = e.target;
      if (t.classList.contains('trust-status')) {
        var tr = t.closest('[data-trust-id]');
        if (tr) {
          var st = trustState({ id: tr.getAttribute('data-trust-id'), cost: 0 });
          st.status = t.value;
          saveWs();
          renderTrustTotals();
        }
      }
      if (t.classList.contains('tips-check')) {
        var card = t.closest('[data-tip]');
        if (card) {
          ws.tips[card.getAttribute('data-tip')] = t.checked;
          if (!t.checked) delete ws.tips[card.getAttribute('data-tip')];
          saveWs();
          renderTipsCount();
        }
      }
    });

    wrap.addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('[data-pl-del]') : null;
      if (del) {
        var parts = del.getAttribute('data-pl-del').split(':');
        var kind = parts[0], id = parts[1];
        var list = kind === 'income' ? ws.income : ws.expenses;
        var idx = list.map(function (r) { return r.id; }).indexOf(id);
        if (idx !== -1) list.splice(idx, 1);
        saveWs();
        renderRows();
        compute();
      }
    });

    var addIncome = $('pl-add-income');
    if (addIncome) addIncome.addEventListener('click', function () {
      ws.income.push({ id: uid('inc'), label: 'New income line', amount: 0 });
      saveWs(); renderRows(); compute();
    });
    var addExpense = $('pl-add-expense');
    if (addExpense) addExpense.addEventListener('click', function () {
      ws.expenses.push({ id: uid('exp'), label: 'New expense line', amount: 0 });
      saveWs(); renderRows(); compute();
    });
    var loadLedger = $('pl-load-ledger');
    if (loadLedger) loadLedger.addEventListener('click', function () {
      if (!window.confirm('Replace worksheet lines with the current finance ledger expenses and income?')) return;
      var state = fin.getState();
      ws.income = [
        { id: 'inc-gpr', label: 'Gross Potential Rent', amount: num(state.settings.monthlyIncome) },
        { id: 'inc-late', label: 'Late Fees', amount: 0 },
        { id: 'inc-other', label: 'Other Income', amount: 0 }
      ];
      ws.expenses = fin.expensesByCategory(state).map(function (c) { return { id: uid('line'), label: c.category, amount: c.amount }; });
      ws.vacancy = 0;
      saveWs(); renderRows(); renderAllInputs(); compute();
      if ($('pl-msg')) $('pl-msg').innerHTML = '<div class="pg-result-ok">Loaded income and ' + ws.expenses.length + ' expense categories from the finance ledger.</div>';
    });
    var resetBtn = $('pl-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm('Reset the P&L worksheet, gross-to-net inputs, trust checklist and tip checkboxes?')) return;
      ws = defaultWs();
      saveWs(); renderRows(); renderAllInputs(); renderTrust(); renderTips(); compute();
      if ($('pl-msg')) $('pl-msg').innerHTML = '<div class="pg-result-ok">Worksheet reset.</div>';
    });
    var exportBtn = $('pl-export');
    if (exportBtn) exportBtn.addEventListener('click', function () {
      var gpr = ws.income.reduce(function (s, r) { return s + num(r.amount); }, 0);
      var egi = gpr - num(ws.vacancy);
      var exp = ws.expenses.reduce(function (s, r) { return s + num(r.amount); }, 0);
      var rows = [['PropertyGuard P&L Worksheet'], ['Generated', new Date().toLocaleString()], [], ['Income line', 'Amount']];
      ws.income.forEach(function (r) { rows.push([r.label, r.amount]); });
      rows.push(['Vacancy & credit loss', -num(ws.vacancy)], ['Effective gross income', egi], [], ['Expense line', 'Amount']);
      ws.expenses.forEach(function (r) { rows.push([r.label, r.amount]); });
      rows.push(['Total operating expenses', exp], ['Net operating income', egi - exp], ['Annualized NOI', (egi - exp) * 12]);
      fin.downloadCsv('propertyguard-pl-worksheet.csv', rows);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
