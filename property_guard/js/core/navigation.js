/* Core: page navigation between top-level pages. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function showPage(pageId) {
        var target = document.getElementById(pageId);
        if (!target) return;
        document.querySelectorAll('.page').forEach(function (p) {
            p.classList.remove('active');
        });
        target.classList.add('active');
        window.scrollTo(0, 0);
    }

    function showLanding() { showPage('landing-page'); }

    function showPortal(type) {
        if (type === 'owner') showPage('owner-dashboard');
        else if (type === 'manager') showPage('manager-portal');
        else if (type === 'tenant') showPage('tenant-portal');
    }

    PG.nav = {
        showPage: showPage,
        showLanding: showLanding,
        showPortal: showPortal
    };

    // Keep the global names used by inline HTML attributes.
    window.showPage = showPage;
    window.showLanding = showLanding;
    window.showPortal = showPortal;

    // Start on the landing page when present.
    document.addEventListener('DOMContentLoaded', function () {
        if (document.getElementById('landing-page')) showLanding();
    });
})();
