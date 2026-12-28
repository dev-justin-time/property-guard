/* PropertyGuard Tenant Short-Term Rental Listing Access
   Read-only listing view, blackout holds and tenant stay requests. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  var UI = PG.rentalUI;
  if (!R || !UI) return;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return R.esc(s); }

  var currentUnit = 'A-301';

  function readUnit() {
    try {
      var p = new URLSearchParams(location.search || '');
      if (p.get('unit')) currentUnit = p.get('unit');
    } catch (e) {}
  }
  function writeUnit() {
    try {
      var p = new URLSearchParams(location.search || '');
      p.set('unit', currentUnit);
      history.replaceState(null, '', location.pathname + '?' + p.toString());
    } catch (e) {}
  }

  function unitListing() { return R.listingForUnit(currentUnit); }

  function populateUnitSelect() {
    var sel = $('rt-unit-select');
    if (!sel) return;
    var units = [];
    R.allListings().forEach(function (l) { if (units.indexOf(l.unitId) === -1) units.push(l.unitId); });
    if (units.indexOf(currentUnit) === -1) units.unshift(currentUnit);
    sel.innerHTML = units.map(function (u) {
      var l = R.listingForUnit(u);
      return '<option value="' + esc(u) + '"' + (u === currentUnit ? ' selected' : '') + '>' +
        esc(u) + (l ? ' — ' + esc(l.property) : ' — not enrolled') + '</option>';
    }).join('');
  }

  function nextStay(listing) {
    var today = R.todayISO();
    var list = R.getState().bookings.filter(function (b) {
      return b.listingId === listing.id && b.status === 'confirmed' && b.checkOut >= today;
    }).sort(function (a, b) { return a.checkIn < b.checkIn ? -1 : 1; });
    return list[0] || null;
  }

  function renderStats(listing) {
    var el = $('rt-tenant-stats');
    if (!el) return;
    var state = R.getState();
    var today = R.todayISO();
    var upcoming = listing ? state.bookings.filter(function (b) {
      return b.listingId === listing.id && b.status === 'confirmed' && b.checkOut >= today;
    }).length : 0;
    var holds = listing && listing.blocks ? listing.blocks.length : 0;
    var requests = state.bookings.filter(function (b) { return b.channel === 'Tenant'; }).length;
    var published = R.publishedListings().length;
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Unit listing access</span><span class="pg-stat-value" style="font-size:18px">' +
        (listing ? (listing.status === 'published' ? 'Open' : listing.status === 'paused' ? 'Paused' : 'Draft') : 'Not enrolled') + '</span>' +
        '<p class="pg-muted text-xs mt-1">Unit ' + esc(currentUnit) + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">Upcoming stays at your unit</span><span class="pg-stat-value pg-num">' + upcoming + '</span>' +
        '<p class="pg-muted text-xs mt-1">Confirmed reservations</p></article>' +
      '<article class="pg-card"><span class="pg-label">Blackout holds</span><span class="pg-stat-value pg-num">' + holds + '</span>' +
        '<p class="pg-muted text-xs mt-1">Dates guests cannot book</p></article>' +
      '<article class="pg-card"><span class="pg-label">Your requests</span><span class="pg-stat-value pg-num">' + requests + '</span>' +
        '<p class="pg-muted text-xs mt-1">' + published + ' stays open in the portfolio</p></article>';
  }

  function renderOwnListing(listing) {
    var el = $('rt-own-listing');
    var badge = $('rt-own-listing-badge');
    if (badge) badge.innerHTML = listing ? UI.listingStatusBadge(listing.status) : '';
    if (!el) return;
    if (!listing) {
      el.innerHTML = '<div class="pg-result-info">Unit ' + esc(currentUnit) + ' is not enrolled in short-term rental listing access. ' +
        'You can still view the published stays in the directory below. ' +
        '<a class="text-[#D4AF37] underline" href="../../public/ShortTermRentals.html">Open the public stays page</a> or ' +
        '<a class="text-[#D4AF37] underline" href="../../manager/short-term-rentals/ListingManager.html">manager listing portal</a>.</div>';
      return;
    }
    var stay = nextStay(listing);
    var photos = listing.photos || [];
    var rules = (listing.houseRules || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    var access = '';
    if (stay) {
      access = '<div class="pg-subcard flex flex-col gap-1" style="margin-top:10px">' +
        '<span class="pg-label">Next reserved stay (guest details are private)</span>' +
        '<strong class="text-sm">' + R.fmtDate(stay.checkIn) + ' → ' + R.fmtDate(stay.checkOut) + ' • ' + stay.guests + ' guest' + (stay.guests === 1 ? '' : 's') + '</strong>' +
        '<span class="pg-muted text-xs">Cleaning window: checkout day ' + R.fmtDate(stay.checkOut) + ', 11:00 AM – 2:00 PM.</span>' +
        '</div>';
    } else {
      access = '<div class="pg-result-info" style="margin-top:10px">No confirmed stays booked for your unit yet. ' +
        'Host holds and live bookings will show here as dates only.</div>';
    }
    el.innerHTML = '<div class="flex flex-col gap-3" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="rt-row" style="align-items:flex-start;flex-wrap:nowrap;gap:14px">' +
        '<img src="' + R.photoUrl(photos[0]) + '" alt="' + esc(listing.title) + '" style="width:128px;height:96px;object-fit:cover;border-radius:12px;flex:0 0 auto">' +
        '<div style="min-width:0">' +
          '<h3 class="font-semibold">' + esc(listing.title) + '</h3>' +
          '<p class="pg-muted text-xs" style="margin-top:3px">' + esc(listing.property) + ' • Unit ' + esc(listing.unitId) + ' • ' + esc(listing.location || '') + '</p>' +
          '<p class="pg-muted text-xs" style="margin-top:3px">Sleeps ' + esc(listing.sleeps) + ' • ' + esc(listing.bedrooms) + ' bed • ' + esc(listing.baths) + ' bath • Min ' + esc(listing.minNights) + ' nights • ' + R.money(listing.nightlyRate) + '/night</p>' +
          '<p class="pg-muted text-xs" style="margin-top:3px">Registration / permit: ' + esc(listing.permit || 'Not on file') + ' • Host: ' + esc(listing.host || '') + '</p>' +
        '</div>' +
      '</div>' +
      access +
      '<div><span class="pg-label">House rules</span><ul class="rt-list">' + rules + '</ul></div>' +
      '<div class="rt-row">' +
        '<a class="pg-btn pg-btn-ghost pg-btn-sm" href="../../public/ShortTermRentals.html?listing=' + encodeURIComponent(listing.id) + '">Open public listing</a>' +
      '</div>' +
      '<p class="rt-disclaimer">Tenant access is read-only. Host names and guest names stay private. Short-term rental rules are set by the city and are not legal advice.</p>' +
    '</div>';
  }

  function renderHolds(listing) {
    var el = $('rt-holds');
    if (!el) return;
    var blocks = (listing && listing.blocks) || [];
    if (!blocks.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No blackout holds on this listing.</p>';
      return;
    }
    blocks.sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    el.innerHTML = blocks.map(function (b) {
      var mine = b.source === 'Tenant';
      return '<div class="pg-subcard flex items-center justify-between gap-3" style="margin-bottom:8px">' +
        '<div><strong class="text-sm">' + R.fmtDate(b.from) + ' → ' + R.fmtDate(b.to) + '</strong>' +
        '<p class="pg-muted text-xs">' + esc(b.reason || 'Blocked') + ' • ' + (mine ? 'Your request' : 'Host hold') + '</p></div>' +
        (mine && listing ? '<button type="button" class="pg-btn pg-btn-danger pg-btn-sm" data-hold-remove="' + esc(b.id) + '" data-listing="' + esc(listing.id) + '">Remove</button>' : '') +
      '</div>';
    }).join('');
  }

  function renderRequests(listing) {
    var el = $('rt-tenant-requests');
    if (!el) return;
    var list = R.getState().bookings.filter(function (b) {
      return b.channel === 'Tenant';
    }).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    if (!list.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No tenant requests yet. Use "Request stay" on any home below.</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Request</th><th>Home</th><th>Dates</th><th>Guests</th><th class="text-right">Total</th><th>Status</th></tr></thead><tbody>' +
      list.map(function (b) {
        return '<tr><td class="pg-muted whitespace-nowrap">' + esc(b.id) + '<br><span class="text-[11px]">' + esc(String(b.createdAt || '').slice(0, 10)) + '</span></td>' +
          '<td>' + esc(b.listingTitle) + '<br><span class="pg-muted text-[11px]">' + esc(b.property) + ' • ' + esc(b.unitId) + '</span></td>' +
          '<td class="whitespace-nowrap">' + R.fmtDate(b.checkIn) + ' → ' + R.fmtDate(b.checkOut) + '</td>' +
          '<td class="pg-num">' + b.guests + '</td>' +
          '<td class="pg-num text-right">' + R.money(b.total) + '</td>' +
          '<td>' + UI.bookingStatusBadge(b.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderDirectory() {
    var el = $('rt-tenant-directory');
    if (!el) return;
    var list = R.publishedListings();
    if (!list.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No published stays right now.</p>';
      return;
    }
    el.innerHTML = list.map(function (l) {
      return UI.miniCard(l, {
        actionsHtml:
          '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-tenant-view="' + esc(l.id) + '">Details</button>' +
          '<button type="button" class="pg-btn pg-btn-sm" data-tenant-request="' + esc(l.id) + '">Request stay</button>'
      });
    }).join('');
  }

  function renderAll() {
    var listing = unitListing();
    if ($('rt-tenant-name')) $('rt-tenant-name').textContent = currentUnit === 'A-301' ? 'Maria Lopez' : 'Resident';
    if ($('rt-tenant-sub')) $('rt-tenant-sub').textContent = 'Resident • Unit ' + currentUnit + (listing ? ' • ' + listing.property : '');
    populateUnitSelect();
    renderStats(listing);
    renderOwnListing(listing);
    renderHolds(listing);
    renderRequests(listing);
    renderDirectory();
  }

  function showResult(elId, html) {
    var el = $(elId);
    if (el) el.innerHTML = html;
  }

  function openDetails(id) {
    var listing = R.listingById(id);
    if (!listing) return;
    UI.openModal({
      title: listing.title,
      html: '<div class="rt-detail-grid rt-no-panel">' + UI.detailHtml(listing, {
        actionsHtml: '<button type="button" class="rt-btn rt-btn-main rt-btn-sm" data-tenant-request="' + esc(listing.id) + '">Request this stay</button>'
      }) + '</div>'
    });
  }

  function openRequest(listing) {
    var today = R.todayISO();
    var minNights = Math.max(1, Number(listing.minNights) || 1);
    var checkIn = R.addDays(today, 2);
    var checkOut = R.addDays(checkIn, Math.max(2, minNights));
    var opts = '';
    for (var g = 1; g <= Math.max(1, Number(listing.sleeps) || 1); g++) opts += '<option value="' + g + '"' + (g === 1 ? ' selected' : '') + '>' + g + ' guest' + (g === 1 ? '' : 's') + '</option>';
    var html = '<form id="rt-tenant-request-form" class="rt-modal-body" data-listing="' + esc(listing.id) + '" novalidate>' +
      '<p class="pg-muted text-sm" style="margin:0">' + esc(listing.title) + ' • ' + esc(listing.property) + ' • Unit ' + esc(listing.unitId) + '</p>' +
      '<div class="rt-form-row">' +
        '<div><label class="pg-label" for="rt-req-checkin">Check-in</label><input id="rt-req-checkin" class="pg-input" type="date" min="' + today + '" value="' + checkIn + '"></div>' +
        '<div><label class="pg-label" for="rt-req-checkout">Check-out</label><input id="rt-req-checkout" class="pg-input" type="date" min="' + R.addDays(today, 1) + '" value="' + checkOut + '"></div>' +
      '</div>' +
      '<div class="rt-form-row">' +
        '<div><label class="pg-label" for="rt-req-guests">Guests</label><select id="rt-req-guests" class="pg-select">' + opts + '</select></div>' +
        '<div><label class="pg-label" for="rt-req-name">Guest full name</label><input id="rt-req-name" class="pg-input" type="text" placeholder="Visiting family or friend"></div>' +
      '</div>' +
      '<div class="rt-form-row">' +
        '<div><label class="pg-label" for="rt-req-email">Guest email</label><input id="rt-req-email" class="pg-input" type="email" placeholder="guest@example.com"></div>' +
        '<div><label class="pg-label" for="rt-req-phone">Phone (optional)</label><input id="rt-req-phone" class="pg-input" type="tel" placeholder="(310) 555-0100"></div>' +
      '</div>' +
      '<div><label class="pg-label" for="rt-req-note">Note to host (optional)</label><textarea id="rt-req-note" class="pg-textarea" rows="2" placeholder="Relationship to resident, arrival time"></textarea></div>' +
      '<div id="rt-tenant-availability"></div>' +
      '<div class="rt-quote" id="rt-tenant-quote"></div>' +
      '<div id="rt-tenant-request-result" aria-live="polite"></div>' +
      '<div class="rt-row"><button type="submit" class="rt-btn rt-btn-main">Send request</button>' +
      '<button type="button" class="rt-btn rt-btn-outline" data-rt-close>Cancel</button></div>' +
      '<p class="rt-hint">Tenant requests always go to the host or manager for approval. The cleaning fee and tax are included in the total.</p>' +
    '</form>';
    UI.openModal({ title: 'Request a short stay', html: html, narrow: true });
    updateRequestQuote(listing);
  }

  function updateRequestQuote(listing) {
    var ci = ($('rt-req-checkin') || {}).value || '';
    var co = ($('rt-req-checkout') || {}).value || '';
    var guests = ($('rt-req-guests') || {}).value || '1';
    var q = R.quote(listing.id, ci, co, guests, 'Tenant');
    var el = $('rt-tenant-quote');
    if (el) {
      el.innerHTML =
        '<div class="rt-quote-row"><span>' + R.money(listing.nightlyRate) + ' × ' + q.nights + ' night' + (q.nights === 1 ? '' : 's') + '</span><span class="pg-num">' + R.money(q.subtotal) + '</span></div>' +
        '<div class="rt-quote-row"><span>Cleaning fee</span><span class="pg-num">' + R.money(q.cleaningFee) + '</span></div>' +
        '<div class="rt-quote-row"><span>Transient occupancy tax (' + q.taxRate + '%)</span><span class="pg-num">' + R.money(q.tax) + '</span></div>' +
        '<div class="rt-quote-row rt-total"><span>Total</span><span class="pg-num">' + R.money(q.total) + '</span></div>' +
        (q.errors.length ? '<p class="rt-hint" style="color:#FDE68A">' + q.errors.map(esc).join(' ') + '</p>' : '');
    }
    var av = $('rt-tenant-availability');
    if (av) {
      if (ci && co && R.nightsBetween(ci, co) > 0) {
        var check = R.availability(listing.id, ci, co);
        av.innerHTML = check.ok
          ? '<div class="pg-result-ok">Dates available.</div>'
          : '<div class="pg-result-blocked">Not available: ' + check.reasons.map(esc).join(' ') + '</div>';
      } else {
        av.innerHTML = '';
      }
    }
  }

  function bind() {
    if ($('rt-unit-select')) {
      $('rt-unit-select').addEventListener('change', function () {
        currentUnit = this.value;
        writeUnit();
        showResult('rt-tenant-result', '');
        renderAll();
      });
    }
    if ($('rt-hold-form')) {
      $('rt-hold-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var listing = unitListing();
        if (!listing) {
          showResult('rt-hold-result', '<div class="pg-result-blocked">This unit is not enrolled in short-term rental listing access.</div>');
          return;
        }
        var res = R.addBlock(listing.id, ($('rt-hold-from') || {}).value || '', ($('rt-hold-to') || {}).value || '', ($('rt-hold-reason') || {}).value || '', 'Tenant');
        if (!res.ok) {
          showResult('rt-hold-result', '<div class="pg-result-blocked"><strong>Hold not created.</strong><ul>' +
            res.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>');
          return;
        }
        showResult('rt-hold-result', '<div class="pg-result-ok">Hold added: ' + R.fmtDate(res.block.from) + ' → ' + R.fmtDate(res.block.to) + '. Guests cannot book these dates.</div>');
        if ($('rt-hold-from')) $('rt-hold-from').value = '';
        if ($('rt-hold-to')) $('rt-hold-to').value = '';
        if ($('rt-hold-reason')) $('rt-hold-reason').value = '';
        renderAll();
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var remove = t.closest('[data-hold-remove]');
      if (remove) {
        R.removeBlock(remove.getAttribute('data-listing'), remove.getAttribute('data-hold-remove'));
        showResult('rt-tenant-result', '<div class="pg-result-ok">Hold removed. Those dates are open for booking again.</div>');
        renderAll();
        return;
      }
      var view = t.closest('[data-tenant-view]');
      if (view) { openDetails(view.getAttribute('data-tenant-view')); return; }
      var req = t.closest('[data-tenant-request]');
      if (req) {
        var listing = R.listingById(req.getAttribute('data-tenant-request'));
        if (listing) openRequest(listing);
        return;
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && /^rt-req-(checkin|checkout|guests)$/.test(e.target.id || '')) {
        var form = e.target.closest('#rt-tenant-request-form');
        var listing = form ? R.listingById(form.getAttribute('data-listing')) : null;
        if (listing) updateRequestQuote(listing);
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target && /^rt-req-(checkin|checkout|guests)$/.test(e.target.id || '')) {
        var form = e.target.closest('#rt-tenant-request-form');
        var listing = form ? R.listingById(form.getAttribute('data-listing')) : null;
        if (listing) updateRequestQuote(listing);
      }
    });

    document.addEventListener('submit', function (e) {
      if (!e.target || e.target.id !== 'rt-tenant-request-form') return;
      e.preventDefault();
      var listingId = e.target.getAttribute('data-listing');
      var res = R.createBooking({
        listingId: listingId,
        checkIn: ($('rt-req-checkin') || {}).value || '',
        checkOut: ($('rt-req-checkout') || {}).value || '',
        guests: ($('rt-req-guests') || {}).value || '',
        guestName: ($('rt-req-name') || {}).value || '',
        guestEmail: ($('rt-req-email') || {}).value || '',
        guestPhone: ($('rt-req-phone') || {}).value || '',
        notes: ($('rt-req-note') || {}).value || '',
        channel: 'Tenant'
      });
      var resultEl = $('rt-tenant-request-result');
      if (!res.ok) {
        if (resultEl) resultEl.innerHTML = '<div class="pg-result-blocked"><strong>Request not sent.</strong><ul>' +
          res.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
        return;
      }
      var b = res.booking;
      UI.openModal({
        title: 'Request sent',
        narrow: true,
        html: '<div class="pg-result-ok"><strong>Request sent to the host for approval.</strong><br>' +
          'Request <strong>' + esc(b.id) + '</strong> • ' + esc(b.listingTitle) + '<br>' +
          R.fmtDate(b.checkIn) + ' → ' + R.fmtDate(b.checkOut) + ' • ' + b.guests + ' guest' + (b.guests === 1 ? '' : 's') + '<br>' +
          'Total: <strong>' + R.money(b.total) + '</strong> (includes tax and cleaning)<br>' +
          'Track the status in "Your short-term rental requests".</div>' +
          '<div class="rt-row" style="margin-top:12px"><button type="button" class="rt-btn rt-btn-outline rt-btn-sm" data-rt-close>Close</button></div>'
      });
      renderAll();
    });
  }

  function init() {
    if (!$('rt-own-listing')) return;
    readUnit();
    bind();
    renderAll();
    document.addEventListener('pg:rentals-changed', function () { renderAll(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
