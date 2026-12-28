/* PropertyGuard Short-Term Rental Admin UI
   Shared logic for the Owner Listing Portal and Manager Listing Portal.
   Reads data-rental-role="owner|manager" from <body>. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  var UI = PG.rentalUI;
  if (!R || !UI) return;

  function $(id) { return document.getElementById(id); }
  var esc = R.esc;
  var money = R.money;

  var role = 'manager';
  var activeTab = 'listings';
  var bookingFilter = 'all';

  function isOwner() { return role === 'owner'; }

  function flash(msg, kind) {
    var el = $('rt-admin-result');
    if (!el) return;
    el.innerHTML = msg ? '<div class="' + (kind === 'blocked' ? 'pg-result-blocked' : 'pg-result-ok') + '">' + msg + '</div>' : '';
  }
  function flashReasons(title, reasons) {
    flash('<strong>' + esc(title) + '</strong><ul>' + (reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', 'blocked');
  }
  function publicHref(id) { return '../../public/ShortTermRentals.html' + (id ? '?listing=' + encodeURIComponent(id) : ''); }

  // ---------- Stats ----------
  function renderStats() {
    var el = $('rt-admin-stats');
    if (!el) return;
    var s = R.stats();
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Stay revenue this month</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + money(s.monthRevenue) + '</span><p class="pg-muted text-xs mt-1">Host payout after channel fees • ' + s.monthBookings + ' stay' + (s.monthBookings === 1 ? '' : 's') + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">Upcoming stays</span><span class="pg-stat-value pg-num">' + s.upcomingStays + '</span><p class="pg-muted text-xs mt-1">Confirmed, not checked out</p></article>' +
      '<article class="pg-card"><span class="pg-label">Pending requests</span><span class="pg-stat-value pg-num text-[#FDE68A]">' + s.pendingRequests + '</span><p class="pg-muted text-xs mt-1">Waiting for approval</p></article>' +
      '<article class="pg-card"><span class="pg-label">Published listings</span><span class="pg-stat-value pg-num">' + s.publishedListings + ' / ' + s.totalListings + '</span><p class="pg-muted text-xs mt-1">' + s.occupancy + '% booked nights, next 30 days</p></article>' +
      '<article class="pg-card"><span class="pg-label">Open turnovers</span><span class="pg-stat-value pg-num">' + s.openJobs + '</span><p class="pg-muted text-xs mt-1">' + s.activeVendors + ' active cleaning vendor' + (s.activeVendors === 1 ? '' : 's') + (s.pendingVendors ? ' • ' + s.pendingVendors + ' pending setup' : '') + '</p></article>';
  }

  // ---------- Listings ----------
  function vendorName(id) {
    var v = id ? R.vendorById(id) : null;
    return v ? v.name : '';
  }
  function channelSummary(l) {
    var on = (l.channels || []).filter(function (c) { return c.connected; }).map(function (c) { return c.platform; });
    return on.length ? on.join(', ') : 'No channels connected';
  }

  function renderListings() {
    var el = $('rt-listings');
    if (!el) return;
    var list = R.allListings();
    if (!list.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No listings yet. Use "Add listing" to create the first short-term rental.</p>';
      return;
    }
    el.innerHTML = '<div class="rt-admin-grid">' + list.map(function (l) {
      var photo = (l.photos && l.photos[0]) || R.PHOTO_FILES[0];
      var ownerOnly = isOwner() ? '' : ' data-role-only="owner" hidden';
      return '<article class="rt-admin-listing" data-admin-listing="' + esc(l.id) + '">' +
        '<img class="rt-cover" src="' + R.photoUrl(photo) + '" alt="' + esc(l.title) + '">' +
        '<div class="rt-admin-listing-body">' +
          '<div class="rt-row">' + UI.listingStatusBadge(l.status) +
            '<span class="pg-badge pg-badge-gold">' + esc(l.id) + '</span>' +
            '<span class="pg-badge pg-badge-muted">' + esc(l.type || 'Home') + '</span>' +
          '</div>' +
          '<h3 class="font-semibold">' + esc(l.title) + '</h3>' +
          '<p class="pg-muted text-xs">' + esc(l.property) + ' • Unit ' + esc(l.unitId) + ' • ' + esc(l.location || '') + '</p>' +
          '<p class="pg-muted text-xs">' + money(l.nightlyRate) + '/night • ' + money(l.cleaningFee) + ' cleaning • Min ' + esc(l.minNights) + ' nights • Sleeps ' + esc(l.sleeps) + ' • ' + esc(l.bedrooms) + ' bed / ' + esc(l.baths) + ' bath</p>' +
          '<p class="pg-muted text-xs">Permit: ' + (l.permit ? esc(l.permit) : '<span class="pg-badge pg-badge-warning" style="margin-left:2px">Not on file</span>') + ' • ' + (Number(l.rating) ? Number(l.rating).toFixed(2) + ' ★ (' + l.reviews + ')' : 'No reviews yet') + '</p>' +
          '<p class="pg-muted text-xs">Channels: ' + esc(channelSummary(l)) + '</p>' +
          '<p class="pg-muted text-xs">Cleaning vendor: ' + (vendorName(l.cleaningVendorId) ? esc(vendorName(l.cleaningVendorId)) : '<span class="pg-badge pg-badge-warning" style="margin-left:2px">Unassigned</span>') + ' • ' + (l.blocks || []).length + ' hold(s)</p>' +
          '<div class="rt-row" style="margin-top:auto;padding-top:6px">' +
            '<button type="button" class="pg-btn pg-btn-sm" data-action="edit-listing" data-id="' + esc(l.id) + '">Edit</button>' +
            (l.status === 'published'
              ? '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-action="set-status" data-id="' + esc(l.id) + '" data-status="paused">Pause</button>'
              : '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-action="set-status" data-id="' + esc(l.id) + '" data-status="published">Publish</button>') +
            '<a class="pg-btn pg-btn-ghost pg-btn-sm" href="' + publicHref(l.id) + '">Public page</a>' +
            '<button type="button" class="pg-btn pg-btn-danger pg-btn-sm" data-action="delete-listing" data-id="' + esc(l.id) + '"' + ownerOnly + '>Delete</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('') + '</div>';
  }

  function photoPickerHtml(selected) {
    selected = selected || [];
    return R.PHOTO_FILES.map(function (f) {
      var on = selected.indexOf(f) !== -1;
      return '<label class="rt-photo-pick' + (on ? ' is-checked' : '') + '">' +
        '<input type="checkbox" class="rt-photo-input" value="' + esc(f) + '"' + (on ? ' checked' : '') + '>' +
        '<img src="' + R.photoUrl(f) + '" alt="' + esc(f) + '"></label>';
    }).join('');
  }
  function amenityChecksHtml(selected) {
    selected = selected || [];
    return R.AMENITIES.map(function (a) {
      return '<label class="rt-check"><input type="checkbox" class="rt-amenity-input" value="' + esc(a) + '"' +
        (selected.indexOf(a) !== -1 ? ' checked' : '') + '><span>' + esc(a) + '</span></label>';
    }).join('');
  }
  function propertyOptions(current) {
    return R.PROPERTIES.map(function (p) {
      return '<option value="' + esc(p) + '"' + (p === current ? ' selected' : '') + '>' + esc(p) + '</option>';
    }).join('');
  }
  function vendorOptions(current, includeNone) {
    var html = includeNone ? '<option value="">No cleaning vendor</option>' : '';
    R.getState().vendors.forEach(function (v) {
      html += '<option value="' + esc(v.id) + '"' + (v.id === current ? ' selected' : '') + '>' + esc(v.name) + ' — ' + esc(v.status) + ' • ' + money(v.ratePerTurnover) + '</option>';
    });
    return html;
  }

  function openListingForm(id) {
    var listing = id ? R.listingById(id) : null;
    var l = listing || {
      title: '', unitId: '', property: R.PROPERTIES[3], location: '', type: 'Apartment', bedrooms: 1, baths: 1, sleeps: 2,
      nightlyRate: '', cleaningFee: 60, minNights: 2, permit: '', maxDaysPerYear: 120, instantBook: true,
      status: 'draft', description: '', amenities: [], houseRules: ['Quiet hours 10 PM – 8 AM', 'No parties or events', 'No smoking'],
      photos: [R.PHOTO_FILES[1], R.PHOTO_FILES[2]], cleaningVendorId: ''
    };
    var html = '<form id="rt-listing-form" data-id="' + esc(listing ? listing.id : '') + '" class="rt-modal-body" novalidate>' +
      '<div class="rt-form-grid">' +
        '<div><label class="pg-label" for="rt-lf-title">Listing title</label><input id="rt-lf-title" class="pg-input" type="text" value="' + esc(l.title) + '" placeholder="Sunset Loft — Pool & City View"></div>' +
        '<div><label class="pg-label" for="rt-lf-property">Property</label><select id="rt-lf-property" class="pg-select">' + propertyOptions(l.property) + '</select></div>' +
        '<div><label class="pg-label" for="rt-lf-unit">Unit ID</label><input id="rt-lf-unit" class="pg-input" type="text" value="' + esc(l.unitId) + '" placeholder="A-106"></div>' +
        '<div><label class="pg-label" for="rt-lf-type">Home type</label><select id="rt-lf-type" class="pg-select">' + ['Apartment', 'Loft', 'Studio', 'Cottage', 'House', 'Suite'].map(function (t) { return '<option' + (t === l.type ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="rt-form-grid" style="grid-column:1/-1">' +
          '<div><label class="pg-label" for="rt-lf-location">Address / location</label><input id="rt-lf-location" class="pg-input" type="text" value="' + esc(l.location || '') + '" placeholder="1234 Sunset Blvd, Los Angeles, CA"></div>' +
          '<div><label class="pg-label" for="rt-lf-permit">Registration / permit no.</label><input id="rt-lf-permit" class="pg-input" type="text" value="' + esc(l.permit || '') + '" placeholder="HS-LA-2026-0000"></div>' +
        '</div>' +
        '<div><label class="pg-label" for="rt-lf-sleeps">Sleeps</label><input id="rt-lf-sleeps" class="pg-input" type="number" min="1" step="1" value="' + esc(l.sleeps) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-bedrooms">Bedrooms</label><input id="rt-lf-bedrooms" class="pg-input" type="number" min="0" step="1" value="' + esc(l.bedrooms) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-baths">Baths</label><input id="rt-lf-baths" class="pg-input" type="number" min="1" step="1" value="' + esc(l.baths) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-rate">Nightly rate ($)</label><input id="rt-lf-rate" class="pg-input" type="number" min="1" step="1" value="' + esc(l.nightlyRate) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-clean">Cleaning fee ($)</label><input id="rt-lf-clean" class="pg-input" type="number" min="0" step="1" value="' + esc(l.cleaningFee) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-min">Min nights</label><input id="rt-lf-min" class="pg-input" type="number" min="1" step="1" value="' + esc(l.minNights) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-maxdays">Max stay days / year (local cap)</label><input id="rt-lf-maxdays" class="pg-input" type="number" min="0" step="1" value="' + esc(l.maxDaysPerYear || 120) + '"></div>' +
        '<div><label class="pg-label" for="rt-lf-status">Listing status</label><select id="rt-lf-status" class="pg-select">' +
          '<option value="draft"' + (l.status === 'draft' ? ' selected' : '') + '>Draft — hidden</option>' +
          '<option value="published"' + (l.status === 'published' ? ' selected' : '') + '>Published — bookable</option>' +
          '<option value="paused"' + (l.status === 'paused' ? ' selected' : '') + '>Paused — hidden</option></select></div>' +
        '<div><label class="pg-label" for="rt-lf-vendor">Cleaning vendor</label><select id="rt-lf-vendor" class="pg-select">' + vendorOptions(l.cleaningVendorId, true) + '</select></div>' +
      '</div>' +
      '<label class="rt-check"><input type="checkbox" id="rt-lf-instant"' + (l.instantBook !== false ? ' checked' : '') + '><span>Instant book (confirmed at once). Turn off to review every request.</span></label>' +
      '<div><label class="pg-label" for="rt-lf-desc">Description</label><textarea id="rt-lf-desc" class="pg-textarea" rows="3">' + esc(l.description || '') + '</textarea></div>' +
      '<div><span class="pg-label">Photos (local images)</span><div class="rt-photo-picker">' + photoPickerHtml(l.photos) + '</div></div>' +
      '<div><span class="pg-label">Amenities</span><div class="rt-check-grid">' + amenityChecksHtml(l.amenities) + '</div></div>' +
      '<div><label class="pg-label" for="rt-lf-rules">House rules (one per line)</label><textarea id="rt-lf-rules" class="pg-textarea" rows="3">' + esc((l.houseRules || []).join('\n')) + '</textarea></div>' +
      '<div id="rt-listing-form-result" aria-live="polite"></div>' +
      '<p class="rt-disclaimer">Short-term rental registration, day caps and transient occupancy tax are set by the city. Add the registration number and confirm current rules before you publish. This app is a management tool, not legal or tax advice.</p>' +
      '<div class="rt-row"><button type="submit" class="rt-btn rt-btn-main">' + (listing ? 'Save listing' : 'Create listing') + '</button>' +
      '<button type="button" class="rt-btn rt-btn-outline" data-rt-close>Cancel</button></div>' +
    '</form>';
    UI.openModal({ title: listing ? 'Edit listing — ' + listing.title : 'Add short-term rental listing', html: html });
  }

  function submitListingForm(form) {
    var id = form.getAttribute('data-id');
    var photos = [];
    form.querySelectorAll('.rt-photo-input:checked').forEach(function (c) { photos.push(c.value); });
    var amenities = [];
    form.querySelectorAll('.rt-amenity-input:checked').forEach(function (c) { amenities.push(c.value); });
    var data = {
      title: ($('rt-lf-title') || {}).value,
      property: ($('rt-lf-property') || {}).value,
      unitId: ($('rt-lf-unit') || {}).value,
      type: ($('rt-lf-type') || {}).value,
      location: ($('rt-lf-location') || {}).value,
      permit: ($('rt-lf-permit') || {}).value,
      sleeps: ($('rt-lf-sleeps') || {}).value,
      bedrooms: ($('rt-lf-bedrooms') || {}).value,
      baths: ($('rt-lf-baths') || {}).value,
      nightlyRate: ($('rt-lf-rate') || {}).value,
      cleaningFee: ($('rt-lf-clean') || {}).value,
      minNights: ($('rt-lf-min') || {}).value,
      maxDaysPerYear: ($('rt-lf-maxdays') || {}).value,
      status: ($('rt-lf-status') || {}).value,
      cleaningVendorId: ($('rt-lf-vendor') || {}).value,
      instantBook: !!($('rt-lf-instant') || {}).checked,
      description: ($('rt-lf-desc') || {}).value,
      houseRules: String(($('rt-lf-rules') || {}).value || '').split('\n'),
      photos: photos,
      amenities: amenities
    };
    if (!photos.length) photos = [R.PHOTO_FILES[0]];
    data.photos = photos;
    var res = id ? R.updateListing(id, data) : R.addListing(data);
    var resultEl = $('rt-listing-form-result');
    if (!res.ok) {
      if (resultEl) resultEl.innerHTML = '<div class="pg-result-blocked"><strong>Listing not saved.</strong><ul>' +
        (res.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
      return;
    }
    if (id) {
      R.assignCleaningVendor(id, data.cleaningVendorId);
    }
    UI.closeModal();
    flash((id ? 'Listing updated: ' : 'Listing created: ') + esc(res.listing.title) + ' (' + esc(res.listing.id) + '). Status: ' + esc(res.listing.status) + '.');
    renderAll();
  }

  // ---------- Bookings ----------
  function renderBookings() {
    var el = $('rt-bookings');
    if (!el) return;
    var state = R.getState();
    var today = R.todayISO();
    var list = state.bookings.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    if (bookingFilter !== 'all') list = list.filter(function (b) { return b.status === bookingFilter; });
    if (!list.length) {
      el.innerHTML = '<p class="pg-muted text-sm">' + (bookingFilter === 'all' ? 'No bookings yet.' : 'No bookings with this status.') + '</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Booking</th><th>Guest</th><th>Home</th><th>Dates</th><th>Channel</th><th class="text-right">Total</th><th class="text-right">Host payout</th><th>Status</th><th>Actions</th>' +
      '</tr></thead><tbody>' + list.map(function (b) {
        var actions = '';
        if (b.status === 'pending') {
          actions += '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-action="confirm-booking" data-id="' + esc(b.id) + '">Approve</button> ';
          actions += '<button type="button" class="pg-btn pg-btn-danger pg-btn-sm" data-action="cancel-booking" data-id="' + esc(b.id) + '">Decline</button>';
        } else if (b.status === 'confirmed') {
          if (b.checkOut <= today) actions += '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-action="complete-booking" data-id="' + esc(b.id) + '">Complete</button> ';
          actions += '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-action="cancel-booking" data-id="' + esc(b.id) + '">Cancel</button>';
        } else {
          actions = '<span class="pg-muted text-xs">' + (b.cancelReason ? esc(b.cancelReason) : '—') + '</span>';
        }
        return '<tr>' +
          '<td class="whitespace-nowrap"><span class="pg-num">' + esc(b.id) + '</span><br><span class="pg-muted text-[11px]">' + esc(String(b.createdAt || '').slice(0, 10)) + '</span></td>' +
          '<td><span class="font-semibold">' + esc(b.guestName) + '</span><br><span class="pg-muted text-[11px]">' + esc(b.guestEmail || '') + (b.guestPhone ? ' • ' + esc(b.guestPhone) : '') + '</span></td>' +
          '<td>' + esc(b.listingTitle) + '<br><span class="pg-muted text-[11px]">' + esc(b.property) + ' • ' + esc(b.unitId) + '</span></td>' +
          '<td class="whitespace-nowrap">' + R.fmtDate(b.checkIn) + ' → ' + R.fmtDate(b.checkOut) + '<br><span class="pg-muted text-[11px]">' + b.nights + ' night' + (b.nights === 1 ? '' : 's') + ' • ' + b.guests + ' guest' + (b.guests === 1 ? '' : 's') + '</span></td>' +
          '<td>' + UI.channelBadge(b.channel) + '</td>' +
          '<td class="pg-num text-right">' + money(b.total) + '<br><span class="pg-muted text-[11px]">tax ' + money(b.tax) + '</span></td>' +
          '<td class="pg-num text-right">' + money(b.hostPayout) + '</td>' +
          '<td>' + UI.bookingStatusBadge(b.status) + '</td>' +
          '<td class="whitespace-nowrap">' + actions + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pg-muted text-xs" style="margin-top:8px">Approving a request confirms the stay and creates a checkout-day cleaning job. Declining or cancelling cancels any scheduled job.</p>';
  }

  // ---------- Channels ----------
  function renderChannels() {
    var el = $('rt-channels');
    if (!el) return;
    var listings = R.allListings();
    el.innerHTML = listings.map(function (l) {
      var rows = R.PLATFORMS.map(function (p) {
        var ch = (l.channels || []).filter(function (c) { return c.platform === p; })[0] || { platform: p, connected: false, listingUrl: '', icalUrl: '', lastSync: '', status: 'disconnected' };
        return '<div class="rt-channel-row" data-channel-row data-listing="' + esc(l.id) + '" data-platform="' + esc(p) + '">' +
          '<div><label class="rt-check"><input type="checkbox" class="rt-ch-connected"' + (ch.connected ? ' checked' : '') + '><span><strong>' + esc(p) + '</strong></span></label>' +
            '<div style="margin-top:4px">' + (ch.connected ? '<span class="pg-badge pg-badge-success">Synced</span>' : '<span class="pg-badge pg-badge-muted">Off</span>') + '</div></div>' +
          '<div><label class="pg-label">Listing URL</label><input class="pg-input rt-ch-url" type="url" value="' + esc(ch.listingUrl || '') + '" placeholder="https://www.' + esc(p.toLowerCase().replace('booking.com', 'booking.com')) + '/..."></div>' +
          '<div><label class="pg-label">iCal URL</label><input class="pg-input rt-ch-ical" type="url" value="' + esc(ch.icalUrl || '') + '" placeholder="webcal://.../calendar.ics"></div>' +
          '<button type="button" class="pg-btn pg-btn-sm" data-action="save-channel" data-listing="' + esc(l.id) + '" data-platform="' + esc(p) + '">Save &amp; sync</button>' +
        '</div>';
      }).join('');
      return '<section class="pg-card" data-channel-card="' + esc(l.id) + '">' +
        '<div class="rt-row" style="margin-bottom:4px"><div><h3 class="font-semibold">' + esc(l.title) + '</h3>' +
          '<p class="pg-muted text-xs">' + esc(l.property) + ' • Unit ' + esc(l.unitId) + ' • ' + (l.blocks || []).length + ' host/tenant hold(s)</p></div>' +
          '<span class="rt-spacer"></span>' + UI.listingStatusBadge(l.status) +
          '<button type="button" class="pg-btn pg-btn-sm" data-action="sync-all" data-listing="' + esc(l.id) + '">Sync all</button></div>' +
        rows +
      '</section>';
    }).join('');
    if (!listings.length) el.innerHTML = '<p class="pg-muted text-sm">No listings yet.</p>';
  }

  // ---------- Cleaning vendors ----------
  function setupChecksHtml(vendor) {
    var setup = vendor.setup || {};
    return R.setupChecklist(vendor).map(function (item) {
      return '<label class="rt-check"><input type="checkbox" class="rt-setup" data-key="' + item.key + '"' + (item.done ? ' checked' : '') + '>' +
        '<span>' + esc(item.label) + (item.required ? ' <strong style="color:#D4AF37">*</strong>' : '') + '</span></label>';
    }).join('');
  }

  function renderVendors() {
    var el = $('rt-vendors');
    if (!el) return;
    var vendors = R.getState().vendors;
    if (!vendors.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No cleaning vendors yet. Use "Add cleaning vendor" to start setup.</p>';
      return;
    }
    el.innerHTML = '<div class="rt-admin-grid">' + vendors.map(function (v) {
      var score = R.setupScore(v);
      var pct = score.total ? Math.round(score.done / score.total * 100) : 0;
      var areaChecks = R.PROPERTIES.map(function (p) {
        var on = (v.serviceAreas || []).indexOf(p) !== -1;
        return '<label class="rt-check"><input type="checkbox" class="rt-v-area" value="' + esc(p) + '"' + (on ? ' checked' : '') + '><span>' + esc(p) + '</span></label>';
      }).join('');
      return '<article class="pg-card flex flex-col gap-3" data-vendor-card="' + esc(v.id) + '">' +
        '<div class="rt-row"><div><h3 class="font-semibold">' + esc(v.name) + '</h3>' +
          '<p class="pg-muted text-xs">' + esc(v.id) + ' • ' + esc(v.contactName || 'No contact') + ' • ' + esc(v.phone || '') + '</p></div>' +
          '<span class="rt-spacer"></span>' + UI.vendorStatusBadge(v.status) + '</div>' +
        '<div><div class="rt-row" style="justify-content:space-between"><span class="pg-label" style="margin:0">Setup checklist</span>' +
          '<span class="pg-muted text-xs">' + score.done + ' of ' + score.total + ' required</span></div>' +
          '<div class="rt-progress" style="margin:6px 0 8px"><span style="width:' + pct + '%"></span></div>' +
          '<div class="rt-check-grid">' + setupChecksHtml(v) + '</div>' +
          '<div style="margin-top:8px;max-width:260px"><label class="pg-label" for="rt-coi-' + esc(v.id) + '">COI expiry date</label>' +
            '<input id="rt-coi-' + esc(v.id) + '" class="pg-input rt-v-coi-expires" type="date" value="' + esc((v.setup && v.setup.coiExpires) || '') + '"></div>' +
        '</div>' +
        '<div class="rt-form-grid">' +
          '<div><label class="pg-label">Company name</label><input class="pg-input rt-v-name" type="text" value="' + esc(v.name) + '"></div>' +
          '<div><label class="pg-label">Contact name</label><input class="pg-input rt-v-contact" type="text" value="' + esc(v.contactName || '') + '"></div>' +
          '<div><label class="pg-label">Email</label><input class="pg-input rt-v-email" type="email" value="' + esc(v.email || '') + '"></div>' +
          '<div><label class="pg-label">Phone</label><input class="pg-input rt-v-phone" type="tel" value="' + esc(v.phone || '') + '"></div>' +
          '<div><label class="pg-label">Rate per turnover ($)</label><input class="pg-input rt-v-rate" type="number" min="1" step="1" value="' + esc(v.ratePerTurnover) + '"></div>' +
          '<div><label class="pg-label">Deep clean rate ($)</label><input class="pg-input rt-v-deep" type="number" min="0" step="1" value="' + esc(v.deepCleanRate) + '"></div>' +
          '<div><label class="pg-label">Availability</label><input class="pg-input rt-v-avail" type="text" value="' + esc(v.availability || '') + '"></div>' +
          '<div><label class="pg-label">Response time (hours)</label><input class="pg-input rt-v-response" type="number" min="1" step="1" value="' + esc(v.responseHours || 4) + '"></div>' +
          '<div><label class="pg-label">Bank name</label><input class="pg-input rt-v-bank" type="text" value="' + esc(v.bankName || '') + '"></div>' +
          '<div><label class="pg-label">Account last 4</label><input class="pg-input rt-v-last4" type="text" inputmode="numeric" maxlength="4" value="' + esc(v.acctLast4 || '') + '"></div>' +
        '</div>' +
        '<div><span class="pg-label">Service areas</span><div class="rt-check-grid">' + areaChecks + '</div></div>' +
        '<div class="rt-row">' +
          '<label class="rt-check"><input type="checkbox" class="rt-v-supplies"' + (v.suppliesIncluded ? ' checked' : '') + '><span>Brings own supplies</span></label>' +
          '<label class="rt-check"><input type="checkbox" class="rt-v-linens"' + (v.linensIncluded ? ' checked' : '') + '><span>Linens included</span></label>' +
        '</div>' +
        '<div><label class="pg-label">Notes</label><textarea class="pg-textarea rt-v-notes" rows="2">' + esc(v.notes || '') + '</textarea></div>' +
        '<div class="rt-row">' +
          '<button type="button" class="pg-btn pg-btn-sm" data-action="save-vendor" data-id="' + esc(v.id) + '">Save vendor</button>' +
          (v.status === 'active'
            ? '<button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-action="vendor-status" data-id="' + esc(v.id) + '" data-status="inactive">Set inactive</button>'
            : '<button type="button" class="pg-btn pg-btn-success pg-btn-sm" data-action="vendor-status" data-id="' + esc(v.id) + '" data-status="active">Activate vendor</button>') +
        '</div>' +
      '</article>';
    }).join('') + '</div>';
  }

  function openVendorForm() {
    var areaChecks = R.PROPERTIES.map(function (p) {
      return '<label class="rt-check"><input type="checkbox" class="rt-new-v-area" value="' + esc(p) + '"' + (p === R.PROPERTIES[3] ? ' checked' : '') + '><span>' + esc(p) + '</span></label>';
    }).join('');
    var html = '<form id="rt-vendor-form" class="rt-modal-body" novalidate>' +
      '<div class="rt-form-grid">' +
        '<div><label class="pg-label" for="rt-vf-name">Cleaning company name</label><input id="rt-vf-name" class="pg-input" type="text" placeholder="Bright & Tidy Turnovers"></div>' +
        '<div><label class="pg-label" for="rt-vf-contact">Contact name</label><input id="rt-vf-contact" class="pg-input" type="text" placeholder="Ana Gutierrez"></div>' +
        '<div><label class="pg-label" for="rt-vf-email">Email</label><input id="rt-vf-email" class="pg-input" type="email" placeholder="ana@example.com"></div>' +
        '<div><label class="pg-label" for="rt-vf-phone">Phone</label><input id="rt-vf-phone" class="pg-input" type="tel" placeholder="(310) 555-0100"></div>' +
        '<div><label class="pg-label" for="rt-vf-rate">Rate per turnover ($)</label><input id="rt-vf-rate" class="pg-input" type="number" min="1" step="1" value="65"></div>' +
        '<div><label class="pg-label" for="rt-vf-deep">Deep clean rate ($)</label><input id="rt-vf-deep" class="pg-input" type="number" min="0" step="1" value="140"></div>' +
        '<div><label class="pg-label" for="rt-vf-avail">Availability</label><input id="rt-vf-avail" class="pg-input" type="text" value="7 days"></div>' +
        '<div><label class="pg-label" for="rt-vf-response">Response time (hours)</label><input id="rt-vf-response" class="pg-input" type="number" min="1" step="1" value="4"></div>' +
      '</div>' +
      '<div><span class="pg-label">Service areas</span><div class="rt-check-grid">' + areaChecks + '</div></div>' +
      '<div class="rt-row">' +
        '<label class="rt-check"><input type="checkbox" id="rt-vf-supplies" checked><span>Brings own supplies</span></label>' +
        '<label class="rt-check"><input type="checkbox" id="rt-vf-linens"><span>Linens included</span></label>' +
      '</div>' +
      '<div><label class="pg-label" for="rt-vf-notes">Notes</label><textarea id="rt-vf-notes" class="pg-textarea" rows="2" placeholder="Laundry, photo report, keys"></textarea></div>' +
      '<div id="rt-vendor-form-result" aria-live="polite"></div>' +
      '<p class="rt-disclaimer">New vendors start in "Setup pending". Complete the checklist (COI, W-9, background check, agreement, direct deposit) in the vendor card, then activate the vendor.</p>' +
      '<div class="rt-row"><button type="submit" class="rt-btn rt-btn-main">Add cleaning vendor</button>' +
      '<button type="button" class="rt-btn rt-btn-outline" data-rt-close>Cancel</button></div>' +
    '</form>';
    UI.openModal({ title: 'Add cleaning vendor', html: html });
  }

  function submitVendorForm(form) {
    var areas = [];
    form.querySelectorAll('.rt-new-v-area:checked').forEach(function (c) { areas.push(c.value); });
    var res = R.addVendor({
      name: ($('rt-vf-name') || {}).value, contactName: ($('rt-vf-contact') || {}).value,
      email: ($('rt-vf-email') || {}).value, phone: ($('rt-vf-phone') || {}).value,
      ratePerTurnover: ($('rt-vf-rate') || {}).value, deepCleanRate: ($('rt-vf-deep') || {}).value,
      availability: ($('rt-vf-avail') || {}).value, responseHours: ($('rt-vf-response') || {}).value,
      suppliesIncluded: !!($('rt-vf-supplies') || {}).checked, linensIncluded: !!($('rt-vf-linens') || {}).checked,
      notes: ($('rt-vf-notes') || {}).value, serviceAreas: areas
    });
    var resultEl = $('rt-vendor-form-result');
    if (!res.ok) {
      if (resultEl) resultEl.innerHTML = '<div class="pg-result-blocked"><strong>Vendor not added.</strong><ul>' +
        (res.reasons || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
      return;
    }
    UI.closeModal();
    flash('Cleaning vendor added: ' + esc(res.vendor.name) + ' (' + esc(res.vendor.id) + '). Finish the setup checklist, then activate.');
    renderAll();
  }

  function saveVendorCard(btn) {
    var card = btn.closest('[data-vendor-card]');
    if (!card) return;
    var id = btn.getAttribute('data-id');
    var areas = [];
    card.querySelectorAll('.rt-v-area:checked').forEach(function (c) { areas.push(c.value); });
    var setup = {};
    card.querySelectorAll('.rt-setup').forEach(function (c) { setup[c.getAttribute('data-key')] = c.checked; });
    setup.coiExpires = (card.querySelector('.rt-v-coi-expires') || {}).value || '';
    var res = R.updateVendor(id, {
      name: (card.querySelector('.rt-v-name') || {}).value,
      contactName: (card.querySelector('.rt-v-contact') || {}).value,
      email: (card.querySelector('.rt-v-email') || {}).value,
      phone: (card.querySelector('.rt-v-phone') || {}).value,
      ratePerTurnover: (card.querySelector('.rt-v-rate') || {}).value,
      deepCleanRate: (card.querySelector('.rt-v-deep') || {}).value,
      availability: (card.querySelector('.rt-v-avail') || {}).value,
      responseHours: (card.querySelector('.rt-v-response') || {}).value,
      bankName: (card.querySelector('.rt-v-bank') || {}).value,
      acctLast4: (card.querySelector('.rt-v-last4') || {}).value,
      suppliesIncluded: !!(card.querySelector('.rt-v-supplies') || {}).checked,
      linensIncluded: !!(card.querySelector('.rt-v-linens') || {}).checked,
      notes: (card.querySelector('.rt-v-notes') || {}).value,
      serviceAreas: areas,
      setup: setup
    });
    if (!res.ok) { flashReasons('Vendor not saved.', res.reasons); return; }
    flash('Vendor saved: ' + esc(res.vendor.name) + '.');
    renderVendors();
    renderVendorAssign();
    renderListings();
  }

  function renderVendorAssign() {
    var el = $('rt-vendor-assign');
    if (!el) return;
    var listings = R.allListings();
    if (!listings.length) { el.innerHTML = '<p class="pg-muted text-sm">No listings yet.</p>'; return; }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Listing</th><th>Property • Unit</th><th>Cleaning vendor</th><th>Rate</th><th>Vendor status</th></tr></thead><tbody>' +
      listings.map(function (l) {
        var v = l.cleaningVendorId ? R.vendorById(l.cleaningVendorId) : null;
        return '<tr><td><span class="font-semibold">' + esc(l.title) + '</span><br><span class="pg-muted text-[11px]">' + esc(l.id) + '</span></td>' +
          '<td class="pg-muted">' + esc(l.property) + ' • ' + esc(l.unitId) + '</td>' +
          '<td><select class="pg-select" data-action="assign-vendor" data-listing="' + esc(l.id) + '" aria-label="Cleaning vendor for ' + esc(l.title) + '">' + vendorOptions(l.cleaningVendorId, true) + '</select></td>' +
          '<td class="pg-num">' + (v ? money(v.ratePerTurnover) : '—') + '</td>' +
          '<td>' + (v ? UI.vendorStatusBadge(v.status) : '<span class="pg-badge pg-badge-warning">Unassigned</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pg-muted text-xs" style="margin-top:8px">New confirmed stays create a turnover job at checkout with this vendor. Assign an active vendor before publishing.</p>';
  }

  function renderJobs() {
    var el = $('rt-jobs');
    if (!el) return;
    var state = R.getState();
    var jobs = state.jobs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!jobs.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No cleaning jobs yet. Confirmed stays create a checkout-day turnover job.</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr>' +
      '<th>Job</th><th>Date</th><th>Home</th><th>Vendor</th><th>Window</th><th class="text-right">Pay</th><th>Status</th><th>Update</th>' +
      '</tr></thead><tbody>' + jobs.map(function (j) {
        var listing = R.listingById(j.listingId);
        var vendor = j.vendorId ? R.vendorById(j.vendorId) : null;
        return '<tr>' +
          '<td class="pg-num">' + esc(j.id) + '<br><span class="pg-muted text-[11px]">' + esc(j.bookingId || '') + '</span></td>' +
          '<td class="whitespace-nowrap">' + R.fmtDate(j.date) + '</td>' +
          '<td>' + esc(listing ? listing.title : j.listingId) + '<br><span class="pg-muted text-[11px]">' + esc(listing ? listing.property + ' • ' + listing.unitId : '') + '</span></td>' +
          '<td>' + (vendor ? esc(vendor.name) : '<span class="pg-badge pg-badge-warning">Unassigned</span>') + '</td>' +
          '<td class="pg-muted">' + esc(j.window || '') + '</td>' +
          '<td class="pg-num text-right">' + money(j.pay) + (j.financePosted ? '<br><span class="pg-badge pg-badge-success" style="margin-top:2px">Posted</span>' : '') + '</td>' +
          '<td>' + UI.jobStatusBadge(j.status) + '</td>' +
          '<td><select class="pg-select" data-action="job-status" data-job="' + esc(j.id) + '" aria-label="Job status for ' + esc(j.id) + '">' +
            ['scheduled', 'in_progress', 'done', 'cancelled'].map(function (s) {
              return '<option value="' + s + '"' + (j.status === s ? ' selected' : '') + '>' + (s === 'in_progress' ? 'In progress' : s.charAt(0).toUpperCase() + s.slice(1)) + '</option>';
            }).join('') + '</select></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pg-muted text-xs" style="margin-top:8px">Marking a job "done" posts the cleaning pay to the Owner finance expense ledger (category: Vendor Services) when finance-core is loaded.</p>';
  }

  // ---------- Settings ----------
  function renderSettings() {
    var state = R.getState();
    if ($('rt-set-tax')) $('rt-set-tax').value = state.settings.taxRate;
    if ($('rt-set-instant')) $('rt-set-instant').checked = state.settings.instantBookDefault !== false;
    document.querySelectorAll('.rt-fee-input').forEach(function (inp) {
      var c = inp.getAttribute('data-channel');
      inp.value = (state.settings.channelFees || {})[c] !== undefined ? state.settings.channelFees[c] : 0;
    });
  }

  // ---------- Tabs + role visibility ----------
  function applyTab() {
    if (activeTab === 'settings' && !isOwner()) activeTab = 'listings';
    document.querySelectorAll('[data-rt-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-rt-tab') === activeTab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.rt-tab-panel').forEach(function (panel) {
      panel.hidden = panel.id !== 'rt-tab-' + activeTab;
    });
    if (activeTab === 'settings') renderSettings();
  }

  function applyRoleVisibility() {
    document.querySelectorAll('[data-role-only]').forEach(function (el) {
      var roles = (el.getAttribute('data-role-only') || '').split(',');
      var show = roles.indexOf(role) !== -1;
      el.hidden = !show;
      if (!show && el.classList.contains('rt-tab')) el.style.display = 'none';
    });
  }

  function renderAll() {
    renderStats();
    renderListings();
    renderBookings();
    renderChannels();
    renderVendors();
    renderVendorAssign();
    renderJobs();
    applyRoleVisibility();
    applyTab();
  }

  // ---------- Events ----------
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var tab = t.closest('[data-rt-tab]');
      if (tab) {
        activeTab = tab.getAttribute('data-rt-tab');
        try { history.replaceState(null, '', location.pathname + location.search + '#' + activeTab); } catch (err) {}
        applyTab();
        return;
      }
      var actionEl = t.closest('[data-action]');
      if (!actionEl || actionEl.tagName === 'SELECT' || actionEl.tagName === 'INPUT') return;
      var action = actionEl.getAttribute('data-action');
      var id = actionEl.getAttribute('data-id');

      if (action === 'edit-listing') { openListingForm(id); return; }
      if (action === 'add-listing') { openListingForm(null); return; }
      if (action === 'set-status') {
        var res = R.setListingStatus(id, actionEl.getAttribute('data-status'));
        if (!res.ok) flashReasons('Status not changed.', res.reasons);
        else flash('Listing ' + esc(res.listing.title) + ' is now ' + esc(res.listing.status) + '.');
        renderAll();
        return;
      }
      if (action === 'delete-listing') {
        if (!window.confirm('Delete this listing? Scheduled cleaning jobs for it will be removed. Bookings history stays.')) return;
        var del = R.deleteListing(id);
        if (!del.ok) flashReasons('Listing not deleted.', del.reasons);
        else { flash('Listing deleted.'); renderAll(); }
        return;
      }
      if (action === 'confirm-booking') {
        var c = R.confirmBooking(id);
        if (!c.ok) flashReasons('Booking not approved.', c.reasons);
        else flash('Booking ' + esc(c.booking.id) + ' approved. Checkout-day cleaning job created for ' + R.fmtDate(c.booking.checkOut) + '.');
        renderAll();
        return;
      }
      if (action === 'cancel-booking') {
        if (!window.confirm('Cancel this booking? Any scheduled cleaning job is also cancelled.')) return;
        var cb = R.cancelBooking(id, 'Cancelled by host');
        if (!cb.ok) flashReasons('Booking not cancelled.', cb.reasons);
        else flash('Booking ' + esc(cb.booking.id) + ' cancelled.');
        renderAll();
        return;
      }
      if (action === 'complete-booking') {
        var comp = R.completeBooking(id);
        if (!comp.ok) flashReasons('Booking not completed.', comp.reasons);
        else flash('Booking ' + esc(comp.booking.id) + ' marked completed.');
        renderAll();
        return;
      }
      if (action === 'save-channel') {
        var row = actionEl.closest('[data-channel-row]');
        if (!row) return;
        var lid = actionEl.getAttribute('data-listing');
        var platform = actionEl.getAttribute('data-platform');
        var out = R.syncChannel(lid, platform, {
          connected: !!(row.querySelector('.rt-ch-connected') || {}).checked,
          listingUrl: (row.querySelector('.rt-ch-url') || {}).value || '',
          icalUrl: (row.querySelector('.rt-ch-ical') || {}).value || ''
        });
        if (!out.ok) flashReasons('Channel not saved.', out.reasons);
        else flash(esc(out.message));
        renderChannels();
        return;
      }
      if (action === 'sync-all') {
        var all = R.syncAllChannels(actionEl.getAttribute('data-listing'));
        if (!all.ok) flashReasons('Sync skipped.', all.reasons);
        else flash(esc(all.message));
        renderChannels();
        return;
      }
      if (action === 'add-vendor') { openVendorForm(); return; }
      if (action === 'save-vendor') { saveVendorCard(actionEl); return; }
      if (action === 'vendor-status') {
        var sv = R.setVendorStatus(id, actionEl.getAttribute('data-status'));
        if (!sv.ok) flashReasons('Vendor status not changed.', sv.reasons);
        else flash('Vendor ' + esc(sv.vendor.name) + ' is now ' + esc(sv.vendor.status) + '.');
        renderVendors();
        renderVendorAssign();
        renderStats();
        return;
      }
    });

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'rt-booking-filter') {
        bookingFilter = t.value;
        renderBookings();
        return;
      }
      if (t.getAttribute && t.getAttribute('data-action') === 'assign-vendor') {
        var res = R.assignCleaningVendor(t.getAttribute('data-listing'), t.value);
        if (!res.ok) flashReasons('Vendor not assigned.', res.reasons);
        else flash('Cleaning vendor updated for ' + esc(res.listing.title) + '. Existing scheduled jobs keep their vendor.');
        renderListings();
        renderVendorAssign();
        return;
      }
      if (t.getAttribute && t.getAttribute('data-action') === 'job-status') {
        var out = R.setJobStatus(t.getAttribute('data-job'), t.value);
        if (!out.ok) flashReasons('Job not updated.', out.reasons);
        else flash('Job ' + esc(out.job.id) + ' is now ' + esc(out.job.status) + (out.financePosted ? '. ' + money(out.job.pay) + ' posted to the finance expense ledger.' : '.'));
        renderJobs();
        renderStats();
        return;
      }
      if (t.classList && t.classList.contains('rt-photo-input')) {
        var label = t.closest('.rt-photo-pick');
        if (label) label.classList.toggle('is-checked', t.checked);
      }
    });

    document.addEventListener('submit', function (e) {
      if (!e.target) return;
      if (e.target.id === 'rt-listing-form') { e.preventDefault(); submitListingForm(e.target); return; }
      if (e.target.id === 'rt-vendor-form') { e.preventDefault(); submitVendorForm(e.target); return; }
      if (e.target.id === 'rt-settings-form') {
        e.preventDefault();
        var fees = {};
        document.querySelectorAll('.rt-fee-input').forEach(function (inp) { fees[inp.getAttribute('data-channel')] = inp.value; });
        R.updateSettings({
          taxRate: ($('rt-set-tax') || {}).value,
          channelFees: fees,
          instantBookDefault: !!($('rt-set-instant') || {}).checked
        });
        flash('Short-term rental settings saved. New quotes and new listings use these rates.');
        renderSettings();
        return;
      }
    });
  }

  function init() {
    if (!$('rt-listings')) return;
    role = document.body.getAttribute('data-rental-role') || 'manager';
    if ($('rt-admin-title')) $('rt-admin-title').textContent = isOwner() ? 'Owner Short-Term Rental Listing Portal' : 'Manager Short-Term Rental Listing Portal';
    if ($('rt-admin-sub')) {
      $('rt-admin-sub').textContent = isOwner()
        ? 'Owner view: listing performance, revenue, channel connections and cleaning vendor setup'
        : 'Manager view: create and publish listings, approve requests, sync channels and schedule turnovers';
    }
    try {
      var hashTab = (location.hash || '').replace('#', '');
      if (['listings', 'bookings', 'channels', 'vendors', 'settings'].indexOf(hashTab) !== -1) activeTab = hashTab;
    } catch (err) {}
    bind();
    renderSettings();
    renderAll();

    var resetBtn = $('rt-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Reset all short-term rental listings, bookings, vendors and jobs to the demo data?')) return;
        R.reset();
        flash('Short-term rental demo data reset.');
        renderSettings();
        renderAll();
      });
    }
    var addBtn = $('rt-add-listing');
    if (addBtn) addBtn.addEventListener('click', function () { openListingForm(null); });
    var addVendorBtn = $('rt-add-vendor');
    if (addVendorBtn) addVendorBtn.addEventListener('click', function () { openVendorForm(); });

    document.addEventListener('pg:rentals-changed', function () { renderAll(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
