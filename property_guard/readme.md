
 # PropertyGuard — Complete Multi-Portal Webapp

## 🎯 What's Included in This Complete Webapp

### 📱 **Three Full Portals**
1. **Owner Dashboard** — Desktop-optimized with side navigation, stats cards, compliance alerts, manager oversight, payments, payroll, vendors, tax filings
2. **Manager Portal** — Mobile-first with bottom nav, live time clock, break compliance, task logging, work orders
3. **Tenant Portal** — Mobile-first with rent status, payment history, repair requests, lease info

### 💳 **Complete Payment System UI**
- **ACH via Plaid** — Bank linking modal with 12,000+ institution support
- **Wire Transfer** — Manual entry for large transactions
- **Card Payments** — Stripe-ready credit/debit card forms
- **Tax Payments** — 941, DE 9, property tax, W-2/1099 tracking
- **Vendor Payments** — License/COI verification + ACH payout

### 🎨 **Design System**
- **Dark Mode** — Rich blacks (#0a0a0a → #3a3a3a)
- **Metallic Gold** — Gradient from #f4e4c1 → #d4af37 → #b8941f
- **Gold borders**, gradient buttons, pulse animations
- **Professional typography** — Inter font family
- **Consistent components** — Cards, badges, modals, forms

### 🚀 **Onboarding Flow**
5-step wizard: Account Type → Business Info → Plan Selection → Payment Setup → Complete

### ⚡ **Interactive Features**
- Live manager clock (updates every second)
- Tab-based navigation in all portals
- Modal system (login, demo, Plaid link)
- Form validation states
- Smooth transitions and hover effects
- Mobile-responsive bottom navigation

### 🧾 **Owner Finance, CPA and Liability Tools (in `portal/owner/`)**
- **Vendor Orders & Autopay** (`payments/VendorOrdersAutopay.html`) — defined online orders, preapproved users, autopay per vendor and owner limits.
- **Capital Tracker** (`finance/CapitalTracker.html`) — all capital tracked per category; capital orders post here automatically.
- **CPA Tax Center** (`finance/CpaTaxCenter.html`) — filing tracker, payroll/FICA/EDD/workers' comp calculators and expense reports for EDD, LA City, LA County, state sales tax and FICA.
- **P&L Worksheet & Tax Planner** (`finance/PlWorksheet.html`) — real-time P&L, gross to net, living trust checklist, death tax estimator and top 25 cost/tax tips.
- **Liability Trigger Tracker** (`finance/LiabilityTriggerTracker.html`) — common and edge-case triggers with cost, fee, savings, legality, rules and lawful options.
- **Sale, Ellis Act & Rent Control Forms** (`compliance/SaleRentControlForms.html`) — 14 printable forms linked from `library/property-sale/`, `library/ellis-act/` and `library/rent-control/`.

### ⚖️ **California Property Law Reference (in `property law/`)**
- **`property law/property law.html`** — California property law document organised by topic, with search, tag filters and A–Z indexes of forms, laws and tags. It links to all 139 forms.
- **Every form is backed by its law** — each form in `library/` now has a **Governing Law** block that names the statute, ordinance or code that governs it and links back to the matching entry in the Property Law reference.
- Open it from the form library sidebar link or the form library header.

### 🏡 **Short-Term Rentals (Public Stays and Listing Portals)**
- **Public stays portal** (`portal/public/ShortTermRentals.html`) — public search, filters, listing details with photo tour, live quote and direct booking (instant book or request).
- **Owner listing portal** (`portal/owner/short-term-rentals/OwnerListingPortal.html`) — listings, bookings, channel connections (Airbnb, VRBO, Booking.com), cleaning vendor setup, jobs and owner settings.
- **Manager listing portal** (`portal/manager/short-term-rentals/ListingManager.html`) — create and publish listings, approve requests, sync channels and schedule turnovers.
- **Tenant listing access** (`portal/tenant/short-term-rentals/TenantListingAccess.html`) — read-only unit listing view, reserved dates (no guest names), blackout holds and tenant stay requests.
- **Cleaning vendor setup** (`portal/vendor/short-term-rentals/CleaningVendorSetup.html`) — vendor profile, rates, setup checklist, activation and turnover jobs.
- **Logic** lives in `js/rentals/` (`rental-core.js` plus page scripts and `rental-widgets.js`). Data is stored in browser `localStorage` under `pg_rentals_v1`. Confirmed stays create checkout-day cleaning jobs; marking a job done posts the cleaning pay to the finance expense ledger. Channel sync is a local demo record, not a live platform connection. Short-term rental rules and tax rates vary by city and are not legal or tax advice.
- **Dashboard widgets** show short-term rental revenue and stays (owner), turnovers and requests (manager), listing access (tenant) and cleaning jobs (vendor).

### 🏛️ **California Compliance Built-In**
- AB 1482 / LA RSO tracking
- Wage Order 5 lodging credit
- LC § 226 pay stub requirements
- CA Civ. Code § 1748.1 card surcharge caps
- ACH RENT SEC code for lower returns

**Save this as `index.html` and open in any browser — everything works immediately with no build step required.**