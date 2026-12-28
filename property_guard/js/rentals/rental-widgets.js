/* PropertyGuard Short-Term Rental Dashboard Widgets
   Renders role widgets into [data-rental-widget] containers on dashboards.
   Uses Tailwind utility classes so it works on every dashboard theme. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  if (!R) return;

  var esc = R.esc;
  var money = R.money;

  function header(title, href, label) {
    return '<div class="flex items-center justify-between gap-2 mb-3">' +
      '<h2 class="font-headline font-bold text-[15px]">' + esc(title) + '</h2>' +
      '<a href="' + href + '" class="text-[#D4AF37] text-xs font-semibold hover:underline whitespace-nowrap">' + esc(label) + ' →</a>' +
      '</div>';
  }
  function stat(label, value, sub) {
    return '<div class="rounded-lg bg-[#111111] border border-[#2A2A2A] p-2.5">' +
      '<span class="block text-[10px] uppercase tracking-wide text-gray-400">' + esc(label) + '</span>' +
      '<span class="block text-sm font-bold tabular-nums mt-0.5">' + esc(value) + '</span>' +
      (sub ? '<span class="block text-[10px] text-gray-400 mt-0.5">' + esc(sub) + '</span>' : '') +
      '</div>';
  }
  function empty(text) {
    return '<p class="text-xs text-gray-400 py-2">' + esc(text) + '</p>';
  }

  // ---------- Owner ----------
  function renderOwner(el) {
    var s = R.stats();
    var upcoming = R.upcomingStays(2);
    var href = el.getAttribute('data-link') || '../short-term-rentals/OwnerListingPortal.html';
    var rows = upcoming.map(function (b) {
      return '<div class="flex items-center justify-between gap-2 py-2 border-b border-[#2A2A2A] last:border-b-0 text-xs">' +
        '<span class="min-w-0"><span class="block font-semibold truncate">' + esc(b.listingTitle) + '</span>' +
        '<span class="block text-gray-400">' + R.fmtDateShort(b.checkIn) + ' → ' + R.fmtDateShort(b.checkOut) + ' • ' + esc(b.channel) + ' • ' + b.guests + ' guest' + (b.guests === 1 ? '' : 's') + '</span></span>' +
        '<span class="shrink-0 text-right"><span class="block font-semibold tabular-nums">' + money(b.hostPayout) + '</span>' +
        '<span class="block text-gray-400 text-[10px]">host payout</span></span></div>';
    }).join('');
    el.innerHTML = header('Short-Term Rentals', href, 'Owner listing portal') +
      '<p class="text-2xl font-bold tabular-nums mb-1">' + money(s.monthRevenue) + '</p>' +
      '<p class="text-xs text-gray-400 mb-3">Stay revenue this month • ' + s.upcomingStays + ' upcoming stay' + (s.upcomingStays === 1 ? '' : 's') + '</p>' +
      '<div class="grid grid-cols-3 gap-2 mb-3">' +
        stat('Live listings', s.publishedListings + ' / ' + s.totalListings, 'published') +
        stat('Occupancy 30d', s.occupancy + '%', 'booked nights') +
        stat('Pending', String(s.pendingRequests), 'requests') +
      '</div>' +
      (rows ? '<div>' + rows + '</div>' : empty('No upcoming stays yet. Publish a listing to start taking bookings.')) +
      '<p class="text-[10px] text-gray-500 mt-3">Cleaning vendors: ' + s.activeVendors + ' active' + (s.pendingVendors ? ' • ' + s.pendingVendors + ' pending setup' : '') + '. Cleaning pay posts to the finance expense ledger when a turnover job is marked done.</p>';
  }

  // ---------- Manager ----------
  function renderManager(el) {
    var s = R.stats();
    var jobs = R.upcomingTurnovers(3);
    var href = el.getAttribute('data-link') || '../short-term-rentals/ListingManager.html';
    var today = R.todayISO();
    var soon = R.addDays(today, 3);
    var checkouts = R.upcomingStays(20).filter(function (b) { return b.checkOut >= today && b.checkOut <= soon; }).length;
    var rows = jobs.map(function (j) {
      var listing = R.listingById(j.listingId);
      var vendor = j.vendorId ? R.vendorById(j.vendorId) : null;
      var badge = j.status === 'in_progress'
        ? '<span class="px-2 py-0.5 rounded-full bg-[#2A2412] text-[#F4E4C1] text-[10px]">In progress</span>'
        : '<span class="px-2 py-0.5 rounded-full bg-[#452800] text-[#FDE68A] text-[10px]">Scheduled</span>';
      return '<div class="flex items-center justify-between gap-2 py-2 border-b border-[#2A2A2A] last:border-b-0 text-xs">' +
        '<span class="min-w-0"><span class="block font-semibold truncate">' + esc(listing ? listing.title : j.listingId) + '</span>' +
        '<span class="block text-gray-400">' + R.fmtDate(j.date) + ' • ' + esc(j.window || '') + ' • ' + (vendor ? esc(vendor.name) : 'Unassigned vendor') + '</span></span>' +
        '<span class="shrink-0 flex flex-col items-end gap-1">' + badge + '<span class="text-gray-400 tabular-nums">' + money(j.pay) + '</span></span></div>';
    }).join('');
    el.innerHTML = header('Short-Term Rental Turnovers', href, 'Listing manager') +
      '<div class="grid grid-cols-3 gap-2 mb-3">' +
        stat('Pending requests', String(s.pendingRequests), 'need approval') +
        stat('Open turnovers', String(s.openJobs), 'cleaning jobs') +
        stat('Checkouts 3d', String(checkouts), 'next cleanings') +
      '</div>' +
      (rows ? '<div>' + rows + '</div>' : empty('No upcoming turnovers. Confirmed stays create a checkout-day cleaning job.')) +
      '<p class="text-[10px] text-gray-500 mt-3">Published listings: ' + s.publishedListings + ' • Active cleaning vendors: ' + s.activeVendors + '. Open the listing manager to approve requests and assign vendors.</p>';
  }

  // ---------- Tenant ----------
  function renderTenant(el) {
    var unit = el.getAttribute('data-unit') || 'A-301';
    var href = el.getAttribute('data-link') || '../short-term-rentals/TenantListingAccess.html?unit=' + encodeURIComponent(unit);
    var listing = R.listingForUnit(unit);
    var body = '';
    if (listing) {
      var today = R.todayISO();
      var stay = R.getState().bookings.filter(function (b) {
        return b.listingId === listing.id && b.status === 'confirmed' && b.checkOut >= today;
      }).sort(function (a, b) { return a.checkIn < b.checkIn ? -1 : 1; })[0] || null;
      body = '<p class="text-sm font-bold mb-1">' + esc(listing.title) + '</p>' +
        '<p class="text-xs text-gray-400 mb-3">' + esc(listing.property) + ' • Unit ' + esc(listing.unitId) + ' • Listing is ' + esc(listing.status) + '</p>' +
        '<div class="grid grid-cols-2 gap-2 mb-3">' +
          stat('Next reserved stay', stay ? R.fmtDateShort(stay.checkIn) + ' – ' + R.fmtDateShort(stay.checkOut) : 'None booked', stay ? 'guest details stay private' : 'dates will show here') +
          stat('Holds', String((listing.blocks || []).length), 'dates guests cannot book') +
        '</div>' +
        '<p class="text-xs text-gray-400">Turnover cleaning window: checkout day, 11:00 AM – 2:00 PM. Request blackout dates or a guest stay from the listing access page.</p>';
    } else {
      body = '<p class="text-sm font-bold mb-1">Unit ' + esc(unit) + ' is not enrolled</p>' +
        '<p class="text-xs text-gray-400">You can still view published stays and send a request from the listing access page.</p>';
    }
    el.innerHTML = header('Short-Term Rental Access', href, 'Listing access') + body;
  }

  // ---------- Vendor ----------
  function renderVendor(el) {
    var vendorId = el.getAttribute('data-vendor-id') || 'CV-001';
    var vendor = R.vendorById(vendorId);
    var href = el.getAttribute('data-link') || 'short-term-rentals/CleaningVendorSetup.html?vendor=' + encodeURIComponent(vendorId);
    if (!vendor) {
      el.innerHTML = header('Cleaning Jobs', href, 'Cleaning setup') + empty('No cleaning vendor profile found. Register a vendor on the cleaning setup page.');
      return;
    }
    var vs = R.vendorStats(vendor.id);
    var score = R.setupScore(vendor);
    var today = R.todayISO();
    var open = R.jobsForVendor(vendor.id).filter(function (j) { return j.status === 'scheduled' || j.status === 'in_progress'; });
    var next = open.filter(function (j) { return j.date >= today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0] || open[0] || null;
    var setupLine = vendor.status === 'active'
      ? '<span class="px-2 py-0.5 rounded-full bg-[#0D3B22] text-[#BBF7D0] text-[10px]">Active vendor</span>'
      : '<span class="px-2 py-0.5 rounded-full bg-[#452800] text-[#FDE68A] text-[10px]">Setup pending — ' + score.done + ' of ' + score.total + ' items</span>';
    el.innerHTML = header('Cleaning Jobs', href, 'Cleaning setup') +
      '<div class="flex items-center justify-between gap-2 mb-3"><span class="text-sm font-semibold truncate">' + esc(vendor.name) + '</span>' + setupLine + '</div>' +
      '<div class="grid grid-cols-3 gap-2 mb-3">' +
        stat('Open jobs', String(vs.open), money(vs.openPay) + ' upcoming') +
        stat('Month earnings', money(vs.monthEarnings), vs.doneMonth + ' done') +
        stat('Next job', next ? R.fmtDateShort(next.date) : 'None', next ? money(next.pay) : 'no schedule') +
      '</div>' +
      '<p class="text-xs text-gray-400">' + (next
        ? 'Next turnover: ' + esc(next.window || '') + ' at ' + esc((R.listingById(next.listingId) || {}).title || next.listingId) + '.'
        : 'No open cleaning jobs. Confirmed stays at your listings appear here.') + '</p>' +
      '<p class="text-[10px] text-gray-500 mt-2">Mark a job done in the cleaning setup page to post pay to the host expense ledger.</p>';
  }

  function init() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-rental-widget]').forEach(function (el) {
      var kind = el.getAttribute('data-rental-widget');
      try {
        if (kind === 'owner') renderOwner(el);
        else if (kind === 'manager') renderManager(el);
        else if (kind === 'tenant') renderTenant(el);
        else if (kind === 'vendor') renderVendor(el);
      } catch (e) {}
    });
  }

  PG.rentalWidgets = { render: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('pg:rentals-changed', init);
})();
