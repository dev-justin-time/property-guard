/* PropertyGuard Finance Core
   Shared local data for vendor orders, capital, expenses and filing records.
   Plain IIFE, no modules (file:// safe). Data persists in localStorage. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var STORE_KEY = 'pg_finance_v1';
  var SCHEMA_VERSION = 1;

  var CAPITAL_CATEGORIES = [
    'Roofing', 'Plumbing', 'Electrical', 'HVAC', 'Flooring', 'Windows & Doors',
    'Appliances', 'Painting', 'Landscaping', 'Structural & Foundation',
    'Security', 'Solar & Energy', 'Pool & Spa', 'Other'
  ];

  var EXPENSE_CATEGORIES = [
    'Maintenance & Repairs', 'Utilities', 'Insurance', 'Property Tax',
    'Payroll & Salaries', 'Payroll Taxes & Benefits', 'Management Fees',
    'Legal & Professional', 'Accounting & CPA Fees', 'Advertising & Leasing',
    'Supplies', 'Vendor Services', 'Licenses & Permits', 'Bank & Card Fees',
    'Software & Subscriptions', 'Travel & Mileage', 'Tenant Relocation', 'Other'
  ];

  var PROPERTIES = ['Marina Point Lofts', 'Harbor View Villas', 'Pacific Pier Residences', 'Sunset Apartments'];
  var FUNDING_SOURCES = ['Reserve', 'Operating Cash', 'Loan', 'Insurance'];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function currentMonthKey() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function monthKeyOf(value) {
    var d = value ? new Date(value) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,]/g, '')); return isNaN(n) ? 0 : n; }
  function fmtMoney(n) {
    return '$' + round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtMoney0(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  }
  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function seedDate(day) {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(Math.min(day, 28));
  }

  function defaultState() {
    return {
      version: SCHEMA_VERSION,
      settings: {
        ownerName: 'Alex Rivera',
        ownerMonthlyLimit: 15000,
        approvalThreshold: 1000,
        autopayEnabled: true,
        monthlyIncome: 98400
      },
      users: [
        { id: 'u-owner', name: 'Alex Rivera', role: 'Owner', preapproved: true, perOrderLimit: 5000, monthlyLimit: 15000 },
        { id: 'u-rose', name: 'Rose Robles', role: 'Property Manager', preapproved: true, perOrderLimit: 500, monthlyLimit: 1500 },
        { id: 'u-carlos', name: 'Carlos Mendez', role: 'Maintenance Lead', preapproved: true, perOrderLimit: 300, monthlyLimit: 800 },
        { id: 'u-elena', name: 'Elena Vance', role: 'Property Manager', preapproved: true, perOrderLimit: 400, monthlyLimit: 1000 },
        { id: 'u-jordan', name: 'Jordan Lee', role: 'Leasing Agent', preapproved: false, perOrderLimit: 0, monthlyLimit: 0 }
      ],
      vendors: [
        {
          id: 'v-homedepot', name: 'The Home Depot Pro', category: 'Building Supplies', url: 'https://www.homedepot.com',
          autopay: true, autopayLimit: 1200, monthlyLimit: 2500,
          preapprovedUsers: ['u-owner', 'u-rose', 'u-carlos'],
          orders: [
            { id: 'hd-wh50', name: '50-Gallon Electric Water Heater', sku: 'XE50T10HS', price: 749, kind: 'capital', category: 'Plumbing' },
            { id: 'hd-filters', name: 'HVAC Pleated Filters (12-pack)', sku: 'HDX-FLT-12', price: 96, kind: 'expense', category: 'Maintenance & Repairs' },
            { id: 'hd-faucet', name: 'Kitchen Faucet — Brushed Nickel', sku: 'FAU-200', price: 189, kind: 'capital', category: 'Plumbing' },
            { id: 'hd-smoke', name: 'Smoke / CO Detector Combo (6-pack)', sku: 'SCO-6PK', price: 148, kind: 'expense', category: 'Supplies' }
          ]
        },
        {
          id: 'v-lowes', name: "Lowe's Pro", category: 'Building Supplies', url: 'https://www.lowes.com',
          autopay: true, autopayLimit: 800, monthlyLimit: 1500,
          preapprovedUsers: ['u-owner', 'u-rose', 'u-carlos'],
          orders: [
            { id: 'lw-paint', name: 'Interior Paint & Primer Kit (5 gal)', sku: 'LWP-5G', price: 210, kind: 'capital', category: 'Painting' },
            { id: 'lw-microwave', name: 'Over-the-Range Microwave', sku: 'LWM-OTR', price: 329, kind: 'capital', category: 'Appliances' },
            { id: 'lw-locks', name: 'Smart Deadbolt Lock (2-pack)', sku: 'LWS-2PK', price: 260, kind: 'capital', category: 'Security' }
          ]
        },
        {
          id: 'v-amazon', name: 'Amazon Business', category: 'General Supplies', url: 'https://business.amazon.com',
          autopay: false, autopayLimit: 300, monthlyLimit: 600,
          preapprovedUsers: ['u-owner', 'u-elena'],
          orders: [
            { id: 'az-led', name: 'LED Bulb Case (24-pack)', sku: 'AZ-LED24', price: 64, kind: 'expense', category: 'Supplies' },
            { id: 'az-keypad', name: 'Keypad Entry Lock', sku: 'AZ-KP1', price: 145, kind: 'capital', category: 'Security' }
          ]
        },
        {
          id: 'v-ferguson', name: 'Ferguson Plumbing Supply', category: 'Plumbing Supply', url: 'https://www.ferguson.com',
          autopay: true, autopayLimit: 2000, monthlyLimit: 3000,
          preapprovedUsers: ['u-owner', 'u-carlos'],
          orders: [
            { id: 'fg-toilet', name: 'Comfort-Height Toilet', sku: 'FG-CT1', price: 420, kind: 'capital', category: 'Plumbing' },
            { id: 'fg-tankless', name: 'Tankless Water Heater', sku: 'FG-TK1', price: 1650, kind: 'capital', category: 'Plumbing' }
          ]
        },
        {
          id: 'v-grainger', name: 'Grainger Industrial', category: 'Electrical & Parts', url: 'https://www.grainger.com',
          autopay: false, autopayLimit: 750, monthlyLimit: 1200,
          preapprovedUsers: ['u-owner', 'u-carlos'],
          orders: [
            { id: 'gr-breaker', name: '30-Amp Breaker (10-pack)', sku: 'GR-BRK10', price: 175, kind: 'expense', category: 'Maintenance & Repairs' },
            { id: 'gr-panel', name: '200-Amp Electrical Panel', sku: 'GR-PNL200', price: 890, kind: 'capital', category: 'Electrical' }
          ]
        },
        {
          id: 'v-sherwin', name: 'Sherwin-Williams Pro', category: 'Paint', url: 'https://www.sherwin-williams.com',
          autopay: false, autopayLimit: 500, monthlyLimit: 900,
          preapprovedUsers: ['u-owner', 'u-rose'],
          orders: [
            { id: 'sw-paint', name: 'Exterior Paint 5-Gallon Pail', sku: 'SW-EXT5', price: 245, kind: 'capital', category: 'Painting' }
          ]
        }
      ],
      orders: [],
      capital: [
        { id: 'cap-roof', date: seedDate(4), property: 'Marina Point Lofts', category: 'Roofing', description: 'Flat roof membrane replacement', vendor: 'Summit Roofing Co.', funding: 'Reserve', amount: 18500, source: 'seed' },
        { id: 'cap-hvac', date: seedDate(8), property: 'Harbor View Villas', category: 'HVAC', description: 'Two rooftop HVAC units', vendor: 'Pacific HVAC Services', funding: 'Reserve', amount: 6850, source: 'seed' },
        { id: 'cap-elec', date: seedDate(11), property: 'Sunset Apartments', category: 'Electrical', description: 'Main panel upgrade', vendor: 'Volt Electric', funding: 'Loan', amount: 4100, source: 'seed' },
        { id: 'cap-plumb', date: seedDate(14), property: 'Pacific Pier Residences', category: 'Plumbing', description: 'Repipe two risers', vendor: "Mike's Plumbing LLC", funding: 'Reserve', amount: 3200, source: 'seed' },
        { id: 'cap-floor', date: seedDate(17), property: 'Sunset Apartments', category: 'Flooring', description: 'LVP flooring for 2 units', vendor: 'Coastal Flooring', funding: 'Operating Cash', amount: 2400, source: 'seed' },
        { id: 'cap-appl', date: seedDate(19), property: 'Harbor View Villas', category: 'Appliances', description: 'Refrigerators for 2 units', vendor: 'The Home Depot Pro', funding: 'Operating Cash', amount: 2100, source: 'seed' },
        { id: 'cap-land', date: seedDate(21), property: 'Marina Point Lofts', category: 'Landscaping', description: 'Drought-tolerant landscape refresh', vendor: 'Coastal Landscaping', funding: 'Operating Cash', amount: 1800, source: 'seed' },
        { id: 'cap-paint', date: seedDate(23), property: 'Pacific Pier Residences', category: 'Painting', description: 'Exterior stairwell paint', vendor: 'Sherwin-Williams Pro', funding: 'Operating Cash', amount: 1500, source: 'seed' }
      ],
      expenses: [
        { id: 'exp-maint', date: seedDate(2), property: 'Marina Point Lofts', category: 'Maintenance & Repairs', description: 'Monthly plumbing and HVAC repairs', vendor: 'Multiple vendors', amount: 8400, source: 'seed' },
        { id: 'exp-util', date: seedDate(3), property: 'Harbor View Villas', category: 'Utilities', description: 'Common area utilities', vendor: 'LADWP / SoCalGas', amount: 3200, source: 'seed' },
        { id: 'exp-ins', date: seedDate(5), property: 'Portfolio', category: 'Insurance', description: 'Property and liability insurance', vendor: 'Pacific Coast Insurance', amount: 2100, source: 'seed' },
        { id: 'exp-tax', date: seedDate(6), property: 'Portfolio', category: 'Property Tax', description: 'Monthly property tax accrual', vendor: 'LA County Treasurer', amount: 6800, source: 'seed' },
        { id: 'exp-payroll', date: seedDate(7), property: 'Portfolio', category: 'Payroll & Salaries', description: 'On-site manager and maintenance payroll', vendor: 'Payroll', amount: 12400, source: 'seed' },
        { id: 'exp-paytax', date: seedDate(7), property: 'Portfolio', category: 'Payroll Taxes & Benefits', description: 'Employer payroll taxes and benefits', vendor: 'Payroll', amount: 2150, source: 'seed' },
        { id: 'exp-vend', date: seedDate(9), property: 'Pacific Pier Residences', category: 'Vendor Services', description: 'Landscaping and pest control services', vendor: 'Coastal Landscaping', amount: 3200, source: 'seed' },
        { id: 'exp-supp', date: seedDate(10), property: 'Sunset Apartments', category: 'Supplies', description: 'Cleaning and maintenance supplies', vendor: 'Various', amount: 450, source: 'seed' },
        { id: 'exp-legal', date: seedDate(12), property: 'Portfolio', category: 'Legal & Professional', description: 'Eviction consultation', vendor: 'Law Offices', amount: 500, source: 'seed' },
        { id: 'exp-other', date: seedDate(13), property: 'Portfolio', category: 'Other', description: 'Miscellaneous operating expenses', vendor: 'Various', amount: 1600, source: 'seed' },
        { id: 'exp-soft', date: seedDate(15), property: 'Portfolio', category: 'Software & Subscriptions', description: 'Property management software', vendor: 'PropertyGuard', amount: 240, source: 'seed' },
        { id: 'exp-bank', date: seedDate(16), property: 'Portfolio', category: 'Bank & Card Fees', description: 'ACH and card processing fees', vendor: 'Bank', amount: 95, source: 'seed' }
      ],
      filings: {}
    };
  }

  function load() {
    try {
      var raw = null;
      try { raw = window.localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
      if (!raw) {
        var fresh = defaultState();
        try { window.localStorage.setItem(STORE_KEY, JSON.stringify(fresh)); } catch (e2) {}
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SCHEMA_VERSION || !parsed.settings || !parsed.vendors) {
        var fresh2 = defaultState();
        try { window.localStorage.setItem(STORE_KEY, JSON.stringify(fresh2)); } catch (e3) {}
        return fresh2;
      }
      parsed.orders = parsed.orders || [];
      parsed.capital = parsed.capital || [];
      parsed.expenses = parsed.expenses || [];
      parsed.filings = parsed.filings || {};
      parsed.users = parsed.users || [];
      parsed.vendors = parsed.vendors || [];
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  var cache = null;

  function getState() {
    if (!cache) cache = load();
    return cache;
  }

  function save(state) {
    cache = state;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    return state;
  }

  function reset() {
    cache = defaultState();
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(cache)); } catch (e) {}
    return cache;
  }

  function userById(state, id) {
    return (state.users || []).filter(function (u) { return u.id === id; })[0] || null;
  }
  function vendorById(state, id) {
    return (state.vendors || []).filter(function (v) { return v.id === id; })[0] || null;
  }
  function orderDef(vendor, orderId) {
    if (!vendor) return null;
    return (vendor.orders || []).filter(function (o) { return o.id === orderId; })[0] || null;
  }

  function committedSpend(state, filter, month) {
    var m = month || currentMonthKey();
    return round2((state.orders || []).filter(function (o) {
      if (o.month !== m) return false;
      if (o.status !== 'placed' && o.status !== 'approved' && o.status !== 'pending') return false;
      return filter ? filter(o) : true;
    }).reduce(function (sum, o) { return sum + (Number(o.total) || 0); }, 0));
  }

  function vendorSpend(state, vendorId, month) {
    return committedSpend(state, function (o) { return o.vendorId === vendorId; }, month);
  }
  function userSpend(state, userId, month) {
    return committedSpend(state, function (o) { return o.userId === userId; }, month);
  }
  function ownerSpend(state, month) {
    return committedSpend(state, null, month);
  }

  // Evaluate one order request against owner, user and vendor limits.
  function validateOrder(state, input) {
    input = input || {};
    var reasons = [];
    var user = userById(state, input.userId);
    var vendor = vendorById(state, input.vendorId);
    var def = vendor ? orderDef(vendor, input.orderId) : null;

    if (!user) reasons.push('Select a user.');
    if (!vendor) reasons.push('Select an online vendor.');
    if (vendor && !def) reasons.push('Select a defined order for this vendor.');
    if (!user || !vendor || !def) {
      return { ok: false, status: 'blocked', total: 0, reasons: reasons };
    }

    var qty = parseInt(input.qty, 10);
    if (!(qty >= 1)) reasons.push('Quantity must be 1 or more.');
    qty = Math.max(1, qty || 1);

    if (!user.preapproved) reasons.push(user.name + ' is not a preapproved user.');
    if ((vendor.preapprovedUsers || []).indexOf(user.id) === -1) {
      reasons.push(user.name + ' is not preapproved for ' + vendor.name + '.');
    }

    var total = round2(def.price * qty);
    var month = currentMonthKey();
    var userMonth = userSpend(state, user.id, month);
    var vendorMonth = vendorSpend(state, vendor.id, month);
    var ownerMonth = ownerSpend(state, month);

    if (total > Number(user.perOrderLimit || 0)) {
      reasons.push('Order total ' + fmtMoney(total) + ' is over ' + user.name + "'s per-order limit of " + fmtMoney(user.perOrderLimit || 0) + '.');
    }
    if (userMonth + total > Number(user.monthlyLimit || 0)) {
      reasons.push(user.name + " would exceed the monthly limit (" + fmtMoney(userMonth) + ' used of ' + fmtMoney(user.monthlyLimit || 0) + ').');
    }
    if (vendorMonth + total > Number(vendor.monthlyLimit || 0)) {
      reasons.push(vendor.name + ' monthly limit would be exceeded (' + fmtMoney(vendorMonth) + ' used of ' + fmtMoney(vendor.monthlyLimit || 0) + ').');
    }
    if (ownerMonth + total > Number(state.settings.ownerMonthlyLimit || 0)) {
      reasons.push('Owner monthly order limit would be exceeded (' + fmtMoney(ownerMonth) + ' used of ' + fmtMoney(state.settings.ownerMonthlyLimit || 0) + ').');
    }

    if (reasons.length) {
      return { ok: false, status: 'blocked', total: total, reasons: reasons };
    }

    var isOwner = user.role === 'Owner';
    var autoApproved = isOwner || (
      state.settings.autopayEnabled === true &&
      vendor.autopay === true &&
      total <= Number(vendor.autopayLimit || 0) &&
      total <= Number(state.settings.approvalThreshold || 0)
    );

    return {
      ok: true,
      status: autoApproved ? 'placed' : 'pending',
      total: total,
      reasons: []
    };
  }

  function materializeOrder(state, order) {
    if (order.posted) return;
    var vendor = vendorById(state, order.vendorId);
    var vendorName = vendor ? vendor.name : 'Online vendor';
    if (order.kind === 'capital') {
      state.capital.push({
        id: uid('CAP'),
        date: todayISO(),
        property: order.property || PROPERTIES[0],
        category: order.category || 'Other',
        description: order.name + ' × ' + order.qty + ' (' + vendorName + ', ' + order.id + ')',
        vendor: vendorName,
        funding: 'Operating Cash',
        amount: order.total,
        source: 'order',
        orderId: order.id
      });
    } else {
      state.expenses.push({
        id: uid('EXP'),
        date: todayISO(),
        property: order.property || PROPERTIES[0],
        category: order.category || 'Supplies',
        description: order.name + ' × ' + order.qty + ' (' + vendorName + ', ' + order.id + ')',
        vendor: vendorName,
        amount: order.total,
        source: 'order',
        orderId: order.id
      });
    }
    order.posted = true;
  }

  function placeOrder(input) {
    var state = getState();
    var check = validateOrder(state, input);
    if (!check.ok) {
      return { ok: false, status: 'blocked', total: check.total, reasons: check.reasons };
    }
    var user = userById(state, input.userId);
    var vendor = vendorById(state, input.vendorId);
    var def = orderDef(vendor, input.orderId);
    var order = {
      id: uid('ORD'),
      userId: user.id,
      userName: user.name,
      vendorId: vendor.id,
      vendorName: vendor.name,
      orderId: def.id,
      name: def.name,
      sku: def.sku,
      qty: Math.max(1, parseInt(input.qty, 10) || 1),
      unitPrice: def.price,
      total: check.total,
      kind: def.kind,
      category: def.category,
      property: input.property || PROPERTIES[0],
      note: String(input.note || '').trim(),
      status: check.status,
      month: currentMonthKey(),
      placedAt: new Date().toISOString(),
      approvedAt: null,
      posted: false
    };
    if (order.status === 'placed') {
      order.approvedAt = order.placedAt;
      materializeOrder(state, order);
    }
    state.orders.unshift(order);
    save(state);
    return { ok: true, status: order.status, order: order, total: order.total, reasons: [] };
  }

  function approveOrder(orderId) {
    var state = getState();
    var order = (state.orders || []).filter(function (o) { return o.id === orderId; })[0];
    if (!order) return { ok: false, reasons: ['Order not found.'] };
    if (order.status !== 'pending') return { ok: false, reasons: ['Order is not pending approval.'] };

    var user = userById(state, order.userId);
    var vendor = vendorById(state, order.vendorId);
    var reasons = [];
    var month = order.month;
    function spentExcluding(filter) {
      return round2(committedSpend(state, function (o) {
        return o.id !== order.id && filter(o);
      }, month));
    }
    if (spentExcluding(function () { return true; }) + order.total > Number(state.settings.ownerMonthlyLimit || 0)) {
      reasons.push('Owner monthly limit would be exceeded.');
    }
    if (vendor && spentExcluding(function (o) { return o.vendorId === vendor.id; }) + order.total > Number(vendor.monthlyLimit || 0)) {
      reasons.push(vendor.name + ' monthly limit would be exceeded.');
    }
    if (user && spentExcluding(function (o) { return o.userId === user.id; }) + order.total > Number(user.monthlyLimit || 0)) {
      reasons.push(user.name + "'s monthly limit would be exceeded.");
    }
    if (reasons.length) return { ok: false, reasons: reasons };

    order.status = 'approved';
    order.approvedAt = new Date().toISOString();
    materializeOrder(state, order);
    save(state);
    return { ok: true, order: order };
  }

  function rejectOrder(orderId) {
    var state = getState();
    var order = (state.orders || []).filter(function (o) { return o.id === orderId; })[0];
    if (!order || order.status !== 'pending') return { ok: false, reasons: ['Order is not pending approval.'] };
    order.status = 'rejected';
    order.rejectedAt = new Date().toISOString();
    save(state);
    return { ok: true, order: order };
  }

  function setSettings(patch) {
    var state = getState();
    patch = patch || {};
    ['ownerMonthlyLimit', 'approvalThreshold'].forEach(function (k) {
      if (patch[k] !== undefined) state.settings[k] = Math.max(0, round2(num(patch[k])));
    });
    if (patch.autopayEnabled !== undefined) state.settings.autopayEnabled = !!patch.autopayEnabled;
    if (patch.monthlyIncome !== undefined) state.settings.monthlyIncome = Math.max(0, round2(num(patch.monthlyIncome)));
    save(state);
    return state.settings;
  }

  function setVendorLimit(vendorId, field, value) {
    var state = getState();
    var vendor = vendorById(state, vendorId);
    if (!vendor) return null;
    if (field === 'autopay') vendor.autopay = !!value;
    else if (field === 'autopayLimit' || field === 'monthlyLimit') vendor[field] = Math.max(0, round2(num(value)));
    save(state);
    return vendor;
  }

  function setUserLimit(userId, field, value) {
    var state = getState();
    var user = userById(state, userId);
    if (!user) return null;
    if (field === 'preapproved') user.preapproved = !!value;
    else if (field === 'perOrderLimit' || field === 'monthlyLimit') user[field] = Math.max(0, round2(num(value)));
    save(state);
    return user;
  }

  function setUserVendorAccess(userId, vendorId, allowed) {
    var state = getState();
    var vendor = vendorById(state, vendorId);
    var user = userById(state, userId);
    if (!vendor || !user) return null;
    vendor.preapprovedUsers = vendor.preapprovedUsers || [];
    var idx = vendor.preapprovedUsers.indexOf(userId);
    if (allowed && idx === -1) vendor.preapprovedUsers.push(userId);
    if (!allowed && idx !== -1) vendor.preapprovedUsers.splice(idx, 1);
    save(state);
    return vendor;
  }

  function addCapital(entry) {
    entry = entry || {};
    var amount = round2(num(entry.amount));
    if (!(amount > 0)) return { ok: false, reasons: ['Enter a capital amount greater than $0.'] };
    if (CAPITAL_CATEGORIES.indexOf(entry.category) === -1) return { ok: false, reasons: ['Select a capital category.'] };
    var state = getState();
    var rec = {
      id: uid('CAP'),
      date: entry.date || todayISO(),
      property: entry.property || PROPERTIES[0],
      category: entry.category,
      description: String(entry.description || '').trim() || 'Capital item',
      vendor: String(entry.vendor || '').trim(),
      funding: FUNDING_SOURCES.indexOf(entry.funding) !== -1 ? entry.funding : 'Reserve',
      amount: amount,
      ref: String(entry.ref || '').trim(),
      source: 'manual'
    };
    state.capital.push(rec);
    save(state);
    return { ok: true, entry: rec };
  }

  function addExpense(entry) {
    entry = entry || {};
    var amount = round2(num(entry.amount));
    if (!(amount > 0)) return { ok: false, reasons: ['Enter an expense amount greater than $0.'] };
    if (EXPENSE_CATEGORIES.indexOf(entry.category) === -1) return { ok: false, reasons: ['Select an expense category.'] };
    var state = getState();
    var rec = {
      id: uid('EXP'),
      date: entry.date || todayISO(),
      property: entry.property || PROPERTIES[0],
      category: entry.category,
      description: String(entry.description || '').trim() || 'Expense',
      vendor: String(entry.vendor || '').trim(),
      amount: amount,
      source: 'manual'
    };
    state.expenses.push(rec);
    save(state);
    return { ok: true, entry: rec };
  }

  function removeLedgerEntry(kind, id) {
    var state = getState();
    var list = kind === 'capital' ? state.capital : state.expenses;
    var idx = (list || []).map(function (r) { return r.id; }).indexOf(id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    save(state);
    return true;
  }

  function groupByCategory(records) {
    var map = {};
    (records || []).forEach(function (r) {
      var key = r.category || 'Other';
      map[key] = (map[key] || 0) + (Number(r.amount) || 0);
    });
    var total = 0;
    Object.keys(map).forEach(function (k) { total += map[k]; });
    return Object.keys(map).map(function (k) {
      return { category: k, amount: round2(map[k]), count: (records || []).filter(function (r) { return (r.category || 'Other') === k; }).length, share: total > 0 ? map[k] / total : 0 };
    }).sort(function (a, b) { return b.amount - a.amount; });
  }

  function capitalByCategory(state) { return groupByCategory((state || getState()).capital); }
  function expensesByCategory(state) { return groupByCategory((state || getState()).expenses); }

  function totals(state) {
    state = state || getState();
    var capital = round2(state.capital.reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0));
    var expenses = round2(state.expenses.reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0));
    var pendingOrders = (state.orders || []).filter(function (o) { return o.status === 'pending'; });
    return {
      capital: capital,
      expenses: expenses,
      capitalCount: state.capital.length,
      expenseCount: state.expenses.length,
      pendingOrders: pendingOrders.length,
      pendingAmount: round2(pendingOrders.reduce(function (s, o) { return s + o.total; }, 0)),
      ownerSpend: ownerSpend(state),
      ownerRemaining: round2(Math.max(0, Number(state.settings.ownerMonthlyLimit || 0) - ownerSpend(state)))
    };
  }

  function toCsv(rows) {
    return (rows || []).map(function (row) {
      return row.map(function (cell) {
        var s = String(cell == null ? '' : cell);
        if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
        return s;
      }).join(',');
    }).join('\r\n');
  }

  function downloadCsv(filename, rows) {
    if (typeof document === 'undefined') return;
    var csv = toCsv(rows);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  PG.finance = {
    STORE_KEY: STORE_KEY,
    CAPITAL_CATEGORIES: CAPITAL_CATEGORIES,
    EXPENSE_CATEGORIES: EXPENSE_CATEGORIES,
    PROPERTIES: PROPERTIES,
    FUNDING_SOURCES: FUNDING_SOURCES,
    getState: getState,
    save: save,
    reset: reset,
    defaultState: defaultState,
    userById: userById,
    vendorById: vendorById,
    orderDef: orderDef,
    vendorSpend: vendorSpend,
    userSpend: userSpend,
    ownerSpend: ownerSpend,
    validateOrder: validateOrder,
    placeOrder: placeOrder,
    approveOrder: approveOrder,
    rejectOrder: rejectOrder,
    setSettings: setSettings,
    setVendorLimit: setVendorLimit,
    setUserLimit: setUserLimit,
    setUserVendorAccess: setUserVendorAccess,
    addCapital: addCapital,
    addExpense: addExpense,
    removeLedgerEntry: removeLedgerEntry,
    capitalByCategory: capitalByCategory,
    expensesByCategory: expensesByCategory,
    totals: totals,
    currentMonthKey: currentMonthKey,
    monthKeyOf: monthKeyOf,
    todayISO: todayISO,
    round2: round2,
    num: num,
    fmtMoney: fmtMoney,
    fmtMoney0: fmtMoney0,
    escapeHtml: escapeHtml,
    toCsv: toCsv,
    downloadCsv: downloadCsv
  };
})();
