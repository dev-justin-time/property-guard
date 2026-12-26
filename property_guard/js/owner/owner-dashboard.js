/* Owner: owner dashboard section switching. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function showOwnerSection(section) {
        document.querySelectorAll('.owner-section').forEach(function (s) {
            s.classList.add('hidden');
        });
        var target = document.getElementById('owner-' + section + '-section');
        if (target) target.classList.remove('hidden');

        document.querySelectorAll('.sidebar-item').forEach(function (i) {
            i.classList.remove('active', 'text-white');
            i.classList.add('text-gray-400');
        });

        var source = (window.event && window.event.currentTarget) || null;
        if (source) {
            source.classList.add('active', 'text-white');
            source.classList.remove('text-gray-400');
        }
    }

    PG.owner = {
        showSection: showOwnerSection
    };

    window.showOwnerSection = showOwnerSection;
})();
