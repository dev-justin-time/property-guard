/* Core: login, logout and login modal tabs. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function switchLoginTab(type) {
        ['owner', 'manager', 'tenant'].forEach(function (t) {
            var tab = document.getElementById('login-' + t + '-tab');
            if (!tab) return;
            if (t === type) {
                tab.classList.add('gold-gradient', 'text-dark-900');
                tab.classList.remove('bg-dark-700', 'text-gray-300');
            } else {
                tab.classList.remove('gold-gradient', 'text-dark-900');
                tab.classList.add('bg-dark-700', 'text-gray-300');
            }
        });
    }

    function showLoginModal(type) {
        PG.modal.open('login-modal');
        switchLoginTab(type);
    }

    function handleLogin() {
        var activeTab = document.querySelector('[id^="login-"][id$="-tab"].gold-gradient');
        var type = activeTab ? activeTab.id.replace('login-', '').replace('-tab', '') : 'owner';
        PG.modal.close('login-modal');
        PG.nav.showPortal(type);
    }

    function logout() {
        if (confirm('Are you sure you want to sign out?')) {
            PG.nav.showLanding();
        }
    }

    PG.auth = {
        showLoginModal: showLoginModal,
        switchLoginTab: switchLoginTab,
        handleLogin: handleLogin,
        logout: logout
    };

    window.showLoginModal = showLoginModal;
    window.switchLoginTab = switchLoginTab;
    window.handleLogin = handleLogin;
    window.logout = logout;
})();
