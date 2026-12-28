/* PropertyGuard Short-Term Rental Core
   Listings, bookings, channels, cleaning vendors and turnover jobs.
   Plain IIFE, no modules (file:// safe). Data persists in localStorage.
   Channel connections and sync are local demo records, not live API calls. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var STORE_KEY = 'pg_rentals_v1';
  var SAVED_KEY = 'pg_rental_saved_v1';
  var SCHEMA_VERSION = 1;

  var PLATFORMS = ['Airbnb', 'VRBO', 'Booking.com'];
  var CHANNELS = ['Direct', 'Airbnb', 'VRBO', 'Booking.com', 'Tenant'];
  var LISTING_STATUSES = ['published', 'draft', 'paused'];
  var BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];
  var JOB_STATUSES = ['scheduled', 'in_progress', 'done', 'cancelled'];
  var VENDOR_STATUSES = ['pending', 'active', 'inactive'];
  var PROPERTIES = ['Marina Point Lofts', 'Harbor View Villas', 'Pacific Pier Residences', 'Sunset Apartments'];
  var PHOTO_FILES = ['pool-courtyard.jpg', 'living-room.jpg', 'kitchen-interior.jpg', 'patio-exterior.jpg', 'property-exterior.jpg'];
  var AMENITIES = ['Pool', 'Fast Wi-Fi', 'Kitchen', 'Washer & dryer', 'Air conditioning', 'Self check-in', 'Free parking', 'Workspace', 'Patio', 'Pet friendly', 'Smart TV'];
  var SETUP_ITEMS = [
    { key: 'coi', label: 'Certificate of insurance (COI) on file', required: true },
    { key: 'w9', label: 'W-9 on file', required: true },
    { key: 'backgroundCheck', label: 'Background check complete', required: true },
    { key: 'agreement', label: 'Cleaning service agreement signed', required: true },
    { key: 'directDeposit', label: 'Direct deposit (payout) set up', required: true },
    { key: 'supplies', label: 'Brings own supplies', required: false }
  ];
  var DEFAULT_SETTINGS = {
    taxRate: 12,
    channelFees: { Direct: 0, Airbnb: 3, VRBO: 5, 'Booking.com': 15, Tenant: 0 },
    instantBookDefault: true
  };

  // ---------- Helpers ----------
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,%]/g, '')); return isNaN(n) ? 0 : n; }
  function money(n) { return '$' + round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function money0(n) { return '$' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }
  function parseDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function dateISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayISO() { return dateISO(new Date()); }
  function addDays(iso, n) {
    var d = parseDate(iso) || new Date();
    d.setDate(d.getDate() + Number(n || 0));
    return dateISO(d);
  }
  function nightsBetween(a, b) {
    var da = parseDate(a), db = parseDate(b);
    if (!da || !db) return 0;
    return Math.round((db.getTime() - da.getTime()) / 86400000);
  }
  function fmtDate(iso) {
    var d = parseDate(iso);
    if (!d) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function fmtDateShort(iso) {
    var d = parseDate(iso);
    if (!d) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  function monthKey(iso) { return String(iso || '').slice(0, 7); }
  function currentMonthKey() { return monthKey(todayISO()); }

  function imageBase() {
    var p = (typeof location !== 'undefined' && location.pathname ? location.pathname : '').replace(/\\/g, '/');
    var idx = p.indexOf('/portal/');
    if (idx !== -1) {
      var rest = p.slice(idx + '/portal/'.length);
      var depth = rest.split('/').length - 1;
      var prefix = '';
      for (var i = 0; i < depth; i++) prefix += '../';
      return prefix + 'assets/images/';
    }
    return 'portal/assets/images/';
  }
  function photoUrl(name) {
    var file = PHOTO_FILES.indexOf(name) !== -1 ? name : PHOTO_FILES[0];
    return imageBase() + file;
  }

  // ---------- Seed data ----------
  function seedChannels(id, connected, today) {
    var hosts = { 'Airbnb': 'https://www.airbnb.com/rooms/demo-', 'VRBO': 'https://www.vrbo.com/demo-', 'Booking.com': 'https://www.booking.com/hotel/demo-' };
    var ical = { 'Airbnb': 'webcal://airbnb.example/ical/', 'VRBO': 'webcal://vrbo.example/ical/', 'Booking.com': 'webcal://booking.example/ical/' };
    return PLATFORMS.map(function (p) {
      var on = connected.indexOf(p) !== -1;
      return {
        platform: p, connected: on,
        listingUrl: on ? hosts[p] + id : '',
        icalUrl: on ? ical[p] + id + '.ics' : '',
        lastSync: on ? today : '',
        status: on ? 'synced' : 'disconnected'
      };
    });
  }

  function nightsAndQuote(listing, checkIn, checkOut, guests, channel, settings) {
    settings = settings || DEFAULT_SETTINGS;
    var errors = [];
    var ci = parseDate(checkIn), co = parseDate(checkOut);
    var nights = nightsBetween(checkIn, checkOut);
    if (!ci) errors.push('Choose a check-in date.');
    if (!co) errors.push('Choose a check-out date.');
    if (ci && co && nights <= 0) errors.push('Check-out must be after check-in.');
    else if (nights > 0 && nights < Number(listing.minNights || 1)) errors.push('Minimum stay is ' + (listing.minNights || 1) + ' nights.');
    var g = parseInt(guests, 10) || 0;
    if (!(g >= 1)) errors.push('Guests must be 1 or more.');
    else if (g > Number(listing.sleeps || 1)) errors.push('This home sleeps up to ' + (listing.sleeps || 1) + ' guests.');
    var n = nights > 0 ? nights : 0;
    var subtotal = round2(Number(listing.nightlyRate || 0) * n);
    var cleaningFee = round2(Number(listing.cleaningFee || 0));
    var taxRate = Number(settings.taxRate) || 0;
    var tax = round2(subtotal * taxRate / 100);
    var fees = settings.channelFees || DEFAULT_SETTINGS.channelFees;
    var pct = Number(fees[channel || 'Direct'] || 0);
    var channelFee = round2(subtotal * pct / 100);
    var total = round2(subtotal + cleaningFee + tax);
    var hostPayout = round2(subtotal + cleaningFee - channelFee);
    return {
      nights: n, subtotal: subtotal, cleaningFee: cleaningFee, taxRate: taxRate, tax: tax,
      channel: channel || 'Direct', channelFeePct: pct, channelFee: channelFee,
      total: total, hostPayout: hostPayout, errors: errors
    };
  }

  function seedState() {
    var today = todayISO();
    function d(n) { return addDays(today, n); }

    var listings = [
      {
        id: 'ST-001', title: 'Sunset Loft — Rooftop Pool & City View', unitId: 'A-301', property: 'Sunset Apartments',
        location: '1234 Sunset Blvd, Los Angeles, CA', type: 'Loft', bedrooms: 2, baths: 1, sleeps: 4,
        nightlyRate: 189, cleaningFee: 75, minNights: 2, rating: 4.93, reviews: 86,
        instantBook: true, status: 'published', permit: 'HS-LA-2026-0418', maxDaysPerYear: 120,
        description: 'Bright top-floor loft with a private balcony, full kitchen, fast Wi-Fi and access to the courtyard pool. Two blocks from the Metro and a short ride to downtown LA.',
        amenities: ['Pool', 'Fast Wi-Fi', 'Kitchen', 'Washer & dryer', 'Air conditioning', 'Self check-in', 'Free parking', 'Workspace'],
        houseRules: ['Quiet hours 10 PM – 8 AM', 'No parties or events', 'Max 4 guests', 'No smoking'],
        photos: ['pool-courtyard.jpg', 'living-room.jpg', 'kitchen-interior.jpg', 'patio-exterior.jpg'],
        host: 'Rose Robles', manager: 'Rose Robles', owner: 'Alex Rivera', cleaningVendorId: 'CV-001',
        channels: seedChannels('st-001', ['Airbnb', 'VRBO'], today), blocks: []
      },
      {
        id: 'ST-002', title: 'Harbor View Studio — Walk to the Water', unitId: 'A-107', property: 'Harbor View Villas',
        location: '2400 Harbor View Dr, Los Angeles, CA', type: 'Studio', bedrooms: 1, baths: 1, sleeps: 2,
        nightlyRate: 142, cleaningFee: 55, minNights: 2, rating: 4.87, reviews: 54,
        instantBook: true, status: 'published', permit: 'HS-LA-2026-0421', maxDaysPerYear: 120,
        description: 'Compact studio with a queen bed, kitchenette and a sunny patio. Steps from the waterfront path, cafes and the Saturday farmers market.',
        amenities: ['Fast Wi-Fi', 'Kitchen', 'Air conditioning', 'Self check-in', 'Smart TV', 'Patio'],
        houseRules: ['Quiet hours 10 PM – 8 AM', 'Max 2 guests', 'No smoking', 'No pets'],
        photos: ['living-room.jpg', 'kitchen-interior.jpg', 'patio-exterior.jpg'],
        host: 'Rose Robles', manager: 'Rose Robles', owner: 'Alex Rivera', cleaningVendorId: 'CV-002',
        channels: seedChannels('st-002', ['Airbnb'], today), blocks: []
      },
      {
        id: 'ST-003', title: 'Marina Point Two-Bedroom with Patio', unitId: 'B-203', property: 'Marina Point Lofts',
        location: '88 Marina Point Way, Los Angeles, CA', type: 'Apartment', bedrooms: 2, baths: 2, sleeps: 5,
        nightlyRate: 245, cleaningFee: 95, minNights: 3, rating: 4.96, reviews: 112,
        instantBook: false, status: 'published', permit: 'HS-LA-2026-0440', maxDaysPerYear: 120,
        description: 'Spacious two-bedroom home with a full dining table, two bathrooms and a large patio. Great for families and small work groups. Requests are reviewed by the host.',
        amenities: ['Pool', 'Fast Wi-Fi', 'Kitchen', 'Washer & dryer', 'Air conditioning', 'Free parking', 'Workspace', 'Patio'],
        houseRules: ['Quiet hours 10 PM – 8 AM', 'No parties or events', 'Max 5 guests', 'No smoking'],
        photos: ['property-exterior.jpg', 'living-room.jpg', 'kitchen-interior.jpg', 'pool-courtyard.jpg'],
        host: 'Alex Rivera', manager: 'Rose Robles', owner: 'Alex Rivera', cleaningVendorId: 'CV-001',
        channels: seedChannels('st-003', ['Airbnb', 'VRBO', 'Booking.com'], today), blocks: []
      },
      {
        id: 'ST-004', title: 'Pacific Pier Garden Cottage', unitId: 'W-102', property: 'Pacific Pier Residences',
        location: '310 Pacific Pier Ave, Los Angeles, CA', type: 'Cottage', bedrooms: 1, baths: 1, sleeps: 3,
        nightlyRate: 210, cleaningFee: 80, minNights: 2, rating: 4.9, reviews: 41,
        instantBook: true, status: 'published', permit: 'HS-LA-2026-0463', maxDaysPerYear: 120,
        description: 'Private cottage with a garden gate, outdoor table and full kitchen. Quiet street near the pier, bike path and neighborhood bakery.',
        amenities: ['Fast Wi-Fi', 'Kitchen', 'Air conditioning', 'Self check-in', 'Free parking', 'Patio', 'Pet friendly'],
        houseRules: ['Quiet hours 10 PM – 8 AM', 'Pets allowed with approval', 'Max 3 guests', 'No smoking'],
        photos: ['patio-exterior.jpg', 'living-room.jpg', 'kitchen-interior.jpg'],
        host: 'Alex Rivera', manager: 'Rose Robles', owner: 'Alex Rivera', cleaningVendorId: 'CV-003',
        channels: seedChannels('st-004', ['VRBO'], today), blocks: [{ id: 'BL-SEED-1', from: d(18), to: d(21), reason: 'Owner stay', source: 'Owner', createdAt: today }]
      },
      {
        id: 'ST-005', title: 'Harbor View Executive Suite', unitId: 'B-208', property: 'Harbor View Villas',
        location: '2400 Harbor View Dr, Los Angeles, CA', type: 'Apartment', bedrooms: 1, baths: 1, sleeps: 2,
        nightlyRate: 175, cleaningFee: 65, minNights: 2, rating: 4.78, reviews: 23,
        instantBook: true, status: 'paused', permit: '', maxDaysPerYear: 120,
        description: 'One-bedroom suite with a dedicated desk and fast Wi-Fi. Listing is paused while the registration and permit are updated.',
        amenities: ['Fast Wi-Fi', 'Kitchen', 'Air conditioning', 'Workspace', 'Smart TV'],
        houseRules: ['Quiet hours 10 PM – 8 AM', 'Max 2 guests', 'No smoking'],
        photos: ['living-room.jpg', 'kitchen-interior.jpg'],
        host: 'Rose Robles', manager: 'Rose Robles', owner: 'Alex Rivera', cleaningVendorId: '',
        channels: seedChannels('st-005', [], today), blocks: []
      }
    ];

    function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0] || null; }

    var vendors = [
      {
        id: 'CV-001', name: 'Bright & Tidy Turnovers', contactName: 'Ana Gutierrez', email: 'ana@brightandtidy.example', phone: '(310) 555-0142',
        serviceAreas: ['Sunset Apartments', 'Marina Point Lofts'], ratePerTurnover: 65, deepCleanRate: 140,
        suppliesIncluded: true, linensIncluded: true, status: 'active', availability: '7 days', responseHours: 2,
        notes: 'Laundry on site. Sends photo report after every turnover.', bankName: 'Canyon Credit Union', acctLast4: '4821',
        setup: { coi: true, coiExpires: d(210), w9: true, backgroundCheck: true, agreement: true, directDeposit: true, supplies: true },
        createdAt: d(-120)
      },
      {
        id: 'CV-002', name: 'Coastal Clean Co.', contactName: 'Marcus Lee', email: 'marcus@coastalclean.example', phone: '(310) 555-0188',
        serviceAreas: ['Harbor View Villas', 'Pacific Pier Residences'], ratePerTurnover: 75, deepCleanRate: 160,
        suppliesIncluded: true, linensIncluded: false, status: 'pending', availability: 'Mon–Sat', responseHours: 4,
        notes: 'Awaiting background check and payout setup.', bankName: '', acctLast4: '',
        setup: { coi: true, coiExpires: d(150), w9: true, backgroundCheck: false, agreement: true, directDeposit: false, supplies: true },
        createdAt: d(-20)
      },
      {
        id: 'CV-003', name: 'Dawn Patrol Cleaning', contactName: 'Priya Nair', email: 'priya@dawnpatrol.example', phone: '(310) 555-0175',
        serviceAreas: ['Pacific Pier Residences', 'Harbor View Villas', 'Sunset Apartments'], ratePerTurnover: 70, deepCleanRate: 150,
        suppliesIncluded: false, linensIncluded: true, status: 'active', availability: 'Daily, before 3 PM', responseHours: 3,
        notes: 'Early checkout specialist. Guest-ready photos included.', bankName: 'Pacific First Bank', acctLast4: '9037',
        setup: { coi: true, coiExpires: d(300), w9: true, backgroundCheck: true, agreement: true, directDeposit: true, supplies: false },
        createdAt: d(-75)
      }
    ];

    function mkBooking(id, listingId, offsetIn, nights, guests, name, email, channel, status, createdOffset, notes) {
      var listing = byId(listings, listingId);
      var checkIn = d(offsetIn);
      var checkOut = addDays(checkIn, nights);
      var q = nightsAndQuote(listing, checkIn, checkOut, guests, channel, DEFAULT_SETTINGS);
      return {
        id: id, listingId: listing.id, listingTitle: listing.title, unitId: listing.unitId, property: listing.property,
        guestName: name, guestEmail: email, guestPhone: '',
        nights: q.nights, guests: parseInt(guests, 10), checkIn: checkIn, checkOut: checkOut,
        nightlyRate: listing.nightlyRate, subtotal: q.subtotal, cleaningFee: q.cleaningFee,
        taxRate: q.taxRate, tax: q.tax, channel: channel, channelFeePct: q.channelFeePct, channelFee: q.channelFee,
        total: q.total, hostPayout: q.hostPayout, status: status, createdAt: d(createdOffset),
        notes: notes || '', source: channel === 'Tenant' ? 'tenant' : (channel === 'Direct' ? 'public' : 'channel')
      };
    }

    var bookings = [
      mkBooking('BK-1001', 'ST-001', 3, 4, 3, 'Jordan Shah', 'jordan.shah@example.com', 'Airbnb', 'confirmed', -6, 'Late arrival, self check-in.'),
      mkBooking('BK-1002', 'ST-003', 1, 5, 4, 'Camila Ortega', 'camila.ortega@example.com', 'VRBO', 'confirmed', -9, 'Traveling with two children.'),
      mkBooking('BK-1003', 'ST-002', 9, 2, 2, 'Ethan Brooks', 'ethan.brooks@example.com', 'Direct', 'pending', -1, 'Requested early check-in.'),
      mkBooking('BK-1004', 'ST-001', -12, 3, 2, 'Mia Chen', 'mia.chen@example.com', 'Airbnb', 'completed', -20, ''),
      mkBooking('BK-1005', 'ST-003', -24, 4, 5, 'Noah Williams', 'noah.williams@example.com', 'Booking.com', 'completed', -33, ''),
      mkBooking('BK-1006', 'ST-002', -4, 2, 2, 'Sofia Ramirez', 'sofia.ramirez@example.com', 'Direct', 'cancelled', -10, 'Guest changed plans.'),
      mkBooking('BK-1007', 'ST-004', 12, 3, 2, 'Liam Patel', 'liam.patel@example.com', 'VRBO', 'confirmed', -3, 'Bringing one small dog (approved).')
    ];

    var jobs = [];
    var jobSeq = 2000;
    bookings.forEach(function (b) {
      if (b.status !== 'confirmed' && b.status !== 'completed') return;
      var listing = byId(listings, b.listingId);
      var vendor = listing.cleaningVendorId ? byId(vendors, listing.cleaningVendorId) : null;
      jobSeq += 1;
      var done = b.status === 'completed';
      jobs.push({
        id: 'CJ-' + jobSeq, bookingId: b.id, listingId: b.listingId, vendorId: vendor ? vendor.id : '',
        date: b.checkOut, window: '11:00 AM – 2:00 PM', type: 'turnover',
        pay: vendor ? vendor.ratePerTurnover : 0, status: done ? 'done' : 'scheduled',
        notes: 'Turnover after ' + b.guestName, createdAt: b.createdAt,
        completedAt: done ? b.checkOut : '', financePosted: done
      });
    });

    return {
      version: SCHEMA_VERSION,
      settings: { taxRate: DEFAULT_SETTINGS.taxRate, channelFees: Object.assign({}, DEFAULT_SETTINGS.channelFees), instantBookDefault: true },
      listings: listings, bookings: bookings, vendors: vendors, jobs: jobs
    };
  }

  // ---------- Storage ----------
  var cache = null;

  function persistRaw(state) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function load() {
    try {
      var raw = null;
      try { raw = window.localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
      if (!raw) {
        var fresh = seedState();
        persistRaw(fresh);
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SCHEMA_VERSION || !Array.isArray(parsed.listings)) {
        var fresh2 = seedState();
        persistRaw(fresh2);
        return fresh2;
      }
      parsed.bookings = parsed.bookings || [];
      parsed.vendors = parsed.vendors || [];
      parsed.jobs = parsed.jobs || [];
      parsed.listings.forEach(function (l) {
        l.blocks = l.blocks || [];
        l.channels = l.channels || [];
        l.photos = l.photos || [];
        l.amenities = l.amenities || [];
        l.houseRules = l.houseRules || [];
      });
      var s = parsed.settings || {};
      parsed.settings = {
        taxRate: s.taxRate !== undefined ? Number(s.taxRate) : DEFAULT_SETTINGS.taxRate,
        channelFees: Object.assign({}, DEFAULT_SETTINGS.channelFees, s.channelFees || {}),
        instantBookDefault: s.instantBookDefault !== false
      };
      return parsed;
    } catch (e) {
      return seedState();
    }
  }
  function notify() {
    try {
      if (typeof document !== 'undefined' && document.dispatchEvent && typeof CustomEvent !== 'undefined') {
        document.dispatchEvent(new CustomEvent('pg:rentals-changed'));
      }
    } catch (e) {}
  }
  function getState() {
    if (!cache) cache = load();
    return cache;
  }
  function save(state) {
    cache = state;
    persistRaw(state);
    notify();
    return state;
  }
  function reset() {
    cache = seedState();
    persistRaw(cache);
    notify();
    return cache;
  }

  // ---------- Listings ----------
  function allListings() { return getState().listings.slice(); }
  function publishedListings() { return getState().listings.filter(function (l) { return l.status === 'published'; }); }
  function listingById(id) { return getState().listings.filter(function (l) { return l.id === id; })[0] || null; }
  function listingForUnit(unitId) {
    var list = getState().listings.filter(function (l) { return l.unitId === unitId; });
    return list.filter(function (l) { return l.status === 'published'; })[0] || list[0] || null;
  }

  function cleanPhotos(list) {
    var out = (Array.isArray(list) ? list : []).filter(function (p) { return PHOTO_FILES.indexOf(p) !== -1; });
    out = out.filter(function (p, i) { return out.indexOf(p) === i; });
    return out.length ? out : [PHOTO_FILES[0]];
  }

  function addListing(data) {
    data = data || {};
    var reasons = [];
    var title = String(data.title || '').trim();
    var unitId = String(data.unitId || '').trim();
    var property = String(data.property || '').trim();
    var rate = round2(num(data.nightlyRate));
    var clean = round2(num(data.cleaningFee));
    var sleeps = parseInt(data.sleeps, 10) || 0;
    var minNights = parseInt(data.minNights, 10) || 1;
    if (!title) reasons.push('Enter a listing title.');
    if (!unitId) reasons.push('Enter a unit ID.');
    if (PROPERTIES.indexOf(property) === -1) reasons.push('Select a property.');
    if (!(rate > 0)) reasons.push('Nightly rate must be greater than $0.');
    if (clean < 0) reasons.push('Cleaning fee cannot be negative.');
    if (sleeps < 1) reasons.push('Sleeps must be 1 or more.');
    if (minNights < 1) reasons.push('Minimum nights must be 1 or more.');
    if (reasons.length) return { ok: false, reasons: reasons };
    var state = getState();
    var listing = {
      id: uid('ST'), title: title, unitId: unitId, property: property,
      location: String(data.location || '').trim() || (property + ', Los Angeles, CA'),
      type: String(data.type || 'Apartment').trim(), bedrooms: Math.max(0, parseInt(data.bedrooms, 10) || 0),
      baths: Math.max(1, parseInt(data.baths, 10) || 1), sleeps: sleeps,
      nightlyRate: rate, cleaningFee: clean, minNights: minNights, rating: 0, reviews: 0,
      instantBook: data.instantBook !== false, status: LISTING_STATUSES.indexOf(data.status) !== -1 ? data.status : 'draft',
      permit: String(data.permit || '').trim(), maxDaysPerYear: Math.max(0, parseInt(data.maxDaysPerYear, 10) || 120),
      description: String(data.description || '').trim(),
      amenities: (Array.isArray(data.amenities) ? data.amenities : String(data.amenities || '').split(','))
        .map(function (a) { return String(a).trim(); }).filter(function (a) { return a && AMENITIES.indexOf(a) !== -1; }),
      houseRules: Array.isArray(data.houseRules) ? data.houseRules : ['Quiet hours 10 PM – 8 AM', 'No parties or events', 'No smoking'],
      photos: cleanPhotos(data.photos),
      host: String(data.host || 'Alex Rivera').trim(), manager: String(data.manager || 'Rose Robles').trim(), owner: String(data.owner || 'Alex Rivera').trim(),
      cleaningVendorId: data.cleaningVendorId && vendorById(data.cleaningVendorId) ? data.cleaningVendorId : '',
      channels: seedChannels(uid('new'), [], todayISO()), blocks: []
    };
    state.listings.push(listing);
    save(state);
    return { ok: true, listing: listing };
  }

  function updateListing(id, patch) {
    patch = patch || {};
    var state = getState();
    var l = state.listings.filter(function (x) { return x.id === id; })[0];
    if (!l) return { ok: false, reasons: ['Listing not found.'] };
    var reasons = [];
    if (patch.title !== undefined) { var t = String(patch.title).trim(); if (!t) reasons.push('Enter a listing title.'); else l.title = t; }
    if (patch.unitId !== undefined) { var u = String(patch.unitId).trim(); if (!u) reasons.push('Enter a unit ID.'); else l.unitId = u; }
    if (patch.property !== undefined) { if (PROPERTIES.indexOf(patch.property) === -1) reasons.push('Select a property.'); else l.property = patch.property; }
    if (patch.location !== undefined) l.location = String(patch.location).trim();
    if (patch.type !== undefined) l.type = String(patch.type).trim() || l.type;
    if (patch.bedrooms !== undefined) l.bedrooms = Math.max(0, parseInt(patch.bedrooms, 10) || 0);
    if (patch.baths !== undefined) l.baths = Math.max(1, parseInt(patch.baths, 10) || 1);
    if (patch.sleeps !== undefined) { var s = parseInt(patch.sleeps, 10) || 0; if (s < 1) reasons.push('Sleeps must be 1 or more.'); else l.sleeps = s; }
    if (patch.nightlyRate !== undefined) { var r = round2(num(patch.nightlyRate)); if (!(r > 0)) reasons.push('Nightly rate must be greater than $0.'); else l.nightlyRate = r; }
    if (patch.cleaningFee !== undefined) { var c = round2(num(patch.cleaningFee)); if (c < 0) reasons.push('Cleaning fee cannot be negative.'); else l.cleaningFee = c; }
    if (patch.minNights !== undefined) { var m = parseInt(patch.minNights, 10) || 0; if (m < 1) reasons.push('Minimum nights must be 1 or more.'); else l.minNights = m; }
    if (patch.description !== undefined) l.description = String(patch.description).trim();
    if (patch.permit !== undefined) l.permit = String(patch.permit).trim();
    if (patch.maxDaysPerYear !== undefined) l.maxDaysPerYear = Math.max(0, parseInt(patch.maxDaysPerYear, 10) || 0);
    if (patch.instantBook !== undefined) l.instantBook = !!patch.instantBook;
    if (patch.host !== undefined) l.host = String(patch.host).trim();
    if (patch.manager !== undefined) l.manager = String(patch.manager).trim();
    if (patch.amenities !== undefined) {
      var arr = Array.isArray(patch.amenities) ? patch.amenities : String(patch.amenities).split(',');
      l.amenities = arr.map(function (a) { return String(a).trim(); }).filter(function (a) { return a && AMENITIES.indexOf(a) !== -1; });
    }
    if (patch.houseRules !== undefined) {
      l.houseRules = (Array.isArray(patch.houseRules) ? patch.houseRules : String(patch.houseRules).split('\n'))
        .map(function (a) { return String(a).trim(); }).filter(Boolean);
    }
    if (patch.photos !== undefined) l.photos = cleanPhotos(patch.photos);
    if (reasons.length) return { ok: false, reasons: reasons };
    l.updatedAt = new Date().toISOString();
    save(state);
    return { ok: true, listing: l };
  }

  function setListingStatus(id, status) {
    if (LISTING_STATUSES.indexOf(status) === -1) return { ok: false, reasons: ['Invalid listing status.'] };
    var state = getState();
    var l = state.listings.filter(function (x) { return x.id === id; })[0];
    if (!l) return { ok: false, reasons: ['Listing not found.'] };
    l.status = status;
    l.updatedAt = new Date().toISOString();
    save(state);
    return { ok: true, listing: l };
  }

  function assignCleaningVendor(listingId, vendorId) {
    var state = getState();
    var l = state.listings.filter(function (x) { return x.id === listingId; })[0];
    if (!l) return { ok: false, reasons: ['Listing not found.'] };
    if (vendorId && !state.vendors.some(function (v) { return v.id === vendorId; })) return { ok: false, reasons: ['Cleaning vendor not found.'] };
    l.cleaningVendorId = vendorId || '';
    save(state);
    return { ok: true, listing: l };
  }

  function deleteListing(id) {
    var state = getState();
    var l = state.listings.filter(function (x) { return x.id === id; })[0];
    if (!l) return { ok: false, reasons: ['Listing not found.'] };
    var active = state.bookings.filter(function (b) { return b.listingId === id && (b.status === 'pending' || b.status === 'confirmed'); });
    if (active.length) return { ok: false, reasons: ['This listing has ' + active.length + ' active booking(s). Cancel them before deleting.'] };
    state.listings = state.listings.filter(function (x) { return x.id !== id; });
    state.jobs = state.jobs.filter(function (j) { return !(j.listingId === id && j.status === 'scheduled'); });
    save(state);
    return { ok: true };
  }

  // ---------- Availability, quote, search ----------
  function availability(listingId, checkIn, checkOut, ignoreBookingId) {
    var listing = listingById(listingId);
    if (!listing) return { ok: false, reasons: ['Listing not found.'] };
    var reasons = [];
    var nights = nightsBetween(checkIn, checkOut);
    if (!parseDate(checkIn) || !parseDate(checkOut) || nights <= 0) {
      return { ok: false, reasons: ['Enter valid check-in and check-out dates.'] };
    }
    if (nights < Number(listing.minNights || 1)) reasons.push('Minimum stay is ' + (listing.minNights || 1) + ' nights.');
    getState().bookings.forEach(function (b) {
      if (b.listingId !== listingId || b.id === ignoreBookingId) return;
      if (b.status !== 'pending' && b.status !== 'confirmed') return;
      if (b.checkIn < checkOut && checkIn < b.checkOut) {
        reasons.push('Dates overlap a ' + b.status + ' booking (' + fmtDate(b.checkIn) + ' – ' + fmtDate(b.checkOut) + ').');
      }
    });
    (listing.blocks || []).forEach(function (bl) {
      if (bl.from < checkOut && checkIn < bl.to) {
        reasons.push('Dates overlap a blocked period (' + fmtDate(bl.from) + ' – ' + fmtDate(bl.to) + (bl.reason ? ': ' + bl.reason : '') + ').');
      }
    });
    return { ok: reasons.length === 0, reasons: reasons };
  }

  function quote(listingId, checkIn, checkOut, guests, channel) {
    var listing = typeof listingId === 'object' && listingId ? listingId : listingById(listingId);
    if (!listing) return { nights: 0, subtotal: 0, cleaningFee: 0, taxRate: 0, tax: 0, channel: channel || 'Direct', channelFeePct: 0, channelFee: 0, total: 0, hostPayout: 0, errors: ['Listing not found.'] };
    return nightsAndQuote(listing, checkIn, checkOut, guests, channel, getState().settings);
  }

  function getSaved() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(SAVED_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function toggleSaved(listingId) {
    var list = getSaved();
    var idx = list.indexOf(listingId);
    if (idx === -1) list.push(listingId);
    else list.splice(idx, 1);
    try { window.localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) {}
    return list.indexOf(listingId) !== -1;
  }

  function searchListings(filters) {
    filters = filters || {};
    var q = String(filters.q || '').trim().toLowerCase();
    var saved = getSaved();
    var haveDates = filters.checkIn && filters.checkOut && nightsBetween(filters.checkIn, filters.checkOut) > 0;
    var out = getState().listings.filter(function (l) {
      if (l.status !== 'published') return false;
      if (filters.property && filters.property !== 'all' && l.property !== filters.property) return false;
      if (filters.guests && Number(l.sleeps) < Number(filters.guests)) return false;
      if (q) {
        var hay = (l.title + ' ' + l.property + ' ' + l.location + ' ' + l.type + ' ' + l.unitId + ' ' + (l.amenities || []).join(' ')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (haveDates && !availability(l.id, filters.checkIn, filters.checkOut).ok) return false;
      if (filters.saved && saved.indexOf(l.id) === -1) return false;
      return true;
    });
    var sort = filters.sort || 'recommended';
    out.sort(function (a, b) {
      if (sort === 'price_asc') return a.nightlyRate - b.nightlyRate;
      if (sort === 'price_desc') return b.nightlyRate - a.nightlyRate;
      if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
      return (b.rating * Math.min(b.reviews || 0, 100)) - (a.rating * Math.min(a.reviews || 0, 100));
    });
    return out;
  }

  // ---------- Bookings ----------
  function bookingById(id) { return getState().bookings.filter(function (b) { return b.id === id; })[0] || null; }

  function createJobForBooking(state, booking) {
    var listing = state.listings.filter(function (l) { return l.id === booking.listingId; })[0] || null;
    var vendor = null;
    if (listing && listing.cleaningVendorId) vendor = state.vendors.filter(function (v) { return v.id === listing.cleaningVendorId; })[0] || null;
    var job = {
      id: uid('CJ'), bookingId: booking.id, listingId: booking.listingId, vendorId: vendor ? vendor.id : '',
      date: booking.checkOut, window: '11:00 AM – 2:00 PM', type: 'turnover',
      pay: vendor ? Number(vendor.ratePerTurnover) || 0 : 0, status: 'scheduled',
      notes: 'Turnover after ' + booking.guestName + ' (' + booking.id + ')',
      createdAt: new Date().toISOString(), completedAt: '', financePosted: false
    };
    state.jobs.push(job);
    return job;
  }

  function createBooking(input) {
    input = input || {};
    var state = getState();
    var listing = listingById(input.listingId);
    if (!listing) return { ok: false, reasons: ['Choose a home to book.'] };
    var reasons = [];
    if (listing.status !== 'published') reasons.push('This home is not open for booking right now.');
    var name = String(input.guestName || '').trim();
    var email = String(input.guestEmail || '').trim();
    if (!name) reasons.push('Enter the guest name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) reasons.push('Enter a valid guest email.');
    var channel = CHANNELS.indexOf(input.channel) !== -1 ? input.channel : 'Direct';
    var q = nightsAndQuote(listing, input.checkIn, input.checkOut, input.guests, channel, state.settings);
    reasons = reasons.concat(q.errors);
    if (!reasons.length) reasons = reasons.concat(availability(listing.id, input.checkIn, input.checkOut).reasons);
    if (reasons.length) return { ok: false, reasons: reasons };

    var instant = listing.instantBook !== false && channel !== 'Tenant' && input.forcePending !== true;
    var booking = {
      id: uid('BK'), listingId: listing.id, listingTitle: listing.title, unitId: listing.unitId, property: listing.property,
      guestName: name, guestEmail: email, guestPhone: String(input.guestPhone || '').trim(),
      nights: q.nights, guests: Math.max(1, parseInt(input.guests, 10) || 1),
      checkIn: input.checkIn, checkOut: input.checkOut, nightlyRate: Number(listing.nightlyRate) || 0,
      subtotal: q.subtotal, cleaningFee: q.cleaningFee, taxRate: q.taxRate, tax: q.tax,
      channel: channel, channelFeePct: q.channelFeePct, channelFee: q.channelFee,
      total: q.total, hostPayout: q.hostPayout, status: instant ? 'confirmed' : 'pending',
      createdAt: new Date().toISOString(), notes: String(input.notes || input.note || '').trim(),
      source: channel === 'Tenant' ? 'tenant' : (channel === 'Direct' ? 'public' : 'channel')
    };
    state.bookings.unshift(booking);
    if (booking.status === 'confirmed') createJobForBooking(state, booking);
    save(state);
    return { ok: true, booking: booking, status: booking.status };
  }

  function confirmBooking(id) {
    var state = getState();
    var b = state.bookings.filter(function (x) { return x.id === id; })[0];
    if (!b) return { ok: false, reasons: ['Booking not found.'] };
    if (b.status !== 'pending') return { ok: false, reasons: ['Only pending requests can be approved.'] };
    var av = availability(b.listingId, b.checkIn, b.checkOut, b.id);
    if (!av.ok) return { ok: false, reasons: av.reasons };
    b.status = 'confirmed';
    b.confirmedAt = new Date().toISOString();
    if (!state.jobs.some(function (j) { return j.bookingId === b.id; })) createJobForBooking(state, b);
    save(state);
    return { ok: true, booking: b };
  }

  function cancelBooking(id, reason) {
    var state = getState();
    var b = state.bookings.filter(function (x) { return x.id === id; })[0];
    if (!b) return { ok: false, reasons: ['Booking not found.'] };
    if (b.status !== 'pending' && b.status !== 'confirmed') return { ok: false, reasons: ['Only pending or confirmed bookings can be cancelled.'] };
    b.status = 'cancelled';
    b.cancelReason = String(reason || 'Cancelled').trim();
    b.cancelledAt = new Date().toISOString();
    state.jobs.forEach(function (j) {
      if (j.bookingId === b.id && j.status === 'scheduled') { j.status = 'cancelled'; j.updatedAt = b.cancelledAt; }
    });
    save(state);
    return { ok: true, booking: b };
  }

  function completeBooking(id) {
    var state = getState();
    var b = state.bookings.filter(function (x) { return x.id === id; })[0];
    if (!b) return { ok: false, reasons: ['Booking not found.'] };
    if (b.status !== 'confirmed') return { ok: false, reasons: ['Only confirmed stays can be marked completed.'] };
    if (b.checkOut > todayISO()) return { ok: false, reasons: ['The stay has not checked out yet.'] };
    b.status = 'completed';
    b.completedAt = new Date().toISOString();
    save(state);
    return { ok: true, booking: b };
  }

  // ---------- Blocks (host holds and tenant blackout requests) ----------
  function addBlock(listingId, from, to, reason, source) {
    var state = getState();
    var listing = state.listings.filter(function (l) { return l.id === listingId; })[0];
    if (!listing) return { ok: false, reasons: ['Listing not found.'] };
    var reasons = [];
    if (!parseDate(from) || !parseDate(to)) reasons.push('Enter valid start and end dates.');
    else if (nightsBetween(from, to) <= 0) reasons.push('End date must be after start date.');
    if (reasons.length) return { ok: false, reasons: reasons };
    var block = { id: uid('BL'), from: from, to: to, reason: String(reason || '').trim() || 'Blocked', source: source || 'Host', createdAt: new Date().toISOString() };
    listing.blocks = listing.blocks || [];
    listing.blocks.push(block);
    save(state);
    return { ok: true, block: block };
  }
  function removeBlock(listingId, blockId) {
    var state = getState();
    var listing = state.listings.filter(function (l) { return l.id === listingId; })[0];
    if (!listing) return { ok: false, reasons: ['Listing not found.'] };
    listing.blocks = (listing.blocks || []).filter(function (b) { return b.id !== blockId; });
    save(state);
    return { ok: true };
  }

  // ---------- Channel connections (local demo sync) ----------
  function syncChannel(listingId, platform, patch) {
    patch = patch || {};
    var state = getState();
    var listing = state.listings.filter(function (l) { return l.id === listingId; })[0];
    if (!listing) return { ok: false, reasons: ['Listing not found.'] };
    if (PLATFORMS.indexOf(platform) === -1) return { ok: false, reasons: ['Unknown platform.'] };
    listing.channels = listing.channels || [];
    var ch = listing.channels.filter(function (c) { return c.platform === platform; })[0];
    if (!ch) {
      ch = { platform: platform, connected: false, listingUrl: '', icalUrl: '', lastSync: '', status: 'disconnected' };
      listing.channels.push(ch);
    }
    if (patch.connected !== undefined) {
      ch.connected = !!patch.connected;
      if (!ch.connected) { ch.status = 'disconnected'; ch.lastSync = ''; }
    }
    if (patch.listingUrl !== undefined) ch.listingUrl = String(patch.listingUrl || '').trim();
    if (patch.icalUrl !== undefined) ch.icalUrl = String(patch.icalUrl || '').trim();
    if (ch.connected) {
      ch.status = 'synced';
      ch.lastSync = new Date().toISOString();
    }
    save(state);
    return {
      ok: true, channel: ch,
      message: ch.connected
        ? platform + ' synced for ' + listing.title + ' (local demo sync).'
        : platform + ' disconnected for ' + listing.title + '.'
    };
  }
  function syncAllChannels(listingId) {
    var listing = listingById(listingId);
    if (!listing) return { ok: false, reasons: ['Listing not found.'] };
    var n = 0;
    (listing.channels || []).forEach(function (c) {
      if (c.connected) { c.status = 'synced'; c.lastSync = new Date().toISOString(); n += 1; }
    });
    if (n === 0) return { ok: false, reasons: ['Connect at least one platform first.'] };
    save(getState());
    return { ok: true, count: n, message: n + ' connected platform(s) synced for ' + listing.title + ' (local demo sync).' };
  }

  // ---------- Cleaning vendors ----------
  function vendorById(id) { return getState().vendors.filter(function (v) { return v.id === id; })[0] || null; }

  function setupChecklist(vendor) {
    var setup = (vendor && vendor.setup) || {};
    return SETUP_ITEMS.map(function (item) {
      return { key: item.key, label: item.label, required: item.required, done: !!setup[item.key] };
    });
  }
  function setupScore(vendor) {
    var list = setupChecklist(vendor).filter(function (i) { return i.required; });
    var done = list.filter(function (i) { return i.done; }).length;
    return { done: done, total: list.length, complete: done === list.length, missing: list.filter(function (i) { return !i.done; }).map(function (i) { return i.label; }) };
  }

  function addVendor(data) {
    data = data || {};
    var name = String(data.name || '').trim();
    var rate = round2(num(data.ratePerTurnover));
    var reasons = [];
    if (!name) reasons.push('Enter the cleaning company name.');
    if (!(rate > 0)) reasons.push('Turnover rate must be greater than $0.');
    var email = String(data.email || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) reasons.push('Enter a valid email or leave it blank.');
    if (reasons.length) return { ok: false, reasons: reasons };
    var state = getState();
    var areas = (Array.isArray(data.serviceAreas) ? data.serviceAreas : []).filter(function (a) { return PROPERTIES.indexOf(a) !== -1; });
    if (!areas.length) areas = [PROPERTIES[0]];
    var vendor = {
      id: uid('CV'), name: name, contactName: String(data.contactName || '').trim(), email: email,
      phone: String(data.phone || '').trim(), serviceAreas: areas,
      ratePerTurnover: rate, deepCleanRate: round2(num(data.deepCleanRate)) || round2(rate * 2),
      suppliesIncluded: !!data.suppliesIncluded, linensIncluded: !!data.linensIncluded,
      status: 'pending', availability: String(data.availability || '7 days').trim(),
      responseHours: Math.max(1, parseInt(data.responseHours, 10) || 4),
      notes: String(data.notes || '').trim(), bankName: String(data.bankName || '').trim(),
      acctLast4: String(data.acctLast4 || '').replace(/\D/g, '').slice(-4),
      setup: { coi: false, coiExpires: '', w9: false, backgroundCheck: false, agreement: false, directDeposit: false, supplies: !!data.suppliesIncluded },
      createdAt: new Date().toISOString()
    };
    state.vendors.push(vendor);
    save(state);
    return { ok: true, vendor: vendor };
  }

  function updateVendor(id, patch) {
    patch = patch || {};
    var state = getState();
    var v = state.vendors.filter(function (x) { return x.id === id; })[0];
    if (!v) return { ok: false, reasons: ['Cleaning vendor not found.'] };
    var reasons = [];
    if (patch.name !== undefined) { var n = String(patch.name).trim(); if (!n) reasons.push('Enter the cleaning company name.'); else v.name = n; }
    if (patch.contactName !== undefined) v.contactName = String(patch.contactName).trim();
    if (patch.email !== undefined) { var em = String(patch.email).trim(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) reasons.push('Enter a valid email or leave it blank.'); else v.email = em; }
    if (patch.phone !== undefined) v.phone = String(patch.phone).trim();
    if (patch.serviceAreas !== undefined) {
      var areas = (Array.isArray(patch.serviceAreas) ? patch.serviceAreas : []).filter(function (a) { return PROPERTIES.indexOf(a) !== -1; });
      if (!areas.length) reasons.push('Choose at least one service area.');
      else v.serviceAreas = areas;
    }
    if (patch.ratePerTurnover !== undefined) { var r = round2(num(patch.ratePerTurnover)); if (!(r > 0)) reasons.push('Turnover rate must be greater than $0.'); else v.ratePerTurnover = r; }
    if (patch.deepCleanRate !== undefined) { var dr = round2(num(patch.deepCleanRate)); if (dr < 0) reasons.push('Deep clean rate cannot be negative.'); else v.deepCleanRate = dr; }
    if (patch.suppliesIncluded !== undefined) { v.suppliesIncluded = !!patch.suppliesIncluded; v.setup = v.setup || {}; v.setup.supplies = !!patch.suppliesIncluded; }
    if (patch.linensIncluded !== undefined) v.linensIncluded = !!patch.linensIncluded;
    if (patch.availability !== undefined) v.availability = String(patch.availability).trim();
    if (patch.responseHours !== undefined) v.responseHours = Math.max(1, parseInt(patch.responseHours, 10) || 4);
    if (patch.notes !== undefined) v.notes = String(patch.notes).trim();
    if (patch.bankName !== undefined) v.bankName = String(patch.bankName).trim();
    if (patch.acctLast4 !== undefined) v.acctLast4 = String(patch.acctLast4).replace(/\D/g, '').slice(-4);
    if (patch.setup !== undefined) {
      v.setup = v.setup || {};
      Object.keys(patch.setup).forEach(function (k) {
        if (k === 'coiExpires') v.setup.coiExpires = String(patch.setup[k] || '');
        else if (SETUP_ITEMS.some(function (i) { return i.key === k; })) v.setup[k] = !!patch.setup[k];
      });
    }
    if (reasons.length) return { ok: false, reasons: reasons };
    v.updatedAt = new Date().toISOString();
    save(state);
    return { ok: true, vendor: v };
  }

  function setVendorStatus(id, status) {
    if (VENDOR_STATUSES.indexOf(status) === -1) return { ok: false, reasons: ['Invalid vendor status.'] };
    var state = getState();
    var v = state.vendors.filter(function (x) { return x.id === id; })[0];
    if (!v) return { ok: false, reasons: ['Cleaning vendor not found.'] };
    if (status === 'active') {
      var score = setupScore(v);
      if (!score.complete) return { ok: false, reasons: ['Finish setup before activating: ' + score.missing.join('; ') + '.'] };
    }
    v.status = status;
    v.updatedAt = new Date().toISOString();
    save(state);
    return { ok: true, vendor: v };
  }

  // ---------- Cleaning jobs ----------
  function jobById(id) { return getState().jobs.filter(function (j) { return j.id === id; })[0] || null; }
  function allJobs() { return getState().jobs.slice(); }
  function jobsForVendor(vendorId) {
    return getState().jobs.filter(function (j) { return j.vendorId === vendorId; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  function setJobStatus(jobId, status) {
    if (JOB_STATUSES.indexOf(status) === -1) return { ok: false, reasons: ['Invalid job status.'] };
    var state = getState();
    var job = state.jobs.filter(function (j) { return j.id === jobId; })[0];
    if (!job) return { ok: false, reasons: ['Cleaning job not found.'] };
    job.status = status;
    job.updatedAt = new Date().toISOString();
    var result = { ok: true, job: job, financePosted: false };
    if (status === 'done') {
      job.completedAt = job.updatedAt;
      if (!job.financePosted && Number(job.pay) > 0 && PG.finance && typeof PG.finance.addExpense === 'function') {
        var listing = state.listings.filter(function (l) { return l.id === job.listingId; })[0] || null;
        var vendor = state.vendors.filter(function (v) { return v.id === job.vendorId; })[0] || null;
        var res = PG.finance.addExpense({
          date: todayISO(), property: listing ? listing.property : PROPERTIES[0], category: 'Vendor Services',
          description: 'Turnover cleaning — ' + (listing ? listing.title : job.listingId) + ' (' + job.id + ')',
          vendor: vendor ? vendor.name : 'Cleaning vendor', amount: job.pay
        });
        if (res && res.ok) { job.financePosted = true; result.financePosted = true; }
      }
    }
    save(state);
    return result;
  }

  function vendorStats(vendorId) {
    var state = getState();
    var jobs = state.jobs.filter(function (j) { return j.vendorId === vendorId; });
    var mk = currentMonthKey();
    var open = jobs.filter(function (j) { return j.status === 'scheduled' || j.status === 'in_progress'; });
    var doneMonth = jobs.filter(function (j) { return j.status === 'done' && monthKey(String(j.completedAt || '').slice(0, 10)) === mk; });
    return {
      open: open.length,
      openPay: round2(open.reduce(function (s, j) { return s + (Number(j.pay) || 0); }, 0)),
      doneMonth: doneMonth.length,
      monthEarnings: round2(doneMonth.reduce(function (s, j) { return s + (Number(j.pay) || 0); }, 0)),
      totalJobs: jobs.length
    };
  }

  // ---------- Settings ----------
  function updateSettings(patch) {
    patch = patch || {};
    var state = getState();
    if (patch.taxRate !== undefined) state.settings.taxRate = Math.min(30, Math.max(0, round2(num(patch.taxRate))));
    if (patch.channelFees !== undefined) {
      state.settings.channelFees = state.settings.channelFees || {};
      CHANNELS.forEach(function (c) {
        if (patch.channelFees[c] !== undefined) state.settings.channelFees[c] = Math.min(40, Math.max(0, round2(num(patch.channelFees[c]))));
      });
    }
    if (patch.instantBookDefault !== undefined) state.settings.instantBookDefault = !!patch.instantBookDefault;
    save(state);
    return state.settings;
  }

  // ---------- Dashboard stats ----------
  function stats() {
    var state = getState();
    var today = todayISO();
    var mk = currentMonthKey();
    var horizon = addDays(today, 30);
    var confirmed = state.bookings.filter(function (b) { return b.status === 'confirmed'; });
    var upcoming = confirmed.filter(function (b) { return b.checkOut >= today; });
    var earning = state.bookings.filter(function (b) {
      return (b.status === 'confirmed' || b.status === 'completed') && monthKey(b.checkIn) === mk;
    });
    var pending = state.bookings.filter(function (b) { return b.status === 'pending'; });
    var published = state.listings.filter(function (l) { return l.status === 'published'; });
    var openJobs = state.jobs.filter(function (j) { return j.status === 'scheduled' || j.status === 'in_progress'; });
    var bookedNights = 0;
    confirmed.forEach(function (b) {
      var a = b.checkIn > today ? b.checkIn : today;
      var z = b.checkOut < horizon ? b.checkOut : horizon;
      var n = nightsBetween(a, z);
      if (n > 0) bookedNights += n;
    });
    var capacity = published.length * 30;
    return {
      monthRevenue: round2(earning.reduce(function (s, b) { return s + (Number(b.hostPayout) || 0); }, 0)),
      monthGross: round2(earning.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      monthBookings: earning.length,
      upcomingStays: upcoming.length,
      pendingRequests: pending.length,
      publishedListings: published.length,
      totalListings: state.listings.length,
      openJobs: openJobs.length,
      occupancy: capacity > 0 ? Math.min(100, Math.round(bookedNights / capacity * 100)) : 0,
      activeVendors: state.vendors.filter(function (v) { return v.status === 'active'; }).length,
      pendingVendors: state.vendors.filter(function (v) { return v.status === 'pending'; }).length
    };
  }

  function upcomingStays(limit) {
    var today = todayISO();
    var list = getState().bookings.filter(function (b) { return b.status === 'confirmed' && b.checkOut >= today; })
      .sort(function (a, b) { return a.checkIn < b.checkIn ? -1 : 1; });
    return limit ? list.slice(0, limit) : list;
  }
  function upcomingTurnovers(limit) {
    var today = todayISO();
    var list = getState().jobs.filter(function (j) {
      return (j.status === 'scheduled' || j.status === 'in_progress') && j.date >= today;
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return limit ? list.slice(0, limit) : list;
  }

  PG.rentals = {
    STORE_KEY: STORE_KEY,
    PLATFORMS: PLATFORMS,
    CHANNELS: CHANNELS,
    LISTING_STATUSES: LISTING_STATUSES,
    BOOKING_STATUSES: BOOKING_STATUSES,
    JOB_STATUSES: JOB_STATUSES,
    VENDOR_STATUSES: VENDOR_STATUSES,
    PROPERTIES: PROPERTIES,
    PHOTO_FILES: PHOTO_FILES,
    AMENITIES: AMENITIES,
    getState: getState,
    save: save,
    reset: reset,
    seedState: seedState,
    // helpers
    round2: round2, num: num, money: money, money0: money0, esc: esc, uid: uid,
    todayISO: todayISO, addDays: addDays, nightsBetween: nightsBetween, fmtDate: fmtDate, fmtDateShort: fmtDateShort,
    monthKey: monthKey, currentMonthKey: currentMonthKey, imageBase: imageBase, photoUrl: photoUrl,
    // listings
    allListings: allListings, publishedListings: publishedListings, listingById: listingById, listingForUnit: listingForUnit,
    addListing: addListing, updateListing: updateListing, setListingStatus: setListingStatus,
    assignCleaningVendor: assignCleaningVendor, deleteListing: deleteListing,
    availability: availability, quote: quote, searchListings: searchListings,
    getSaved: getSaved, toggleSaved: toggleSaved,
    // bookings
    bookingById: bookingById, createBooking: createBooking, confirmBooking: confirmBooking,
    cancelBooking: cancelBooking, completeBooking: completeBooking,
    // blocks
    addBlock: addBlock, removeBlock: removeBlock,
    // channels
    syncChannel: syncChannel, syncAllChannels: syncAllChannels,
    // vendors and jobs
    vendorById: vendorById, setupChecklist: setupChecklist, setupScore: setupScore,
    addVendor: addVendor, updateVendor: updateVendor, setVendorStatus: setVendorStatus,
    jobById: jobById, allJobs: allJobs, jobsForVendor: jobsForVendor, setJobStatus: setJobStatus, vendorStats: vendorStats,
    // settings and stats
    updateSettings: updateSettings, stats: stats, upcomingStays: upcomingStays, upcomingTurnovers: upcomingTurnovers
  };
})();
