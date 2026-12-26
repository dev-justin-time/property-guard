/* Manager: live clock in the manager portal. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function updateManagerClock() {
        var portal = document.getElementById('manager-portal');
        var clockEl = document.querySelector('#manager-portal .text-2xl.font-bold');
        if (clockEl && portal && portal.classList.contains('active')) {
            var now = new Date();
            var start = new Date();
            start.setHours(8, 2, 0);
            var diff = now - start;
            var hrs = Math.floor(diff / 3600000);
            var mins = Math.floor((diff % 3600000) / 60000);
            var secs = Math.floor((diff % 60000) / 1000);
            clockEl.textContent = hrs + ':' +
                String(mins).padStart(2, '0') + ':' +
                String(secs).padStart(2, '0');
        }
    }

    PG.manager = {
        updateClock: updateManagerClock
    };

    window.updateManagerClock = updateManagerClock;

    document.addEventListener('DOMContentLoaded', function () {
        if (document.getElementById('manager-portal')) {
            setInterval(updateManagerClock, 1000);
        }
    });
})();
