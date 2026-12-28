/* PropertyGuard — California Property Law reference: core registry.
   The law page (property law/property law.html) and the form authority blocks
   both read this data. Each form record names its topic, tags and the law
   (citation + plain-English requirement) that governs it.
   Law pairs are stored as [citation, note]. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    var topics = [
        { id: 'leasing', name: 'Leasing & Rental Agreements', blurb: 'Lease terms, renewals, addenda and tenancy records.' },
        { id: 'rent', name: 'Rent, Fees & Rent Control', blurb: 'Rent increases, caps, LA RSO, late fees and payment notices.' },
        { id: 'eviction', name: 'Eviction, Notices & Court Process', blurb: 'Notices to pay, cure, vacate and terminate, plus unlawful detainer steps.' },
        { id: 'deposits', name: 'Security Deposits & Move-Out', blurb: 'Deposit limits, inspections, itemized statements and abandoned property.' },
        { id: 'habitability', name: 'Habitability, Repairs & Entry', blurb: 'Repair duties, maintenance requests, entry notice and access.' },
        { id: 'screening', name: 'Applications, Screening & Fair Housing', blurb: 'Applications, screening fees, reports, adverse action and listings.' },
        { id: 'disclosures', name: 'Required Disclosures', blurb: 'State and federal disclosures given to tenants and buyers.' },
        { id: 'safety', name: 'Health, Safety & Environmental', blurb: 'Lead, mold, smoke and CO alarms, pests and workplace safety.' },
        { id: 'sale', name: 'Property Sale & Transfer', blurb: 'TDS, natural hazard, rent roll, deposit transfer and ownership notices.' },
        { id: 'ellis', name: 'Ellis Act Withdrawals', blurb: 'Withdrawal from the rental market, tenant notice and relocation.' },
        { id: 'privacy', name: 'Privacy, Records & Legal Process', blurb: 'Data security, breach notice, subpoenas and access logs.' },
        { id: 'payments', name: 'Payments, Banking & Consumer Fees', blurb: 'ACH, cards, wires, NSF checks, refunds and vendor payouts.' },
        { id: 'employment', name: 'Employment, Payroll & Wage Rules', blurb: 'Manager agreements, wage statements, meal breaks and expenses.' },
        { id: 'tax', name: 'Taxes, Licenses & Filings', blurb: 'Payroll taxes, property tax, W-2/1099 and business filings.' },
        { id: 'management', name: 'Management, Accounting & Trust Funds', blurb: 'Management agreement, owner statements, trust accounts and audits.' },
        { id: 'operations', name: 'Maintenance, Vendors & Risk', blurb: 'Work orders, vendors, insurance, incidents and service logs.' },
        { id: 'accessibility', name: 'Accessibility & Accommodations', blurb: 'ADA audits, reasonable accommodation requests and decisions.' }
    ];

    var forms = [];

    var PL = PG.propertyLaw = {
        title: 'California Property Law',
        updated: 'December 28, 2026',
        topics: topics,
        forms: forms,
        /** Append form records loaded from the data part files. */
        addForms: function (list) {
            for (var i = 0; i < list.length; i++) { forms.push(list[i]); }
        }
    };
})();
