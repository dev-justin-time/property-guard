# PropertyGuard — Code Organisation and Style Policy

This document records the settings and requirements for how CSS and JavaScript are organised across the PropertyGuard webapp.

## 1. CSS Policy

### 1.1 Centralised CSS folder
All platform CSS lives in `css/`:
- `css/propertyguard.css` — shared platform styles (gold theme, cards, sidebar, modal, icon utilities).
- `css/style-engine.js` — site style engine. Injects `propertyguard.css` once, resolves its base URL from `document.currentScript.src`, exposes `window.PropertyGuardStyle`.
- `css/print-forms.css` — styles for printable documents, PDFs and forms. Black and white only.

### 1.2 Platform pages
Every platform HTML page must link the central CSS and load the style engine, using relative paths:
- Root pages (e.g. `index.html`, `Tenant_Portal.html`): `css/propertyguard.css` and `css/style-engine.js`.
- Pages under a subfolder (e.g. `library/form.html`): `../css/propertyguard.css` and `../css/style-engine.js`.

### 1.3 Print and forms policy (black and white)
All printable documents, PDFs and forms must be standard black and white. They must use `css/print-forms.css` and must not use `propertyguard.css`, the style engine, or any coloured platform theme. This rule has priority over the platform theme.

### 1.4 Page-specific UI chrome
Small, page-only style rules (for example icon rendering utilities) may remain inline only when they are not reusable. Reusable rules must move into `css/propertyguard.css`.

## 2. JavaScript Policy

### 2.1 Centralised by domain
All JavaScript lives in `js/`, grouped by domain:
- `js/tailwind-config.js` — platform Tailwind theme (dark 900–600, gold).
- `js/core/` — shared core: `navigation.js`, `modal.js`, `auth.js`, `onboarding.js`.
- `js/owner/` — `owner-dashboard.js`.
- `js/manager/` — `manager-portal.js`.
- `js/library/` — `forms.js`, `library.js`.
- `js/tenant/` — tenant portal domain (e.g. `tailwind-config.js` for the Material 3 light/dark theme).

### 2.2 Plain scripts, no modules
Pages may be opened via `file://`, which blocks ES modules. Use plain IIFE scripts (`(function () { 'use strict'; ... })();`). No `import`/`export`.

### 2.3 Namespace and globals
Each file attaches its API to `window.PG` (for example `PG.onboarding`) and also exposes the original global function names on `window` (for example `showPage`, `showLoginModal`), so existing inline `onclick="..."` attributes keep working.

### 2.4 Relative paths
- Root pages load scripts with `js/...`.
- Subfolder pages load scripts with `../js/...`.

### 2.5 Tailwind config
Load the Tailwind CDN first, then the domain Tailwind config file. The platform config (`js/tailwind-config.js`) is shared by platform pages. A domain may keep its own config when its theme differs (for example the tenant portal's `js/tenant/tailwind-config.js`).

### 2.6 Script order
Load in this order in `<head>`:
1. Tailwind CDN.
2. Domain Tailwind config.
3. Font and icon links.
4. `css/propertyguard.css` and `css/style-engine.js`.
5. Domain scripts (core first, then owner/manager/tenant/library).

### 2.7 Guarded DOM access
Scripts must guard DOM access with null checks (for example `byId(id)` checks) and only start timers or listeners when the relevant element exists, so files can be shared across pages safely.

## 3. Settings and Requirements Carried Forward

- No build step. The webapp runs by opening HTML files directly in a browser.
- Works offline-ish via `file://` (no module CORS issues).
- Keep all existing behaviour; refactoring must not add or remove features.
- `showAddPropertyModal` and similar undefined handlers are left as-is; not a regression.
- Printable output stays black and white per section 1.3.
- `library/form.html` keeps one inline `<style>` block for library UI chrome only.
