/* Core: modal open/close helpers. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function openModal(id) {
        var el = document.getElementById(id);
        if (el) el.classList.add('active');
    }

    function closeModal(id) {
        var el = document.getElementById(id);
        if (el) el.classList.remove('active');
    }

    function showDemoModal() { openModal('demo-modal'); }
    function showPlaidLink() { openModal('plaid-modal'); }

    PG.modal = {
        open: openModal,
        close: closeModal,
        showDemo: showDemoModal,
        showPlaidLink: showPlaidLink
    };

    window.closeModal = closeModal;
    window.showDemoModal = showDemoModal;
    window.showPlaidLink = showPlaidLink;

    // Close on backdrop click.
    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.modal').forEach(function (modal) {
            modal.addEventListener('click', function (e) {
                if (e.target === modal) modal.classList.remove('active');
            });
        });
    });
})();
