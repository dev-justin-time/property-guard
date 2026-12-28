/* PropertyGuard Portal UI
   Shared rendering helpers for role portals and unit folders.
   Plain IIFE, no modules (file:// safe). */
(function () {
    'use strict';
    var PG = window.PG = window.PG || {};
    var core = PG.portalCore || {};
    var byId = core.byId || function (id) { return document.getElementById(id); };

    function escapeHtml(s) { return (core.escapeHtml || (function (x) { return x; }))(s); }

    function unitsBase() { return (core.unitsBase ? core.unitsBase() : 'units/'); }
    function unitFolderUrl(id) { return (core.unitFolderUrl ? core.unitFolderUrl(id) : (unitsBase() + encodeURIComponent(id) + '/index.html')); }
    function tenantPortalUrl(id) { return (core.tenantPortalUrl ? core.tenantPortalUrl(id) : ('Tenant_Portal.html?unit=' + encodeURIComponent(id))); }

    function renderUnitGrid(containerId, query, base) {
        var el = byId(containerId);
        if (!el) return;
        var units = (core.searchUnits || function () { return []; })(query);
        if (!units.length) {
            el.innerHTML = '<p class="font-body text-body-sm text-gray-400">No units found.</p>';
            return;
        }
        var ub = base || unitsBase();
        el.innerHTML = units.map(function (u) {
            var id = u.id || u.unitId;
            var url = (base ? base : unitsBase()) + encodeURIComponent(id) + '/index.html';
            // normalise: if base provided as full prefix already containing filename pattern? keep simple
            if (base && base.indexOf('/index.html') === -1 && base.slice(-1) !== '/') {
                url = base + '/' + encodeURIComponent(id) + '/index.html';
            }
            var tenant = u.tenant || u.tenantName || '';
            var property = u.property || '';
            var manager = u.manager || '';
            var plate = u.plate || u.licencePlate || '';
            var rent = u.rent || u.rentAmount || '';
            return '<div class="p-3 rounded-xl bg-dark-700 border border-gold/20 flex flex-col gap-1">' +
                '<div class="flex items-center justify-between">' +
                '<a href="' + url + '" class="font-label text-label-md text-white hover:text-gold">' + escapeHtml(id) + ' — ' + escapeHtml(tenant) + '</a>' +
                '<a href="' + tenantPortalUrl(id) + '" class="text-gold text-sm hover:underline">Tenant Portal</a>' +
                '</div>' +
                '<span class="font-body text-body-sm text-gray-400">' + escapeHtml(property) + (manager ? ' • ' + escapeHtml(manager) : '') + '</span>' +
                '<span class="font-body text-body-sm text-gray-400">Plate: ' + escapeHtml(plate) + (rent ? ' • Rent: $' + escapeHtml(rent) : '') + '</span>' +
                '</div>';
        }).join('');
    }

    function initUnitSearch(inputId, gridId, base) {
        var input = byId(inputId);
        if (!input) return;
        input.addEventListener('input', function () {
            renderUnitGrid(gridId, input.value, base);
        });
        renderUnitGrid(gridId, '', base);
    }

    function initCameraStreaming(videoId, urlInputId, loadBtnId) {
        var video = byId(videoId);
        var btn = byId(loadBtnId);
        if (!video) return;
        if (btn) {
            btn.addEventListener('click', function () {
                var url = (byId(urlInputId) || {}).value || '';
                if (!url) return;
                video.src = url;
                video.load();
            });
        }
    }

    function recordUpload(unitId, category, input) {
        if (!input || !input.files || !input.files.length) return;
        Array.prototype.forEach.call(input.files, function (f) {
            if (core.addUnitFile) core.addUnitFile(unitId, category, f.name);
        });
        renderUploadList(unitId, category);
    }

    function renderUploadList(unitId, category) {
        var el = byId('upload-list-' + category);
        if (!el) return;
        var files = (core.getUnitFiles ? core.getUnitFiles(unitId)[category] : []) || [];
        el.innerHTML = files.map(function (f) {
            return '<li class="font-body text-body-sm text-gray-400 flex items-center gap-2"><span class="material-symbols-outlined text-[14px]">description</span>' + escapeHtml(f.name) + '</li>';
        }).join('');
    }

    function initUnitFolder(unit) {
        if (!unit) return;
        // merge stored override
        var rec = (core.getUnit ? core.getUnit(unit.id || unit.unitId) : null);
        if (rec) unit = Object.assign({}, unit, rec);
        var title = byId('unit-title');
        if (title) title.textContent = (unit.id || unit.unitId) + ' Folder';
        var sub = byId('unit-subtitle');
        if (sub) sub.textContent = (unit.property || '') + ' • ' + (unit.tenant || unit.tenantName || '') + ' • Documents, forms and uploads (read-only for tenant)';
        // camera streaming
        initCameraStreaming('camera-video', 'camera-url', 'camera-load');
        // upload inputs
        document.querySelectorAll('input[type="file"][data-upload]').forEach(function (inp) {
            var cat = inp.getAttribute('data-upload');
            inp.addEventListener('change', function () {
                recordUpload(unit.id || unit.unitId, cat, inp);
            });
            renderUploadList(unit.id || unit.unitId, cat);
        });
    }

    PG.portal = {
        renderUnitGrid: renderUnitGrid,
        initUnitSearch: initUnitSearch,
        initCameraStreaming: initCameraStreaming,
        recordUpload: recordUpload,
        renderUploadList: renderUploadList,
        initUnitFolder: initUnitFolder,
        render: function () {
            var grid = byId('unit-grid');
            if (grid) renderUnitGrid('unit-grid', (byId('unit-search') || {}).value || '');
        }
    };

    window.PG_PORTAL = PG.portal;
})();
