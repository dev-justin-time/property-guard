/* PropertyGuard Tenant Master Portal
   Reusable logic for setting up renters and managing unit folders.
   Plain IIFE, no modules (file:// safe). */
(function () {
    'use strict';

    var core = (window.PG && window.PG.portalCore) || null;

    function byId(id) { return (core && core.byId) ? core.byId(id) : document.getElementById(id); }

    function loadUnits() { return core ? core.loadStoredUnits() : (function(){try{return JSON.parse(localStorage.getItem('pg_units')||'[]');}catch(e){return[];}})(); }
    function saveUnits(units) { if (core) core.saveStoredUnits(units); else localStorage.setItem('pg_units', JSON.stringify(units||[])); }

    function currentUser() { return core ? core.currentUser() : null; }
    function login(u, p) { return core ? core.login(u, p) : null; }
    function logout() { if (core) core.logout(); else sessionStorage.removeItem('pg_user'); }
    function canEdit() { return core ? core.canEdit() : false; }
    function canDelete() { return core ? core.canDelete() : false; }
    function hasRole() { return core ? core.hasRole.apply(core, arguments) : false; }

    function newUnitId() { return 'unit-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7); }

    function addUnit(data) {
        if (!canEdit()) return null;
        var units = loadUnits();
        var id = (data && (data.unitId || data.id)) ? (data.unitId || data.id) : newUnitId();
        var unit = Object.assign({ id: id, unitId: id, createdAt: new Date().toISOString() }, data || {});
        // merge into stored list by id
        var idx = units.findIndex(function (u) { return (u.unitId || u.id) === id; });
        if (idx === -1) units.push(unit); else units[idx] = Object.assign({}, units[idx], unit);
        saveUnits(units);
        if (core && core.saveUnitOverride) core.saveUnitOverride(id, data || {});
        return unit;
    }
    function updateUnit(id, data) {
        if (!canEdit()) return false;
        var units = loadUnits();
        var idx = units.findIndex(function (u) { return (u.unitId || u.id) === id; });
        if (idx === -1) { addUnit(Object.assign({ unitId: id }, data || {})); return true; }
        units[idx] = Object.assign({}, units[idx], data || {}, { unitId: id, id: id, updatedAt: new Date().toISOString() });
        saveUnits(units);
        if (core && core.saveUnitOverride) core.saveUnitOverride(id, data || {});
        return true;
    }
    function deleteUnit(id) {
        if (!canDelete()) return false;
        var units = loadUnits().filter(function (u) { return (u.unitId || u.id) !== id; });
        saveUnits(units);
        return true;
    }

    function searchUnits(query) {
        var q = (query || '').toLowerCase().trim();
        var units = loadUnits();
        if (!q) return units;
        return units.filter(function (u) {
            return (u.unitId || u.id || '').toLowerCase().includes(q) ||
                (u.tenantName || u.tenant || '').toLowerCase().includes(q) ||
                (u.licencePlate || u.plate || '').toLowerCase().includes(q) ||
                (u.photoName || '').toLowerCase().includes(q) ||
                (u.tenantIdImageName || '').toLowerCase().includes(q);
        });
    }

    function escapeHtml(s) { return core ? core.escapeHtml(s) : String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
    function escapeAttr(s) { return escapeHtml(s); }

    function readForm(form) {
        var fd = new FormData(form);
        var data = {};
        fd.forEach(function (v, k) { data[k] = v; });
        form.querySelectorAll('input[type="file"]').forEach(function (inp) {
            if (inp.files && inp.files[0]) data[inp.name + 'Name'] = inp.files[0].name;
            if (inp.files && inp.files.length > 1) {
                var names = [];
                Array.prototype.forEach.call(inp.files, function (f) { names.push(f.name); });
                data[inp.name + 'Names'] = names;
            }
        });
        return data;
    }
    function fillForm(form, data) {
        if (!data || !form) return;
        Object.keys(data).forEach(function (k) {
            var el = form.elements[k];
            if (el && el.type !== 'file') el.value = data[k] || '';
        });
    }

    function unitFolderLink(id) {
        // relative from portal/tenant/ master template
        return (core && core.unitFolderUrl) ? core.unitFolderUrl(id) : ('units/' + encodeURIComponent(id) + '/index.html');
    }
    function tenantPortalLink(id) {
        return (core && core.tenantPortalUrl) ? core.tenantPortalUrl(id) : ('Tenant_Portal.html?unit=' + encodeURIComponent(id));
    }

    function renderUnitList(containerId, query) {
        var el = byId(containerId);
        if (!el) return;
        var units = searchUnits(query);
        if (!units.length) {
            el.innerHTML = '<p class="font-body text-body-sm text-gray-400">No units found.</p>';
            return;
        }
        el.innerHTML = units.map(function (u) {
            var id = u.unitId || u.id;
            var folderUrl = unitFolderLink(id);
            var portalUrl = tenantPortalLink(id);
            return '<div class="p-3 rounded-xl bg-dark-700 border border-gold/20 flex flex-col gap-1">' +
                '<div class="flex items-center justify-between">' +
                '<span class="font-label text-label-md text-white">' + escapeHtml(id) + ' — ' + escapeHtml(u.tenantName || u.tenant || 'Unnamed') + '</span>' +
                (canEdit() ? '<button data-action="edit" data-id="' + escapeHtml(id) + '" class="text-gold text-sm">Edit</button>' : '') +
                '</div>' +
                '<span class="font-body text-body-sm text-gray-400">Plate: ' + escapeHtml(u.licencePlate || u.plate || '-') + (u.rent || u.rentAmount ? ' • Rent: $' + escapeHtml(u.rent || u.rentAmount) : '') + '</span>' +
                '<div class="flex flex-wrap gap-2 mt-1">' +
                '<a href="' + folderUrl + '" class="text-gold text-sm hover:underline">Open Unit Folder</a>' +
                '<a href="' + portalUrl + '" class="text-gold text-sm hover:underline">Open Tenant Portal</a>' +
                (u.cameraUrl ? '<a href="' + escapeAttr(u.cameraUrl) + '" target="_blank" class="text-gold text-sm">Open camera</a>' : '') +
                (canDelete() ? '<button data-action="delete" data-id="' + escapeHtml(id) + '" class="text-red-500 text-sm">Delete</button>' : '') +
                '</div>' +
                '</div>';
        }).join('');
    }

    function updateAuthUI() {
        if (core && core.updateAuthUI) core.updateAuthUI();
        else {
            var u = currentUser();
            var status = byId('auth-status');
            if (status) status.textContent = u ? (u.name + ' (' + u.role + ')') : 'Not signed in';
            var status2 = byId('auth-status2');
            if (status2) status2.textContent = u ? (u.name + ' (' + u.role + ')') : '';
            var loginBox = byId('login-box');
            var appBox = byId('app-box');
            if (loginBox && appBox) { loginBox.style.display = u ? 'none' : 'block'; appBox.style.display = u ? 'block' : 'none'; }
        }
        document.querySelectorAll('[data-editable]').forEach(function (el) { el.disabled = !canEdit(); });
    }

    function bindEvents() {
        if (core && core.bindAuth) core.bindAuth();
        else {
            var loginForm = byId('login-form');
            if (loginForm) {
                loginForm.addEventListener('submit', function (e) {
                    e.preventDefault();
                    var u = login((byId('username')||{}).value||'', (byId('password')||{}).value||'');
                    var err = byId('login-error');
                    if (!u) { if (err) err.textContent = 'Invalid credentials'; return; }
                    if (err) err.textContent = '';
                    updateAuthUI();
                    renderUnitList('unit-list', '');
                });
            }
            var logoutBtn = byId('logout-btn');
            if (logoutBtn) logoutBtn.addEventListener('click', function () { logout(); updateAuthUI(); });
        }

        var unitForm = byId('unit-form');
        if (unitForm) {
            unitForm.addEventListener('submit', function (e) {
                e.preventDefault();
                if (!canEdit()) { alert('Not allowed'); return; }
                var data = readForm(unitForm);
                var editId = unitForm.getAttribute('data-edit-id');
                if (editId) { updateUnit(editId, data); unitForm.removeAttribute('data-edit-id'); }
                else { addUnit(data); }
                unitForm.reset();
                renderUnitList('unit-list', (byId('search-input') || {}).value || '');
            });
        }

        var searchInput = byId('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                renderUnitList('unit-list', searchInput.value);
            });
        }

        var list = byId('unit-list');
        if (list) {
            list.addEventListener('click', function (e) {
                var btn = e.target.closest('button[data-action]');
                if (!btn) return;
                var id = btn.getAttribute('data-id');
                if (btn.getAttribute('data-action') === 'delete') {
                    if (confirm('Delete this unit?')) {
                        deleteUnit(id);
                        renderUnitList('unit-list', (byId('search-input') || {}).value || '');
                    }
                } else if (btn.getAttribute('data-action') === 'edit') {
                    var units = loadUnits();
                    var u = units.find(function (x) { return (x.unitId || x.id) === id; });
                    if (u && byId('unit-form')) {
                        fillForm(byId('unit-form'), u);
                        byId('unit-form').setAttribute('data-edit-id', id);
                    }
                }
            });
        }
    }

    function init() {
        // ensure core auth UI reflects session
        if (core && core.updateAuthUI) core.updateAuthUI();
        updateAuthUI();
        bindEvents();
        renderUnitList('unit-list', '');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.PG = window.PG || {};
    window.PG.masterPortal = {
        login: login,
        logout: logout,
        currentUser: currentUser,
        canEdit: canEdit,
        canDelete: canDelete,
        loadUnits: loadUnits,
        addUnit: addUnit,
        updateUnit: updateUnit,
        deleteUnit: deleteUnit,
        searchUnits: searchUnits,
        renderUnitList: renderUnitList,
        readForm: readForm,
        fillForm: fillForm
    };
})();
