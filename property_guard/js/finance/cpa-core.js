/* PropertyGuard CPA Core
   Basic CPA logic: tax rules, filing schedule, filing tracking, payroll tax
   estimates and expense / capital reports. Plain IIFE, no modules. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;

  // Default planning rates. All are editable in the UI and must be confirmed
  // with the current-year agency guidance before filing.
  var RATES = {
    salesTaxRate: 0.095,
    laCityRate: 0.00118,
    laCityExemption: 100000,
    workersCompRatePer100: 1.50,
    fica: { ssRate: 0.062, ssWageBase: 184500, medicareRate: 0.0145, addlMedicareRate: 0.009, addlMedicareThreshold: 200000 },
    futa: { rate: 0.006, wageBase: 7000 },
    edd: { uiRate: 0.034, ettRate: 0.001, sdiRate: 0.012, uiWageLimit: 153164 }
  };

  var RATES_NOTE = 'Default rates are for planning only. Confirm current-year rates, wage limits and due dates with EDD, IRS, CDTFA, LA City Finance, LA County and your workers\' comp carrier.';

  var OBLIGATIONS = [
    {
      id: 'edd-de9', agency: 'EDD', agencyFull: 'California Employment Development Department',
      name: 'Payroll Return — DE 9 & DE 9C', covers: 'UI, ETT, SDI and CA income tax withholding (PIT)',
      frequency: 'quarterly', form: 'DE 9 / DE 9C', portal: 'https://edd.ca.gov',
      note: 'Quarterly. Due the last day of the month after the quarter ends. File DE 9C with DE 9.'
    },
    {
      id: 'fica-941', agency: 'FICA', agencyFull: 'IRS — Federal Insurance Contributions Act',
      name: 'Federal Payroll Tax — Form 941', covers: 'Social Security 6.2% (up to wage base), Medicare 1.45%, federal income tax withholding',
      frequency: 'quarterly', form: 'Form 941', portal: 'https://www.irs.gov',
      note: 'Quarterly return. Employer and employee FICA shares are both reported. Deposits follow the IRS deposit schedule.'
    },
    {
      id: 'ca-sales', agency: 'State Sales Tax', agencyFull: 'California Department of Tax and Fee Administration (CDTFA)',
      name: 'Sales & Use Tax Return', covers: 'State, county and district sales tax on taxable sales',
      frequency: 'quarterly', form: 'CDTFA-401', portal: 'https://www.cdtfa.ca.gov',
      note: 'Quarterly. Due the last day of the month after the quarter ends. Rate depends on the point of sale.'
    },
    {
      id: 'county-prop', agency: 'LA County', agencyFull: 'Los Angeles County Treasurer and Tax Collector',
      name: 'Secured Property Tax Installments', covers: '1st installment (Nov) and 2nd installment (Feb); late after Dec 10 and Apr 10',
      frequency: 'semiannual', form: 'LA County property tax bill', portal: 'https://assessor.lacounty.gov',
      note: 'Two installments each fiscal year. Due dates shown are the last day to pay without a late penalty.'
    },
    {
      id: 'la-city', agency: 'LA City', agencyFull: 'Los Angeles City Office of Finance',
      name: 'Business Tax Renewal', covers: 'LA City business tax on gross receipts',
      frequency: 'annual', dueMonth: 2, dueDay: 28, form: 'LA City Business Tax Return', portal: 'https://finance.lacity.gov',
      note: 'Annual renewal, due the last day of February. Small-business exemption may apply.'
    },
    {
      id: 'workers-comp', agency: 'Workers\' Comp', agencyFull: 'Workers\' compensation carrier / payroll audit',
      name: 'Workers\' Comp Premium Audit', covers: 'Annual payroll audit and policy renewal',
      frequency: 'annual', dueMonth: 1, dueDay: 31, form: 'Carrier payroll report', portal: '',
      note: 'Annual. Premium is based on payroll by employee class. Confirm the policy renewal date.'
    },
    {
      id: 'futa-940', agency: 'FUTA', agencyFull: 'IRS — Federal Unemployment Tax Act',
      name: 'Federal Unemployment — Form 940', covers: '6.0% on the first $7,000 of wages, less up to 5.4% state credit',
      frequency: 'annual', dueMonth: 1, dueDay: 31, form: 'Form 940', portal: 'https://www.irs.gov',
      note: 'Annual return, due January 31.'
    }
  ];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,%]/g, '')); return isNaN(n) ? 0 : n; }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function lastDay(y, m) { return new Date(y, m, 0).getDate(); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function parseISO(s) { var p = String(s || '').split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function quarterOf(d) { return Math.floor(d.getMonth() / 3) + 1; }

  function quarterlyPeriods(refDate, count) {
    var list = [];
    var startY = refDate.getFullYear();
    var startQ = quarterOf(refDate);
    for (var i = 0; i < count; i++) {
      var q = startQ + i;
      var y = startY;
      while (q > 4) { q -= 4; y += 1; }
      var dueY = y;
      var dueM = q * 3 + 1;
      if (dueM > 12) { dueM = 1; dueY = y + 1; }
      list.push({ period: 'Q' + q + ' ' + y, dueDate: iso(dueY, dueM, lastDay(dueY, dueM)) });
    }
    return list;
  }

  function annualPeriods(refDate, dueMonth, dueDay, count) {
    var today = startOfDay(refDate);
    var y = refDate.getFullYear();
    var thisYearDue = iso(y, dueMonth, Math.min(dueDay, lastDay(y, dueMonth)));
    if (parseISO(thisYearDue) < today) y += 1;
    var list = [];
    for (var i = 0; i < count; i++) {
      var yy = y + i;
      list.push({ period: 'Year ' + yy, dueDate: iso(yy, dueMonth, Math.min(dueDay, lastDay(yy, dueMonth))) });
    }
    return list;
  }

  function propertyTaxPeriods(refDate, count) {
    var today = startOfDay(refDate);
    var y = refDate.getFullYear();
    var candidates = [];
    for (var i = -1; i <= 2; i++) {
      var fy = y + i;
      var fyLabel = 'FY ' + fy + '-' + String((fy + 1) % 100).padStart(2, '0');
      candidates.push({ period: fyLabel + ' — 1st installment', dueDate: iso(fy, 12, 10) });
      candidates.push({ period: fyLabel + ' — 2nd installment', dueDate: iso(fy + 1, 4, 10) });
    }
    candidates.sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; });
    return candidates.filter(function (c) { return parseISO(c.dueDate) >= today; }).slice(0, count);
  }

  function computedStatus(record, dueDate, refDate) {
    if (record && record.status === 'paid') return 'paid';
    if (record && record.status === 'filed') return 'filed';
    var days = Math.ceil((parseISO(dueDate) - startOfDay(refDate)) / 86400000);
    if (days < 0) return 'overdue';
    if (days <= 14) return 'due-soon';
    return 'upcoming';
  }

  function daysUntil(dueDate, refDate) {
    refDate = refDate || new Date();
    return Math.ceil((parseISO(dueDate) - startOfDay(refDate)) / 86400000);
  }

  function periodsFor(ob, refDate, count) {
    count = count || 2;
    if (ob.frequency === 'quarterly') return quarterlyPeriods(refDate, count);
    if (ob.frequency === 'annual') return annualPeriods(refDate, ob.dueMonth, ob.dueDay, count);
    return propertyTaxPeriods(refDate, count);
  }

  // Most recent period that is already past due, so an open filing can show as overdue.
  function previousPeriods(ob, refDate) {
    var today = startOfDay(refDate);
    var out = [];
    if (ob.frequency === 'quarterly') {
      var y = refDate.getFullYear();
      var q = quarterOf(refDate) - 1;
      if (q < 1) { q = 4; y -= 1; }
      var dueY = y;
      var dueM = q * 3 + 1;
      if (dueM > 12) { dueM = 1; dueY = y + 1; }
      var p = { period: 'Q' + q + ' ' + y, dueDate: iso(dueY, dueM, lastDay(dueY, dueM)) };
      if (parseISO(p.dueDate) < today) out.push(p);
    } else if (ob.frequency === 'annual') {
      var cy = refDate.getFullYear();
      var due = iso(cy, ob.dueMonth, Math.min(ob.dueDay, lastDay(cy, ob.dueMonth)));
      if (parseISO(due) < today) out.push({ period: 'Year ' + cy, dueDate: due });
    } else {
      var yy = refDate.getFullYear();
      var candidates = [];
      for (var i = -1; i <= 1; i++) {
        var fy = yy + i;
        var fyLabel = 'FY ' + fy + '-' + String((fy + 1) % 100).padStart(2, '0');
        candidates.push({ period: fyLabel + ' — 1st installment', dueDate: iso(fy, 12, 10) });
        candidates.push({ period: fyLabel + ' — 2nd installment', dueDate: iso(fy + 1, 4, 10) });
      }
      candidates = candidates.filter(function (c) { return parseISO(c.dueDate) < today; })
        .sort(function (a, b) { return a.dueDate < b.dueDate ? 1 : -1; });
      if (candidates.length) out.push(candidates[0]);
    }
    return out;
  }

  function getSchedule(refDate, perCount) {
    refDate = refDate || new Date();
    perCount = perCount || 2;
    var state = fin.getState();
    var filings = state.filings || {};
    var rows = [];
    OBLIGATIONS.forEach(function (ob) {
      periodsFor(ob, refDate, perCount).concat(previousPeriods(ob, refDate)).forEach(function (p) {
        var key = ob.id + '|' + p.period;
        var rec = filings[key] || {};
        rows.push({
          key: key,
          obligationId: ob.id,
          agency: ob.agency,
          name: ob.name,
          covers: ob.covers,
          form: ob.form,
          portal: ob.portal,
          note: ob.note,
          period: p.period,
          dueDate: p.dueDate,
          days: daysUntil(p.dueDate, refDate),
          status: computedStatus(rec, p.dueDate, refDate),
          amount: rec.amount !== undefined ? rec.amount : '',
          confirmation: rec.confirmation || '',
          notes: rec.notes || '',
          filedAt: rec.filedAt || '',
          paidAt: rec.paidAt || '',
          savedStatus: rec.status || ''
        });
      });
    });
    rows.sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0; });
    return rows;
  }

  function saveFiling(key, patch) {
    var state = fin.getState();
    state.filings = state.filings || {};
    var rec = state.filings[key] || {};
    patch = patch || {};
    Object.keys(patch).forEach(function (k) { rec[k] = patch[k]; });
    if (patch.status === 'filed' && !rec.filedAt) rec.filedAt = new Date().toISOString();
    if (patch.status === 'paid' && !rec.paidAt) rec.paidAt = new Date().toISOString();
    rec.updatedAt = new Date().toISOString();
    state.filings[key] = rec;
    fin.save(state);
    return rec;
  }

  // ---------- Payroll and tax calculators ----------
  function computePayrollTaxes(input) {
    input = input || {};
    var r = input.rates || {};
    var f = {
      ssRate: r.ssRate !== undefined ? num(r.ssRate) / 100 : RATES.fica.ssRate,
      ssWageBase: r.ssWageBase !== undefined ? num(r.ssWageBase) : RATES.fica.ssWageBase,
      medicareRate: r.medicareRate !== undefined ? num(r.medicareRate) / 100 : RATES.fica.medicareRate,
      addlMedicareRate: RATES.fica.addlMedicareRate,
      addlMedicareThreshold: RATES.fica.addlMedicareThreshold
    };
    var fu = {
      rate: r.futaRate !== undefined ? num(r.futaRate) / 100 : RATES.futa.rate,
      wageBase: r.futaWageBase !== undefined ? num(r.futaWageBase) : RATES.futa.wageBase
    };
    var e = {
      uiRate: r.uiRate !== undefined ? num(r.uiRate) / 100 : RATES.edd.uiRate,
      ettRate: r.ettRate !== undefined ? num(r.ettRate) / 100 : RATES.edd.ettRate,
      sdiRate: r.sdiRate !== undefined ? num(r.sdiRate) / 100 : RATES.edd.sdiRate,
      uiWageLimit: r.uiWageLimit !== undefined ? num(r.uiWageLimit) : RATES.edd.uiWageLimit
    };
    var wcRate = r.wcPer100 !== undefined ? num(r.wcPer100) : RATES.workersCompRatePer100;

    var wages = Math.max(0, num(input.grossWages));
    var ytd = Math.max(0, num(input.ytdWagesBefore));

    var ss = Math.min(wages, Math.max(0, f.ssWageBase - ytd)) * f.ssRate;
    var medicare = wages * f.medicareRate;
    var addlBase = Math.max(0, ytd + wages - f.addlMedicareThreshold) - Math.max(0, ytd - f.addlMedicareThreshold);
    var addlMedicare = Math.max(0, addlBase) * f.addlMedicareRate;
    var ficaEmployer = ss + medicare;
    var ficaEmployee = ss + medicare + addlMedicare;
    var futa = Math.min(wages, Math.max(0, fu.wageBase - ytd)) * fu.rate;
    var uiBase = Math.min(wages, Math.max(0, e.uiWageLimit - ytd));
    var ui = uiBase * e.uiRate;
    var ett = uiBase * e.ettRate;
    var sdi = wages * e.sdiRate;
    var wc = wages * wcRate / 100;

    return {
      grossWages: round2(wages),
      socialSecurity: round2(ss),
      medicare: round2(medicare),
      addlMedicare: round2(addlMedicare),
      ficaEmployer: round2(ficaEmployer),
      ficaEmployee: round2(ficaEmployee),
      futa: round2(futa),
      ui: round2(ui),
      ett: round2(ett),
      sdi: round2(sdi),
      workersComp: round2(wc),
      employerTotal: round2(ficaEmployer + futa + ui + ett + wc),
      employeeTotal: round2(ficaEmployee + sdi)
    };
  }

  function computeSalesTax(taxableSales, ratePercent) {
    var rate = ratePercent !== undefined && ratePercent !== '' ? num(ratePercent) / 100 : RATES.salesTaxRate;
    var sales = Math.max(0, num(taxableSales));
    return { sales: round2(sales), rate: rate, tax: round2(sales * rate), total: round2(sales * (1 + rate)) };
  }

  function computeLaCityTax(grossReceipts, ratePercent, exemption) {
    var rate = ratePercent !== undefined && ratePercent !== '' ? num(ratePercent) / 100 : RATES.laCityRate;
    var exempt = exemption !== undefined && exemption !== '' ? num(exemption) : RATES.laCityExemption;
    var gross = Math.max(0, num(grossReceipts));
    var taxable = Math.max(0, gross - exempt);
    return { gross: round2(gross), exemption: round2(exempt), taxable: round2(taxable), rate: rate, tax: round2(taxable * rate) };
  }

  function computeWorkersComp(payroll, ratePer100) {
    var rate = ratePer100 !== undefined && ratePer100 !== '' ? num(ratePer100) : RATES.workersCompRatePer100;
    var base = Math.max(0, num(payroll));
    return { payroll: round2(base), ratePer100: rate, premium: round2(base * rate / 100) };
  }

  // ---------- Reporting ----------
  function runReport(refDate) {
    refDate = refDate || new Date();
    var state = fin.getState();
    var expenses = fin.expensesByCategory(state);
    var capital = fin.capitalByCategory(state);
    var expenseTotal = round2(expenses.reduce(function (s, r) { return s + r.amount; }, 0));
    var capitalTotal = round2(capital.reduce(function (s, r) { return s + r.amount; }, 0));
    var income = round2(num(state.settings.monthlyIncome));
    var schedule = getSchedule(refDate, 2);
    var open = schedule.filter(function (r) { return r.status !== 'paid' && r.status !== 'filed'; });
    var upcoming = open.filter(function (r) { return r.days >= 0; });
    var next = upcoming.slice().sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; })[0] || open[0] || null;
    return {
      generatedAt: new Date().toISOString(),
      income: income,
      expenses: expenses,
      capital: capital,
      expenseTotal: expenseTotal,
      capitalTotal: capitalTotal,
      noi: round2(income - expenseTotal),
      expenseRatio: income > 0 ? expenseTotal / income : 0,
      openFilings: open.length,
      overdueFilings: schedule.filter(function (r) { return r.status === 'overdue'; }).length,
      nextFiling: next,
      schedule: schedule
    };
  }

  PG.cpa = {
    RATES: RATES,
    RATES_NOTE: RATES_NOTE,
    OBLIGATIONS: OBLIGATIONS,
    computePayrollTaxes: computePayrollTaxes,
    computeSalesTax: computeSalesTax,
    computeLaCityTax: computeLaCityTax,
    computeWorkersComp: computeWorkersComp,
    getSchedule: getSchedule,
    saveFiling: saveFiling,
    runReport: runReport,
    daysUntil: daysUntil
  };
})();
