/* PropertyGuard Site Style Engine
   Centralizes CSS loading and theme logic for all platform pages.
   Usage: <script src=".../css/style-engine.js"></script> in <head>.
   Printable docs, PDFs and forms must NOT use this engine; they use print-forms.css (black and white). */
(function () {
    'use strict';

    // Resolve the base URL of this script so CSS loads from the same folder
    // regardless of whether the page lives at the project root or under /library.
    var script = document.currentScript;
    var base = '';
    if (script && script.src) {
        base = script.src.replace(/style-engine\.js(?:\?.*)?$/, '');
    }

    var cssHref = base + 'propertyguard.css';

    // Inject the shared stylesheet once.
    function injectStylesheet() {
        var existing = document.querySelector('link[data-pg-style="site"]');
        if (existing) return existing;
        // Also detect a direct <link> to the same CSS to avoid a duplicate request.
        var links = document.querySelectorAll('link[rel="stylesheet"]');
        for (var i = 0; i < links.length; i++) {
            if (links[i].href && links[i].href.indexOf('propertyguard.css') !== -1) {
                links[i].setAttribute('data-pg-style', 'site');
                return links[i];
            }
        }
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssHref;
        link.setAttribute('data-pg-style', 'site');
        // Insert before any existing stylesheet to keep cascade predictable.
        var head = document.head || document.getElementsByTagName('head')[0];
        var firstLink = head.querySelector('link[rel="stylesheet"]');
        if (firstLink) {
            head.insertBefore(link, firstLink);
        } else {
            head.appendChild(link);
        }
        return link;
    }

    // Theme tokens centralized here (single source of truth).
    var theme = {
        colors: {
            dark: { 900: '#0a0a0a', 800: '#1a1a1a', 700: '#2a2a2a', 600: '#3a3a3a' },
            gold: { light: '#f4e4c1', DEFAULT: '#d4af37', dark: '#b8941f' }
        }
    };

    // Expose a small API for pages that need to react to style changes.
    var engine = {
        cssHref: cssHref,
        theme: theme,
        ready: false,
        onReady: function (cb) {
            if (typeof cb === 'function') {
                if (engine.ready) { cb(); } else { engine._callbacks.push(cb); }
            }
        },
        _callbacks: []
    };

    function markReady() {
        engine.ready = true;
        engine._callbacks.forEach(function (cb) { try { cb(); } catch (e) {} });
        engine._callbacks = [];
    }

    // Inject as early as possible.
    if (document.head) {
        injectStylesheet();
    } else {
        document.addEventListener('DOMContentLoaded', injectStylesheet);
    }

    // Mark ready after stylesheet load (best effort).
    var link = injectStylesheet();
    if (link && link.sheet) {
        markReady();
    } else if (link) {
        link.addEventListener('load', markReady);
        link.addEventListener('error', markReady);
    }
    // Fallback: mark ready on DOMContentLoaded.
    document.addEventListener('DOMContentLoaded', function () {
        if (!engine.ready) markReady();
    });

    // Global handle.
    window.PropertyGuardStyle = engine;
})();
