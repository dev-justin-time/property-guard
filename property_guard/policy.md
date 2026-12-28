# PropertyGuard — Code Organisation and Style Policy
dm.justin.time@gmail.com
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

### 1.3a Governing law on forms
Every form in `library/` must carry a `legal-authority` block (styled in `css/print-forms.css`) that names the law, ordinance, code or regulation that governs the form and links to the matching entry in `property law/property law.html` (`#form-<file-name>`). Keep the matching record in `js/law/property-law-data-*.js` in sync when a form is added or changed. The reference page lives in the folder `property law/` and the document has the same name: `property law/property law.html`.

### 1.4 Page-specific UI chrome
Small, page-only style rules (for example icon rendering utilities) may remain inline only when they are not reusable. Reusable rules must move into `css/propertyguard.css`.

### 1.5 Brand mark (always gold)
The brand mark in the tenant portal sidebar — the `verified_user` icon, the "PropertyGuard" wordmark, and the "Resident Portal" label — must always use the gold colour (`text-gold` / `text-gold`). This rule has priority over any page theme or colour schema and must not be overridden.

## 2. JavaScript Policy

### 2.1 Centralised by domain
All JavaScript lives in `js/`, grouped by domain:
- `js/tailwind-config.js` — platform Tailwind theme (dark 900–600, gold).
- `js/core/` — shared core: `navigation.js`, `modal.js`, `auth.js`, `onboarding.js`.
- `js/owner/` — `owner-dashboard.js`.
- `js/manager/` — `manager-portal.js`.
- `js/library/` — `forms.js`, `library.js`.
- `js/tenant/` — tenant portal domain (e.g. `tailwind-config.js` for the Material 3 light/dark theme).
- `js/finance/` — finance domain: `finance-core.js` (shared vendor order, capital, expense and filing data), `cpa-core.js` (tax rules, schedule and calculators), `vendor-orders.js`, `capital-tracker.js`, `cpa-tax.js`, `pl-worksheet.js`, `liability-tracker.js` and `dashboard-widgets.js`.
- `js/law/` — California property law domain: `property-law-data.js` plus data part files (`property-law-data-*.js`) hold the topic, tag and governing-law record for every library form; `property-law.js` renders the reference page.
- `js/rentals/` — short-term rental domain: `rental-core.js` (listings, bookings, channels, cleaning vendors, jobs; `localStorage` key `pg_rentals_v1`), `rental-ui.js` (shared cards, detail view, modal), page scripts (`rental-public.js`, `rental-admin.js`, `rental-tenant.js`, `rental-cleaning.js`) and `rental-widgets.js` (dashboard widgets).

### 2.2 Plain scripts, no modules
Pages may be opened via `file://`, which blocks ES modules. Use plain IIFE scripts (`(function () { 'use strict'; ... })();`). No `import`/`export`.

### 2.3 Namespace and globals
Each file attaches its API to `window.PG` (for example `PG.onboarding`) and also exposes the original global function names on `window` (for example `showPage`, `showLoginModal`), so existing inline `onclick="..."` attributes keep working.

### 2.4 Relative paths
- Root pages load scripts with `js/...`.
- Subfolder pages load scripts with `../js/...`.

### 2.4a Portal folders and shared portal JS
Role portal pages live under `portal/<role>/` (vendor, owner, manager, tenant). Tenant files live under `portal/tenant/`, with per-unit folders under `portal/tenant/units/<unit-id>/`. Shared portal logic lives in `js/portal/portal-core.js` (auth, units, files) and `js/portal/portal.js` (rendering, search, uploads, camera streaming), reused across all portals. Unit registry lives in `js/tenant/units-data.js`. Short-term rental pages live under `portal/<role>/short-term-rentals/` and `portal/public/ShortTermRentals.html`; shared rental CSS lives in `portal/assets/css/rentals.css`.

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


## 4. SOP Content Policy

The SOP binder lives in `sop/`. Any additional data or text added to it must follow `sop/SOP_CONTENT_POLICY.md`:
- Every new statement must be verifiable against an authoritative source for the current year.
- Keep the "Policy / Procedure / Who to Call / Associated Forms" structure.
- Link Associated Forms to existing files in `library/`; create missing forms first.
- Re-verify numeric values (minimum wage, rent caps, deposit limits, fees, lodging credit caps) each calendar year and update the "Compliance Verification" section.
- Do not remove sections without owner approval; mark deprecated content as "Deprecated (YYYY)".
- The Emergency Response Matrix (Section 8) must remain printable.


## 3. Settings and Requirements Carried Forward

- No build step. The webapp runs by opening HTML files directly in a browser.
- Works offline-ish via `file://` (no module CORS issues).
- Keep all existing behaviour; refactoring must not add or remove features.
- `showAddPropertyModal` and similar undefined handlers are left as-is; not a regression.
- Printable output stays black and white per section 1.3.
- `library/form.html` keeps one inline `<style>` block for library UI chrome only.
