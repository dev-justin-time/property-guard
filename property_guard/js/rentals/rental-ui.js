/* PropertyGuard Short-Term Rental UI helpers
   Shared badges, listing cards, detail view and modal for rental pages. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  if (!R) return;
  var esc = R.esc;
  var money = R.money;

  function stars(rating) {
    var value = Number(rating) || 0;
    var rounded = Math.round(value);
    var html = '<span class="rt-stars" aria-hidden="true">';
    for (var i = 1; i <= 5; i++) html += '<span class="rt-star' + (i <= rounded ? ' on' : '') + '"></span>';
    return html + '</span>';
  }

  function listingStatusBadge(status) {
    if (status === 'published') return '<span class="pg-badge pg-badge-success">Published</span>';
    if (status === 'paused') return '<span class="pg-badge pg-badge-warning">Paused</span>';
    if (status === 'draft') return '<span class="pg-badge pg-badge-muted">Draft</span>';
    return '<span class="pg-badge pg-badge-muted">' + esc(status) + '</span>';
  }
  function bookingStatusBadge(status) {
    if (status === 'confirmed') return '<span class="pg-badge pg-badge-success">Confirmed</span>';
    if (status === 'pending') return '<span class="pg-badge pg-badge-warning">Pending approval</span>';
    if (status === 'completed') return '<span class="pg-badge pg-badge-gold">Completed</span>';
    if (status === 'cancelled') return '<span class="pg-badge pg-badge-danger">Cancelled</span>';
    return '<span class="pg-badge pg-badge-muted">' + esc(status) + '</span>';
  }
  function jobStatusBadge(status) {
    if (status === 'done') return '<span class="pg-badge pg-badge-success">Done</span>';
    if (status === 'in_progress') return '<span class="pg-badge pg-badge-gold">In progress</span>';
    if (status === 'scheduled') return '<span class="pg-badge pg-badge-warning">Scheduled</span>';
    if (status === 'cancelled') return '<span class="pg-badge pg-badge-danger">Cancelled</span>';
    return '<span class="pg-badge pg-badge-muted">' + esc(status) + '</span>';
  }
  function vendorStatusBadge(status) {
    if (status === 'active') return '<span class="pg-badge pg-badge-success">Active</span>';
    if (status === 'pending') return '<span class="pg-badge pg-badge-warning">Setup pending</span>';
    if (status === 'inactive') return '<span class="pg-badge pg-badge-muted">Inactive</span>';
    return '<span class="pg-badge pg-badge-muted">' + esc(status) + '</span>';
  }
  function channelBadge(channel) {
    return '<span class="pg-badge pg-badge-muted">' + esc(channel || 'Direct') + '</span>';
  }

  function photoUrl(name) { return R.photoUrl(name); }

  // Public listing card (header photo + overlaid info panel, gallery thumbs, actions).
  function listingCard(listing, opts) {
    opts = opts || {};
    var saved = R.getSaved().indexOf(listing.id) !== -1;
    var href = '?listing=' + encodeURIComponent(listing.id);
    var photos = listing.photos || [];
    var thumbs = photos.slice(0, 4).map(function (p, i) {
      return '<button type="button" data-thumb="' + esc(p) + '" data-thumb-index="' + i + '" aria-label="Show photo ' + (i + 1) + '">' +
        '<img src="' + photoUrl(p) + '" alt=""></button>';
    }).join('');
    return '<article class="rt-card" data-listing-card="' + esc(listing.id) + '">' +
      '<div class="rt-card-media">' +
        '<img class="rt-card-img" data-card-img src="' + photoUrl(photos[0]) + '" alt="' + esc(listing.title) + '">' +
        '<div class="rt-card-top">' +
          '<button type="button" class="rt-icon-btn" data-open-listing="' + esc(listing.id) + '" aria-label="Open details for ' + esc(listing.title) + '">' +
            '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span></button>' +
          '<button type="button" class="rt-icon-btn' + (saved ? ' is-saved' : '') + '" data-save="' + esc(listing.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="Save ' + esc(listing.title) + '">' +
            '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">favorite</span></button>' +
        '</div>' +
        '<div class="rt-card-overlay">' +
          '<div class="rt-card-overlay-row">' +
            '<h3 class="rt-card-title">' + esc(listing.title) + '</h3>' +
            '<span class="rt-card-price">' + money(listing.nightlyRate) + '<small> /night</small></span>' +
          '</div>' +
          '<div class="rt-card-overlay-row">' +
            '<span class="rt-rating"><small>Rating:</small>' + stars(listing.rating) +
              '<span class="rt-mark">' + (Number(listing.rating) || 0).toFixed(1) + '</span></span>' +
            '<span class="rt-rating">' + esc(listing.property) + ' • ' + esc(listing.unitId) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="rt-card-body">' +
        '<p class="rt-card-gallery-label">Gallery</p>' +
        '<div class="rt-card-thumbs">' + thumbs + '</div>' +
        '<p class="rt-card-desc">' + esc(listing.description || '') + '</p>' +
        '<div class="rt-card-actions">' +
          '<button type="button" class="rt-btn rt-btn-light" data-tour="' + esc(listing.id) + '">Live tour</button>' +
          '<button type="button" class="rt-btn rt-btn-main" data-book="' + esc(listing.id) + '">Book now</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  // Compact read-only listing card with caller-supplied actions.
  function miniCard(listing, opts) {
    opts = opts || {};
    var photos = listing.photos || [];
    return '<article class="rt-mini" data-mini-listing="' + esc(listing.id) + '">' +
      '<img src="' + photoUrl(photos[0]) + '" alt="' + esc(listing.title) + '">' +
      '<div class="rt-mini-body">' +
        '<div class="rt-row"><span class="pg-badge pg-badge-gold">' + esc(listing.unitId) + '</span>' + listingStatusBadge(listing.status) +
          '<span class="rt-spacer"></span><span class="rt-rating" style="color:#F4E4C1">' +
          '<span class="rt-star on"></span>' + (Number(listing.rating) || 0).toFixed(2) + '</span></div>' +
        '<h3 class="text-sm font-semibold">' + esc(listing.title) + '</h3>' +
        '<p class="pg-muted text-xs">' + esc(listing.property) + ' • ' + esc(listing.location || '') + '</p>' +
        '<p class="pg-muted text-xs">Sleeps ' + esc(listing.sleeps) + ' • ' + esc(listing.bedrooms) + ' bed • ' + esc(listing.baths) + ' bath • Min ' + esc(listing.minNights) + ' nights</p>' +
        '<div class="rt-row"><strong class="pg-num text-[#F4E4C1]">' + money(listing.nightlyRate) + '</strong><span class="pg-muted text-xs">/night + ' + money(listing.cleaningFee) + ' cleaning</span></div>' +
        (opts.actionsHtml ? '<div class="rt-row" style="margin-top:4px">' + opts.actionsHtml + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  // Detail body used inside modal. opts: {actionsHtml}
  function detailHtml(listing, opts) {
    opts = opts || {};
    var photos = listing.photos || [];
    var thumbs = photos.map(function (p, i) {
      return '<button type="button" data-rt-gallery-thumb="' + i + '" class="' + (i === 0 ? 'is-active' : '') + '" aria-label="Photo ' + (i + 1) + '">' +
        '<img src="' + photoUrl(p) + '" alt=""></button>';
    }).join('');
    var amenities = (listing.amenities || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('');
    var rules = (listing.houseRules || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    var permitText = listing.permit
      ? 'Registration / permit on file: ' + esc(listing.permit)
      : 'No short-term rental registration number on file. Confirm local rules before booking.';
    return '<div class="rt-detail" data-detail-listing="' + esc(listing.id) + '">' +
      '<div class="rt-gallery">' +
        '<div class="rt-gallery-main">' +
          '<img data-rt-gallery-img src="' + photoUrl(photos[0]) + '" alt="' + esc(listing.title) + '">' +
          '<span class="rt-gallery-tag" data-rt-gallery-count>1 / ' + Math.max(1, photos.length) + '</span>' +
          '<button type="button" class="rt-gallery-nav rt-prev" data-rt-gallery-prev aria-label="Previous photo">&lsaquo;</button>' +
          '<button type="button" class="rt-gallery-nav rt-next" data-rt-gallery-next aria-label="Next photo">&rsaquo;</button>' +
        '</div>' +
        '<div class="rt-gallery-thumbs">' + thumbs + '</div>' +
      '</div>' +
      '<div class="rt-detail-body">' +
        '<div class="rt-row">' + listingStatusBadge(listing.status) +
          '<span class="pg-badge pg-badge-gold">' + esc(listing.type || 'Home') + '</span>' +
          '<span class="pg-badge pg-badge-muted">' + esc(listing.property) + ' • ' + esc(listing.unitId) + '</span></div>' +
        '<h2>' + esc(listing.title) + '</h2>' +
        '<p class="rt-detail-loc">' + esc(listing.location || '') + '</p>' +
        '<div class="rt-row"><span class="rt-rating">' + stars(listing.rating) +
          '<span class="rt-mark">' + (Number(listing.rating) || 0).toFixed(2) + '</span>' +
          '<span>' + (Number(listing.reviews) || 0) + ' reviews</span></span></div>' +
        '<div class="rt-spec-row">' +
          '<span class="rt-spec">Sleeps ' + esc(listing.sleeps) + '</span>' +
          '<span class="rt-spec">' + esc(listing.bedrooms) + ' bedroom' + (Number(listing.bedrooms) === 1 ? '' : 's') + '</span>' +
          '<span class="rt-spec">' + esc(listing.baths) + ' bath</span>' +
          '<span class="rt-spec">Min ' + esc(listing.minNights) + ' nights</span>' +
          '<span class="rt-spec">' + (listing.instantBook === false ? 'Request to book' : 'Instant book') + '</span>' +
        '</div>' +
        '<h3>About this stay</h3>' +
        '<p>' + esc(listing.description || '') + '</p>' +
        '<h3>Amenities</h3>' +
        '<ul class="rt-amenity-list">' + (amenities || '<li>Self check-in</li>') + '</ul>' +
        '<h3>House rules</h3>' +
        '<ul>' + rules + '</ul>' +
        '<h3>Host &amp; compliance</h3>' +
        '<p>Hosted by ' + esc(listing.host || 'PropertyGuard') + ' • Managed by ' + esc(listing.manager || '') + '</p>' +
        '<div class="rt-note">' + permitText + '. Short-term rental rules, registration, day caps and transient occupancy tax are set by the city. Confirm current rules before you list or book. This app is a management tool, not legal or tax advice.</div>' +
        (opts.actionsHtml ? '<div class="rt-row" style="margin-top:14px">' + opts.actionsHtml + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  // ---------- Modal ----------
  var modalLastFocus = null;
  var modalOnClose = null;
  var keyBound = false;

  function openModal(opts) {
    opts = opts || {};
    var existing = document.getElementById('rt-modal-backdrop');
    if (!existing) {
      var root = document.getElementById('rt-modal-root') || document.body;
      existing = document.createElement('div');
      existing.id = 'rt-modal-backdrop';
      existing.className = 'rt-modal-backdrop';
      existing.hidden = true;
      existing.innerHTML = '<div class="rt-modal" role="dialog" aria-modal="true" tabindex="-1">' +
        '<button type="button" class="rt-modal-close" data-rt-close aria-label="Close">&times;</button>' +
        '<div class="rt-modal-content" id="rt-modal-content"></div></div>';
      root.appendChild(existing);
      existing.addEventListener('click', function (e) {
        if (e.target === existing) { closeModal(); return; }
        if (e.target.closest && e.target.closest('[data-rt-close]')) closeModal();
      });
    }
    if (!keyBound) {
      keyBound = true;
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeModal();
      });
    }
    var content = document.getElementById('rt-modal-content');
    var modal = existing.querySelector('.rt-modal');
    content.innerHTML = opts.html || '';
    modal.classList.toggle('rt-modal-narrow', opts.narrow === true);
    modal.setAttribute('aria-label', opts.title || 'Details');
    existing.hidden = false;
    modalLastFocus = document.activeElement;
    try { modal.focus(); } catch (e) {}
    if (typeof opts.onOpen === 'function') opts.onOpen(existing);
    return existing;
  }

  function closeModal() {
    var existing = document.getElementById('rt-modal-backdrop');
    if (existing) existing.hidden = true;
    var content = document.getElementById('rt-modal-content');
    if (content) content.innerHTML = '';
    if (typeof modalOnClose === 'function') {
      try { modalOnClose(); } catch (e) {}
    }
    if (modalLastFocus && modalLastFocus.focus) {
      try { modalLastFocus.focus(); } catch (e) {}
    }
  }

  function setOnClose(fn) { modalOnClose = fn; }

  PG.rentalUI = {
    stars: stars,
    listingStatusBadge: listingStatusBadge,
    bookingStatusBadge: bookingStatusBadge,
    jobStatusBadge: jobStatusBadge,
    vendorStatusBadge: vendorStatusBadge,
    channelBadge: channelBadge,
    photoUrl: photoUrl,
    listingCard: listingCard,
    miniCard: miniCard,
    detailHtml: detailHtml,
    openModal: openModal,
    closeModal: closeModal,
    setOnClose: setOnClose
  };
})();
