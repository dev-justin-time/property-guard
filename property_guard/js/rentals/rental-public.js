/* PropertyGuard Public Short-Term Rental Marketplace
   Search, filter, listing detail, live photo tour and direct booking. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var R = PG.rentals;
  var UI = PG.rentalUI;
  if (!R || !UI) return;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return R.esc(s); }

  var state = { q: '', property: 'all', guests: '', checkIn: '', checkOut: '', sort: 'recommended', saved: false };
  var currentListing = null;
  var galleryIndex = 0;
  var tourTimer = null;
  var tourRunning = false;
  var deepLinkId = null;

  function readParams() {
    try {
      var p = new URLSearchParams(location.search || '');
      if (p.get('q')) state.q = p.get('q');
      if (p.get('checkin')) state.checkIn = p.get('checkin');
      if (p.get('checkout')) state.checkOut = p.get('checkout');
      if (p.get('guests')) state.guests = p.get('guests');
      if (p.get('property')) state.property = p.get('property');
      if (p.get('sort')) state.sort = p.get('sort');
      var listing = p.get('listing');
      if (listing) deepLinkId = listing;
    } catch (e) {}
    if (R.PROPERTIES.indexOf(state.property) === -1 && state.property !== 'all') state.property = 'all';
  }

  function syncControls() {
    if ($('rt-q')) $('rt-q').value = state.q;
    if ($('rt-checkin')) $('rt-checkin').value = state.checkIn;
    if ($('rt-checkout')) $('rt-checkout').value = state.checkOut;
    if ($('rt-guests')) $('rt-guests').value = state.guests;
    if ($('rt-sort')) $('rt-sort').value = state.sort;
  }

  function heroStats() {
    var el = $('rt-hero-stats');
    if (!el) return;
    var published = R.publishedListings();
    var rated = published.filter(function (l) { return Number(l.rating) > 0; });
    var avg = rated.length ? rated.reduce(function (s, l) { return s + Number(l.rating); }, 0) / rated.length : 0;
    var props = {};
    published.forEach(function (l) { props[l.property] = true; });
    el.innerHTML =
      '<div><strong>' + published.length + '</strong>Stays open now</div>' +
      '<div><strong>' + avg.toFixed(2) + ' ★</strong>Average guest rating</div>' +
      '<div><strong>' + Object.keys(props).length + '</strong>Neighborhoods</div>' +
      '<div><strong>Direct</strong>No platform markup on this site</div>';
  }

  function renderChips() {
    var el = $('rt-property-chips');
    if (!el) return;
    var published = R.publishedListings();
    var counts = {};
    published.forEach(function (l) { counts[l.property] = (counts[l.property] || 0) + 1; });
    var saved = R.getSaved();
    var html = '<button type="button" class="rt-chip' + (state.property === 'all' ? ' is-active' : '') + '" data-property="all">All stays (' + published.length + ')</button>';
    html += R.PROPERTIES.filter(function (p) { return counts[p]; }).map(function (p) {
      return '<button type="button" class="rt-chip' + (state.property === p ? ' is-active' : '') + '" data-property="' + esc(p) + '">' + esc(p) + ' (' + counts[p] + ')</button>';
    }).join('');
    html += '<button type="button" class="rt-chip rt-chip-save' + (state.saved ? ' is-active' : '') + '" data-saved-toggle="1" aria-pressed="' + (state.saved ? 'true' : 'false') + '">Saved (' + saved.length + ')</button>';
    el.innerHTML = html;
  }

  function renderGrid() {
    var grid = $('rt-grid');
    var empty = $('rt-empty');
    var count = $('rt-results-count');
    if (!grid) return;
    var list = R.searchListings({
      q: state.q, property: state.property, guests: state.guests,
      checkIn: state.checkIn, checkOut: state.checkOut, sort: state.sort, saved: state.saved
    });
    grid.innerHTML = list.map(function (l) { return UI.listingCard(l); }).join('');
    var bits = [];
    bits.push(list.length + ' stay' + (list.length === 1 ? '' : 's'));
    if (state.property !== 'all') bits.push('in ' + state.property);
    if (state.guests) bits.push('for ' + state.guests + ' guest' + (String(state.guests) === '1' ? '' : 's'));
    if (state.checkIn && state.checkOut) bits.push('for ' + R.fmtDateShort(state.checkIn) + ' – ' + R.fmtDateShort(state.checkOut));
    if (state.saved) bits.push('saved only');
    if (count) count.textContent = bits.join(' • ') + '. Published homes only.';
    if (empty) {
      empty.hidden = list.length !== 0;
      var emptyText = $('rt-empty-text');
      if (emptyText) {
        emptyText.textContent = state.saved
          ? 'You have no saved stays yet. Tap the heart on any stay to save it.'
          : 'Change the dates, guest count or filters and try again.';
      }
    }
  }

  function renderAll() {
    renderChips();
    renderGrid();
    heroStats();
  }

  // ---------- Gallery + live tour ----------
  function stopTour() {
    if (tourTimer) { clearInterval(tourTimer); tourTimer = null; }
    tourRunning = false;
    var btn = $('rt-tour-btn');
    if (btn) btn.textContent = 'Live tour';
  }
  function startTour() {
    if (!currentListing) return;
    var photos = currentListing.photos || [];
    if (photos.length < 2) return;
    stopTour();
    tourRunning = true;
    var btn = $('rt-tour-btn');
    if (btn) btn.textContent = 'Stop tour';
    tourTimer = setInterval(function () {
      var list = (currentListing && currentListing.photos) || [];
      if (!list.length) return;
      galleryIndex = (galleryIndex + 1) % list.length;
      updateGallery();
    }, 2200);
  }
  function updateGallery() {
    if (!currentListing) return;
    var photos = currentListing.photos || [];
    if (!photos.length) return;
    galleryIndex = (galleryIndex + photos.length) % photos.length;
    var root = document.querySelector('.rt-detail');
    if (!root) return;
    var img = root.querySelector('[data-rt-gallery-img]');
    if (img) img.src = R.photoUrl(photos[galleryIndex]);
    var count = root.querySelector('[data-rt-gallery-count]');
    if (count) count.textContent = (galleryIndex + 1) + ' / ' + photos.length;
    root.querySelectorAll('[data-rt-gallery-thumb]').forEach(function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-rt-gallery-thumb')) === galleryIndex);
    });
  }

  // ---------- Booking panel ----------
  function bookingPanelHtml(listing) {
    var today = R.todayISO();
    var checkIn = state.checkIn && state.checkIn >= today ? state.checkIn : R.addDays(today, 1);
    var checkOut = state.checkOut && state.checkOut > checkIn ? state.checkOut : R.addDays(checkIn, Math.max(2, Number(listing.minNights) || 2));
    var guests = parseInt(state.guests, 10) || Math.min(2, Number(listing.sleeps) || 1);
    if (guests > listing.sleeps) guests = listing.sleeps;
    var guestOptions = '';
    for (var g = 1; g <= Math.max(1, Number(listing.sleeps) || 1); g++) {
      guestOptions += '<option value="' + g + '"' + (g === guests ? ' selected' : '') + '>' + g + ' guest' + (g === 1 ? '' : 's') + '</option>';
    }
    var cta = listing.instantBook === false ? 'Request to book' : 'Book now';
    return '<div class="rt-book-panel">' +
      '<div class="rt-row"><div class="rt-book-price"><strong>' + R.money(listing.nightlyRate) + '</strong><span>/night</span></div>' +
        '<span class="rt-spacer"></span>' +
        '<button type="button" class="rt-btn rt-btn-outline rt-btn-sm" id="rt-tour-btn">Live tour</button></div>' +
      '<p class="rt-hint">' + esc(listing.property) + ' • Unit ' + esc(listing.unitId) + ' • Min ' + esc(listing.minNights) + ' night' + (Number(listing.minNights) === 1 ? '' : 's') + '</p>' +
      '<div id="rt-booking-slot">' +
        '<form id="rt-booking-form" class="flex flex-col gap-2.5" novalidate>' +
          '<div class="rt-form-row">' +
            '<div><label class="pg-label" for="rt-book-checkin">Check-in</label><input id="rt-book-checkin" class="pg-input" type="date" min="' + today + '" value="' + checkIn + '"></div>' +
            '<div><label class="pg-label" for="rt-book-checkout">Check-out</label><input id="rt-book-checkout" class="pg-input" type="date" min="' + R.addDays(today, 1) + '" value="' + checkOut + '"></div>' +
          '</div>' +
          '<div class="rt-form-row">' +
            '<div><label class="pg-label" for="rt-book-guests">Guests</label><select id="rt-book-guests" class="pg-select">' + guestOptions + '</select></div>' +
            '<div><label class="pg-label" for="rt-book-name">Full name</label><input id="rt-book-name" class="pg-input" type="text" autocomplete="name" placeholder="First and last name"></div>' +
          '</div>' +
          '<div class="rt-form-row">' +
            '<div><label class="pg-label" for="rt-book-email">Email</label><input id="rt-book-email" class="pg-input" type="email" autocomplete="email" placeholder="you@example.com"></div>' +
            '<div><label class="pg-label" for="rt-book-phone">Phone (optional)</label><input id="rt-book-phone" class="pg-input" type="tel" autocomplete="tel" placeholder="(310) 555-0100"></div>' +
          '</div>' +
          '<div><label class="pg-label" for="rt-book-notes">Message to host (optional)</label><textarea id="rt-book-notes" class="pg-textarea" rows="2" placeholder="Arrival time, questions, accessibility needs"></textarea></div>' +
          '<div id="rt-availability" aria-live="polite"></div>' +
          '<div class="rt-quote" id="rt-quote"></div>' +
          '<div id="rt-booking-result" aria-live="polite"></div>' +
          '<button type="submit" class="rt-btn rt-btn-main" id="rt-book-submit">' + cta + '</button>' +
          '<p class="rt-hint">' + (listing.instantBook === false
            ? 'This host reviews each request before it is confirmed.'
            : 'Instant book confirms at once, then schedules the checkout-day cleaning job.') +
            ' No card is charged on this demo page.</p>' +
        '</form>' +
      '</div>' +
      '<p class="rt-hint">Tax is shown as a separate line at the local transient occupancy tax rate on file. Confirm current rules with the city before you book. This is not legal or tax advice.</p>' +
    '</div>';
  }

  function quoteHtml(listing) {
    var ci = ($('rt-book-checkin') || {}).value || '';
    var co = ($('rt-book-checkout') || {}).value || '';
    var guests = ($('rt-book-guests') || {}).value || '1';
    var q = R.quote(listing.id, ci, co, guests, 'Direct');
    var html = '';
    html += '<div class="rt-quote-row"><span>' + R.money(listing.nightlyRate) + ' × ' + q.nights + ' night' + (q.nights === 1 ? '' : 's') + '</span><span class="pg-num">' + R.money(q.subtotal) + '</span></div>';
    html += '<div class="rt-quote-row"><span>Cleaning fee</span><span class="pg-num">' + R.money(q.cleaningFee) + '</span></div>';
    html += '<div class="rt-quote-row"><span>Transient occupancy tax (' + q.taxRate + '%)</span><span class="pg-num">' + R.money(q.tax) + '</span></div>';
    html += '<div class="rt-quote-row rt-total"><span>Total</span><span class="pg-num">' + R.money(q.total) + '</span></div>';
    if (q.errors.length) {
      html += '<p class="rt-hint" style="color:#FDE68A">' + q.errors.map(esc).join(' ') + '</p>';
    }
    var quoteEl = $('rt-quote');
    if (quoteEl) quoteEl.innerHTML = html;
    var av = $('rt-availability');
    if (av) {
      if (ci && co && !R.nightsBetween(ci, co)) {
        av.innerHTML = '<div class="pg-result-blocked">Check-out must be after check-in.</div>';
      } else if (ci && co) {
        var check = R.availability(listing.id, ci, co);
        av.innerHTML = check.ok
          ? '<div class="pg-result-ok">Dates available.</div>'
          : '<div class="pg-result-blocked">Not available: ' + check.reasons.map(esc).join(' ') + '</div>';
      } else {
        av.innerHTML = '';
      }
    }
  }

  function submitBooking() {
    if (!currentListing) return;
    var resultEl = $('rt-booking-result');
    var payload = {
      listingId: currentListing.id,
      checkIn: ($('rt-book-checkin') || {}).value || '',
      checkOut: ($('rt-book-checkout') || {}).value || '',
      guests: ($('rt-book-guests') || {}).value || '',
      guestName: ($('rt-book-name') || {}).value || '',
      guestEmail: ($('rt-book-email') || {}).value || '',
      guestPhone: ($('rt-book-phone') || {}).value || '',
      notes: ($('rt-book-notes') || {}).value || '',
      channel: 'Direct'
    };
    var res = R.createBooking(payload);
    if (!res.ok) {
      if (resultEl) resultEl.innerHTML = '<div class="pg-result-blocked"><strong>Booking not created.</strong><ul>' +
        res.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
      quoteHtml(currentListing);
      return;
    }
    var b = res.booking;
    stopTour();
    var slot = $('rt-booking-slot');
    if (slot) {
      slot.innerHTML = '<div class="pg-result-ok"><strong>' + (b.status === 'confirmed' ? 'Booking confirmed.' : 'Request sent to the host.') + '</strong><br>' +
        'Booking <strong>' + esc(b.id) + '</strong> • ' + esc(b.listingTitle) + '<br>' +
        R.fmtDate(b.checkIn) + ' → ' + R.fmtDate(b.checkOut) + ' • ' + b.nights + ' night' + (b.nights === 1 ? '' : 's') + ' • ' + b.guests + ' guest' + (b.guests === 1 ? '' : 's') + '<br>' +
        'Total: <strong>' + R.money(b.total) + '</strong> (includes ' + R.money(b.tax) + ' tax and ' + R.money(b.cleaningFee) + ' cleaning)<br>' +
        (b.status === 'confirmed'
          ? 'A checkout-day cleaning job is now on the host schedule.'
          : 'The host or manager will approve or decline the request in the listing portal.') +
        '</div>' +
        '<div class="rt-row" style="margin-top:10px"><button type="button" class="rt-btn rt-btn-outline rt-btn-sm" data-rt-close>Close</button>' +
        '<a class="rt-btn rt-btn-outline rt-btn-sm" href="?listing=' + encodeURIComponent(currentListing.id) + '">Stay info</a></div>';
    }
    renderAll();
    updateGallery();
  }

  // ---------- Detail modal ----------
  function openDetail(id, mode) {
    var listing = R.listingById(id);
    if (!listing) return;
    currentListing = listing;
    galleryIndex = 0;
    stopTour();
    var html = '<div class="rt-detail-grid">' +
      '<div>' + UI.detailHtml(listing) + '</div>' +
      bookingPanelHtml(listing) +
      '</div>';
    UI.openModal({ title: listing.title, html: html });
    quoteHtml(listing);
    if (mode === 'tour') startTour();
  }

  // ---------- Events ----------
  function bind() {
    var form = $('rt-search-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        state.q = ($('rt-q') || {}).value || '';
        state.checkIn = ($('rt-checkin') || {}).value || '';
        state.checkOut = ($('rt-checkout') || {}).value || '';
        state.guests = ($('rt-guests') || {}).value || '';
        if (state.checkIn && state.checkOut && R.nightsBetween(state.checkIn, state.checkOut) <= 0) {
          state.checkOut = '';
          if ($('rt-checkout')) $('rt-checkout').value = '';
        }
        renderAll();
        var section = document.querySelector('.rt-section');
        if (section && section.scrollIntoView) section.scrollIntoView({ block: 'start' });
      });
    }
    if ($('rt-sort')) {
      $('rt-sort').addEventListener('change', function () {
        state.sort = this.value;
        renderGrid();
      });
    }
    if ($('rt-guests')) {
      $('rt-guests').addEventListener('change', function () {
        state.guests = this.value;
        renderAll();
      });
    }
    if ($('rt-clear-filters')) {
      $('rt-clear-filters').addEventListener('click', function () {
        state = { q: '', property: 'all', guests: '', checkIn: '', checkOut: '', sort: 'recommended', saved: false };
        syncControls();
        renderAll();
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var propBtn = t.closest('[data-property]');
      if (propBtn && propBtn.closest('#rt-property-chips')) {
        state.property = propBtn.getAttribute('data-property');
        if (state.property === 'all') state.saved = false;
        renderChips();
        renderGrid();
        return;
      }
      var savedToggle = t.closest('[data-saved-toggle]');
      if (savedToggle) {
        state.saved = !state.saved;
        renderChips();
        renderGrid();
        return;
      }
      var saveBtn = t.closest('[data-save]');
      if (saveBtn) {
        var sid = saveBtn.getAttribute('data-save');
        var on = R.toggleSaved(sid);
        saveBtn.classList.toggle('is-saved', on);
        saveBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var chips = $('rt-property-chips');
        if (chips) renderChips();
        if (state.saved) renderGrid();
        return;
      }
      var thumb = t.closest('[data-thumb]');
      if (thumb) {
        var card = thumb.closest('[data-listing-card]');
        var img = card ? card.querySelector('[data-card-img]') : null;
        if (img) img.src = R.photoUrl(thumb.getAttribute('data-thumb'));
        return;
      }
      var openBtn = t.closest('[data-open-listing]');
      if (openBtn) { openDetail(openBtn.getAttribute('data-open-listing')); return; }
      var bookBtn = t.closest('[data-book]');
      if (bookBtn) { openDetail(bookBtn.getAttribute('data-book')); return; }
      var tourBtn = t.closest('[data-tour]');
      if (tourBtn) {
        if (tourBtn.closest('.rt-card')) {
          var id = tourBtn.getAttribute('data-tour');
          openDetail(id, 'tour');
          return;
        }
      }

      // Gallery controls inside the modal
      if (t.closest('[data-rt-gallery-prev]')) { stopTour(); galleryIndex -= 1; updateGallery(); return; }
      if (t.closest('[data-rt-gallery-next]')) { stopTour(); galleryIndex += 1; updateGallery(); return; }
      var gthumb = t.closest('[data-rt-gallery-thumb]');
      if (gthumb) { stopTour(); galleryIndex = Number(gthumb.getAttribute('data-rt-gallery-thumb')) || 0; updateGallery(); return; }
      if (t.closest('#rt-tour-btn')) {
        if (tourRunning) stopTour(); else startTour();
        return;
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && /^rt-book-(checkin|checkout|guests)$/.test(e.target.id || '') && currentListing) quoteHtml(currentListing);
    });
    document.addEventListener('change', function (e) {
      if (e.target && /^rt-book-(checkin|checkout|guests)$/.test(e.target.id || '') && currentListing) quoteHtml(currentListing);
    });

    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'rt-booking-form') {
        e.preventDefault();
        submitBooking();
      }
    });

    UI.setOnClose(function () {
      stopTour();
      currentListing = null;
    });
  }

  function populateGuests() {
    var sel = $('rt-guests');
    if (!sel) return;
    var html = '<option value="">Any guests</option>';
    for (var i = 1; i <= 6; i++) html += '<option value="' + i + '">' + i + ' guest' + (i === 1 ? '' : 's') + '</option>';
    sel.innerHTML = html;
  }

  function init() {
    if (!$('rt-grid')) return;
    readParams();
    populateGuests();
    syncControls();
    var today = R.todayISO();
    if ($('rt-checkin')) $('rt-checkin').min = today;
    if ($('rt-checkout')) $('rt-checkout').min = R.addDays(today, 1);
    bind();
    renderAll();
    if (deepLinkId) {
      if (R.listingById(deepLinkId)) openDetail(deepLinkId);
      else deepLinkId = null;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
