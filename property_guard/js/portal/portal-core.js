/* PropertyGuard Portal Core
   Shared logic for role portals, tenant unit folders and the master template.
   Plain IIFE, no modules (file:// safe). */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    var USER_KEY = 'pg_user';
    var UNITS_KEY = 'pg_units';
    var FILES_KEY = 'pg_unit_files';

    var DEMO_USERS = {
        admin: { password: 'admin123', role: 'admin', name: 'Admin' },
        manager: { password: 'manager123', role: 'manager', name: 'Manager' },
        owner: { password: 'owner123', role: 'owner', name: 'Owner' },
        tenant: { password: 'tenant123', role: 'tenant', name: 'Tenant' },
        vendor: { password: 'vendor123', role: 'vendor', name: 'Vendor' }
    };

    function byId(id) { return document.getElementById(id); }

    function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>\"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ---------- Registry + stored units (merged) ----------
    function registryUnits() {
        return (PG.units && PG.units.data) || window.PG_UNIT_LIST || [];
    }
    function loadStoredUnits() {
        try { return JSON.parse(localStorage.getItem(UNITS_KEY) || '[]'); }
        catch (e) { return []; }
    }
    function saveStoredUnits(units) {
        localStorage.setItem(UNITS_KEY, JSON.stringify(units || []));
    }
    function storedKey(u) { return u.unitId || u.id; }

    // Merge registry units with stored overrides (stored wins).
    function mergedUnits() {
        var reg = registryUnits();
        var stored = loadStoredUnits();
        var byKey = {};
        stored.forEach(function (s) { byKey[storedKey(s)] = s; });
        var out = reg.map(function (u) {
            var s = byKey[u.id];
            return s ? Object.assign({}, u, s) : u;
        });
        stored.forEach(function (s) {
            var id = storedKey(s);
            if (!reg.some(function (u) { return u.id === id; })) {
                out.push(Object.assign({ id: id }, s));
            }
        });
        return out;
    }
    function unitList() { return mergedUnits(); }

    function getUnit(id) {
        return unitList().find(function (u) { return (u.id || u.unitId) === id; }) || null;
    }
    function searchUnits(query) {
        var q = (query || '').toLowerCase().trim();
        var units = unitList();
        if (!q) return units;
        return units.filter(function (u) {
            var id = u.id || u.unitId || '';
            var tenant = u.tenant || u.tenantName || '';
            var plate = u.plate || u.licencePlate || '';
            return id.toLowerCase().includes(q) ||
                tenant.toLowerCase().includes(q) ||
                (u.property || '').toLowerCase().includes(q) ||
                (u.manager || '').toLowerCase().includes(q) ||
                plate.toLowerCase().includes(q) ||
                (u.photoName || '').toLowerCase().includes(q) ||
                (u.tenantIdImageName || '').toLowerCase().includes(q);
        });
    }

    // Save/merge a stored override for a unit id.
    function saveUnitOverride(id, data) {
        var stored = loadStoredUnits();
        var idx = stored.findIndex(function (u) { return storedKey(u) === id; });
        var rec = Object.assign({}, data || {}, { unitId: id, id: id, updatedAt: new Date().toISOString() });
        if (idx === -1) stored.push(rec);
        else stored[idx] = Object.assign({}, stored[idx], rec);
        saveStoredUnits(stored);
        return stored[idx === -1 ? stored.length - 1 : idx];
    }

    // ---------- Auth ----------
    function currentUser() {
        try { return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); }
        catch (e) { return null; }
    }
    function login(username, password) {
        var u = DEMO_USERS[username];
        if (u && u.password === password) {
            var user = { username: username, role: u.role, name: u.name };
            sessionStorage.setItem(USER_KEY, JSON.stringify(user));
            return user;
        }
        return null;
    }
    function logout() { sessionStorage.removeItem(USER_KEY); }
    function hasRole() {
        var u = currentUser();
        if (!u) return false;
        for (var i = 0; i < arguments.length; i++) {
            if (u.role === arguments[i]) return true;
        }
        return false;
    }
    function canEdit() { return hasRole('admin', 'manager', 'owner'); }
    function canDelete() { return hasRole('admin'); }

    // ---------- Unit files (uploads) ----------
    function loadFiles() {
        try { return JSON.parse(localStorage.getItem(FILES_KEY) || '{}'); }
        catch (e) { return {}; }
    }
    function saveFiles(files) { localStorage.setItem(FILES_KEY, JSON.stringify(files)); }
    function getUnitFiles(unitId) {
        var all = loadFiles();
        return all[unitId] || {};
    }
    function addUnitFile(unitId, category, name) {
        var all = loadFiles();
        all[unitId] = all[unitId] || {};
        all[unitId][category] = all[unitId][category] || [];
        all[unitId][category].push({ name: name, at: new Date().toISOString() });
        saveFiles(all);
    }
    function clearUnitFiles(unitId, category) {
        var all = loadFiles();
        if (all[unitId] && category) delete all[unitId][category];
        else if (all[unitId] && !category) delete all[unitId];
        saveFiles(all);
    }

    // ---------- Auth UI ----------
    function updateAuthUI() {
        var u = currentUser();
        var status = byId('auth-status');
        if (status) status.textContent = u ? (u.name + ' (' + u.role + ')') : 'Not signed in';
        var status2 = byId('auth-status2');
        if (status2) status2.textContent = u ? (u.name + ' (' + u.role + ')') : '';
        var loginBox = byId('login-box');
        var appBox = byId('app-box');
        if (loginBox && appBox) {
            loginBox.style.display = u ? 'none' : 'block';
            appBox.style.display = u ? 'block' : 'none';
        }
        document.querySelectorAll('[data-editable]').forEach(function (el) {
            el.disabled = !canEdit();
        });
        document.querySelectorAll('[data-role-only]').forEach(function (el) {
            var roles = (el.getAttribute('data-role-only') || '').split(',');
            el.style.display = hasRole.apply(null, roles) ? '' : 'none';
        });
    }

    // ---------- Bind standard auth form ----------
    function bindAuth() {
        var loginForm = byId('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var username = (byId('username') || {}).value || '';
                var password = (byId('password') || {}).value || '';
                var u = login(username, password);
                var err = byId('login-error');
                if (!u) {
                    if (err) err.textContent = 'Invalid credentials';
                    return;
                }
                if (err) err.textContent = '';
                updateAuthUI();
                if (PG.portal && PG.portal.render) PG.portal.render();
                if (PG.masterPortal && PG.masterPortal.renderUnitList) {
                    try { PG.masterPortal.renderUnitList('unit-list', ''); } catch (e) {}
                }
            });
        }
        var logoutBtn = byId('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function () {
                logout();
                updateAuthUI();
                if (PG.portal && PG.portal.render) PG.portal.render();
            });
        }
    }

    // ---------- Path helpers (for file:// navigation) ----------
    function portalBase() {
        var p = (location.pathname || '').replace(/\\/g, '/');
        if (p.indexOf('/portal/owner/') !== -1 ||
            p.indexOf('/portal/manager/') !== -1 ||
            p.indexOf('/portal/vendor/') !== -1) return '../tenant/';
        if (p.indexOf('/portal/tenant/units/') !== -1) return '../';
        return '';
    }
    function unitsBase() {
        var p = (location.pathname || '').replace(/\\/g, '/');
        if (p.indexOf('/portal/owner/') !== -1 ||
            p.indexOf('/portal/manager/') !== -1 ||
            p.indexOf('/portal/vendor/') !== -1) return '../tenant/units/';
        if (p.indexOf('/portal/tenant/units/') !== -1) return './';
        return 'units/';
    }
    function unitFolderUrl(id) {
        return unitsBase() + encodeURIComponent(id) + '/index.html';
    }
    function tenantPortalUrl(id) {
        var base = portalBase();
        var url = base + 'Tenant_Portal.html';
        if (id) url += '?unit=' + encodeURIComponent(id);
        return url;
    }

    PG.portalCore = {
        DEMO_USERS: DEMO_USERS,
        byId: byId,
        escapeHtml: escapeHtml,
        unitList: unitList,
        getUnit: getUnit,
        searchUnits: searchUnits,
        loadStoredUnits: loadStoredUnits,
        saveStoredUnits: saveStoredUnits,
        saveUnitOverride: saveUnitOverride,
        currentUser: currentUser,
        login: login,
        logout: logout,
        hasRole: hasRole,
        canEdit: canEdit,
        canDelete: canDelete,
        getUnitFiles: getUnitFiles,
        addUnitFile: addUnitFile,
        clearUnitFiles: clearUnitFiles,
        updateAuthUI: updateAuthUI,
        bindAuth: bindAuth,
        portalBase: portalBase,
        unitsBase: unitsBase,
        unitFolderUrl: unitFolderUrl,
        tenantPortalUrl: tenantPortalUrl
    };

    // Keep the master portal API on window.PG when loaded standalone.
    if (!PG.masterPortal) {
        PG.masterPortal = {
            login: login,
            logout: logout,
            currentUser: currentUser,
            canEdit: canEdit,
            canDelete: canDelete,
            loadUnits: loadStoredUnits,
            searchUnits: searchUnits,
            saveUnits: saveStoredUnits
        };
    }
})();
