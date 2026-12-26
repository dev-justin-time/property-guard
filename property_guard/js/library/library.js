/* Library: sidebar navigation and form library UI helpers. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function initSidebarLinks() {
        document.querySelectorAll('.sidebar-link').forEach(function (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                var target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    PG.library = {
        initSidebarLinks: initSidebarLinks
    };

    document.addEventListener('DOMContentLoaded', initSidebarLinks);
})();
