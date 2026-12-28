/* PropertyGuard Liability Trigger Tracker
   Common and edge-case triggers with cost, fee, savings, legality, rules and
   lawful options. Users track status and notes in localStorage. */
(function () {
  'use strict';

  var PG = window.PG = window.PG || {};
  var fin = PG.finance;
  var $ = function (id) { return document.getElementById(id); };
  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; }); }

  var STORE_KEY = 'pg_liability_v1';
  var CATEGORIES = ['Habitability', 'Rent Control & Eviction', 'Sale & Ellis Act', 'Employment', 'Fair Housing', 'Safety & Code', 'Tax & Payroll', 'Vendors & Contracts', 'Data & Privacy', 'Estate & Ownership Edge Cases'];

  var TRIGGERS = [
    // ---------- Habitability ----------
    { id: 'h1', cat: 'Habitability', sev: 'High', title: 'No heat or hot water', condition: 'Heating system fails or the water heater is out and not repaired.', cost: 'Relocation, rent withholding, city inspection, repair bill.', fee: 'Emergency repair call and parts.', savings: 'Avoid relocation and rent loss by fixing in 24–48 hours.', legal: 'Illegal', rules: 'Civ. Code §1941.1; LA Housing Code.', loophole: 'Act fast, document the repair, and offer a temporary alternative in writing.' },
    { id: 'h2', cat: 'Habitability', sev: 'High', title: 'Habitability defect ignored after written notice', condition: 'Tenant gives written notice of a substandard condition and the owner does not repair.', cost: 'Repair-and-deduct, rent withholding, civil damages and attorney fees.', fee: 'Licensed repair within the notice period.', savings: 'Avoid rent loss and damages with a fast repair log.', legal: 'Illegal', rules: 'Civ. Code §§1941.1, 1942, 1942.4.', loophole: 'Keep a dated repair log and answer every notice in writing. Most defects are cheaper early.' },
    { id: 'h3', cat: 'Habitability', sev: 'High', title: 'Mold or water intrusion not addressed', condition: 'Visible mold, leaks or damp walls that are not fixed or disclosed.', cost: 'Remediation, relocation, habitability and personal injury claims.', fee: 'Leak repair and certified remediation.', savings: 'Stop repeat water damage and tenant claims.', legal: 'Illegal', rules: 'Civ. Code §1941.1; Health & Safety Code §17920 et seq.', loophole: 'Fix the moisture source first, dry the area, and keep test results.' },
    { id: 'h4', cat: 'Habitability', sev: 'Medium', title: 'Bed bugs not disclosed or treated', condition: 'Unit has bed bugs and the lease does not disclose or the owner delays treatment.', cost: 'Treatment, relocation, tenant claims, spread to other units.', fee: 'Licensed pest control treatment.', savings: 'Stop the infestation from spreading building-wide.', legal: 'Conditional', rules: 'CA bed bug disclosure law; local health code.', loophole: 'Disclose in the lease and treat promptly with a licensed pest company.' },
    { id: 'h5', cat: 'Habitability', sev: 'High', title: 'Missing smoke or CO alarms', condition: 'Unit lacks working smoke and carbon monoxide alarms.', cost: 'Fines, injury liability, insurance claim denial.', fee: '$20–$50 per alarm.', savings: 'Avoid injury claims and protect coverage.', legal: 'Illegal', rules: 'Health & Safety Code §13113.7, §17926.', loophole: 'Install sealed 10-year units and log periodic tests.' },
    { id: 'h6', cat: 'Habitability', sev: 'Medium', title: 'Unpermitted work or known code violation', condition: 'Unpermitted construction is discovered at inspection or sale.', cost: 'Fines, rework, permit fees, price cut in escrow.', fee: 'Permits and licensed contractor.', savings: 'Avoid failed inspection or delayed closing.', legal: 'Conditional', rules: 'Local building code; Civ. Code §1102 disclosure.', loophole: 'Pull permits before work and disclose known violations on the TDS.' },

    // ---------- Rent control & eviction ----------
    { id: 'r1', cat: 'Rent Control & Eviction', sev: 'High', title: 'Rent increase above the LA RSO cap', condition: 'A rent-stabilized unit is raised above the yearly LAHD cap.', cost: 'Overcharge refund, rent rollback, penalties.', fee: 'Recalculate the lawful rent.', savings: 'Avoid a rent reduction order and tenant claim.', legal: 'Illegal', rules: 'LA RSO; cap 3% for Jul 1, 2026 – Jun 30, 2027 (confirm current LAHD notice).', loophole: 'Check the cap before every notice. One verified increase per year is lawful.' },
    { id: 'r2', cat: 'Rent Control & Eviction', sev: 'High', title: 'AB 1482 increase over 5% + CPI or over 10%', condition: 'Covered unit is raised above the annual cap, or a >10% increase gets less than 90 days notice.', cost: 'Increase is void; refund of overpayment.', fee: 'Re-serve a compliant notice.', savings: 'Avoid refund and tenant claims.', legal: 'Illegal', rules: 'Civ. Code §1947.12.', loophole: 'New construction under 15 years and certain single-family / condo units (not owned by an LLC) may be exempt with the required notice.' },
    { id: 'r3', cat: 'Rent Control & Eviction', sev: 'High', title: 'Termination without just cause', condition: 'Tenant is asked to leave without a valid at-fault or no-fault just cause and proper notice.', cost: 'Wrongful eviction damages, relocation, attorney fees.', fee: 'Attorney review and relocation.', savings: 'Avoid a wrongful eviction suit.', legal: 'Illegal', rules: 'Civ. Code §1946.2 (AB 1482); LA RSO just-cause rules.', loophole: 'Confirm the exemption before acting. Document at-fault cause with evidence and serve the correct notice.' },
    { id: 'r4', cat: 'Rent Control & Eviction', sev: 'High', title: 'Self-help eviction (locks, utilities, belongings)', condition: 'Owner changes locks, shuts off utilities or removes property without a court order.', cost: 'Actual damages plus statutory penalties; possible criminal exposure.', fee: 'Attorney and unlawful detainer filing.', savings: 'Avoid large statutory damages by using the court process.', legal: 'Illegal', rules: 'Civ. Code §789.3; CCP §1161.', loophole: 'No lawful shortcut. Serve proper notices and file an unlawful detainer.' },
    { id: 'r5', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'Retaliation after a tenant complaint', condition: 'Rent increase, eviction or service cut after the tenant reports a condition or exercises a right.', cost: 'Damages, rent rollback, penalties.', fee: 'Attorney review.', savings: 'Avoid a retaliation claim with dated records.', legal: 'Illegal', rules: 'Civ. Code §1942.5.', loophole: 'Show a lawful, independent business reason with records made before the complaint.' },
    { id: 'r6', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'Rent increase notice too short', condition: '30-day or 90-day notice period is not met before the increase starts.', cost: 'Delayed increase and a defective notice.', fee: 'Re-serve the notice correctly.', savings: 'Avoid restarting the clock.', legal: 'Illegal unless corrected', rules: 'Civ. Code §827; LA RSO requires 30 days.', loophole: 'Serve early. Use 90 days for increases over 10% on non-RSO units.' },
    { id: 'r7', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'RSO unit not registered', condition: 'LA RSO unit is rented without the annual registration or fee paid.', cost: 'No rent increase allowed; refunds; LAHD fines.', fee: 'Annual RSO registration fee.', savings: 'Preserve the annual increase and good standing.', legal: 'Conditional', rules: 'LA RSO; LA Municipal Code.', loophole: 'Register every unit each year before serving an increase.' },
    { id: 'r8', cat: 'Rent Control & Eviction', sev: 'High', title: 'Ellis Act withdrawal with improper notice or relocation', condition: 'Owner withdraws units without LAHD filing, proper tenant notices or relocation payment.', cost: 'Relocation, penalties, civil liability.', fee: 'Attorney plus relocation.', savings: 'Avoid fines and a 5-year re-rental ban.', legal: 'Conditional', rules: 'Gov. Code §7060 et seq.; LA RSO; LAHD filing.', loophole: 'No shortcut. Plan the LAHD filing, tenant notices, relocation and 5-year re-rental restriction.' },
    { id: 'r9', cat: 'Rent Control & Eviction', sev: 'High', title: 'Security deposit kept past 21 days', condition: 'Deposit or itemized statement is not returned within 21 days after move-out.', cost: 'Up to twice the deposit for bad faith, plus costs.', fee: 'Itemized statement with receipts.', savings: 'Avoid the 2× penalty.', legal: 'Illegal', rules: 'Civ. Code §1950.5.', loophole: 'Send the itemized statement and receipts within 21 days. Deduct only lawful amounts.' },
    { id: 'r10', cat: 'Rent Control & Eviction', sev: 'Low', title: 'Screening fee over the cap or no receipt', condition: 'Application screening fee is above the statutory cap or no receipt is given.', cost: 'Refund and penalties.', fee: 'Receipt and fee log.', savings: 'Avoid small claims and penalties.', legal: 'Conditional', rules: 'Civ. Code §1950.6.', loophole: 'Stay within the statutory cap and give the required receipt for every applicant.' },
    { id: 'r11', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'Entry without 24-hour notice', condition: 'Owner or staff enters without written notice or outside an emergency.', cost: 'Tenant damages and privacy claims.', fee: 'Written notice and a log.', savings: 'Avoid disputes and claims.', legal: 'Illegal unless emergency', rules: 'Civ. Code §1954.', loophole: 'Serve 24-hour written notice with a time window. Emergencies are exempt.' },
    { id: 'r12', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'Abandoned property disposed without the legal process', condition: 'Belongings are thrown out without the required notice, inventory or storage steps.', cost: 'Claims for the value of lost property.', fee: 'Inventory, notice and storage.', savings: 'Avoid tenant claims.', legal: 'Illegal if process skipped', rules: 'Civ. Code §§1980–1991.', loophole: 'Follow the statutory notice, inventory and storage steps before disposal.' },
    { id: 'r13', cat: 'Rent Control & Eviction', sev: 'Medium', title: 'Short-term rental without LA City registration', condition: 'Unit is rented short-term without home-sharing registration or over the allowed days.', cost: 'Fines and enforcement action.', fee: 'Registration and platform permit.', savings: 'Avoid fines and loss of rental permits.', legal: 'Conditional', rules: 'LA City Home-Sharing Ordinance.', loophole: 'Only rent a registered owner-occupied home within the allowed days.' },

    // ---------- Sale & Ellis ----------
    { id: 's1', cat: 'Sale & Ellis Act', sev: 'Medium', title: 'Incomplete Transfer Disclosure Statement', condition: 'Seller fails to deliver a complete TDS before transfer.', cost: 'Rescission or actual damages.', fee: 'Disclosure preparation.', savings: 'Smooth closing without post-close claims.', legal: 'Conditional', rules: 'Civ. Code §1102.', loophole: 'Use the statutory TDS, disclose known defects, and keep proof of delivery.' },
    { id: 's2', cat: 'Sale & Ellis Act', sev: 'Medium', title: 'Natural hazard disclosure missing', condition: 'Required natural hazard zones are not disclosed to the buyer.', cost: 'Damages and liability after close.', fee: 'Natural hazard disclosure report.', savings: 'Avoid post-close claims.', legal: 'Conditional', rules: 'Gov. Code §1103.', loophole: 'Order the NHD report and add any local hazard zones.' },
    { id: 's3', cat: 'Sale & Ellis Act', sev: 'Medium', title: 'Tenant deposits not transferred at sale', condition: 'Security deposits are not transferred or credited to the buyer at closing.', cost: 'Seller or buyer remains liable for the deposit.', fee: 'Deposit transfer statement.', savings: 'Clean closing and clear records.', legal: 'Conditional', rules: 'Civ. Code §1950.5(h).', loophole: 'Use the security deposit transfer statement and attach the rent roll.' },
    { id: 's4', cat: 'Sale & Ellis Act', sev: 'Medium', title: 'Sale triggers property tax reassessment', condition: 'A change of ownership resets the assessed value under Prop 13.', cost: 'Higher annual property tax.', fee: 'Assessor filing and escrow planning.', savings: 'Avoid surprises in the closing statement.', legal: 'Legal', rules: 'CA Const. art. XIII A §2; Prop 19 parent-child rules.', loophole: 'Prop 19 exclusion for a principal residence if the child moves in within 1 year and files the exemption. LLC and trust transfers need attorney review.' },
    { id: 's5', cat: 'Sale & Ellis Act', sev: 'Medium', title: 'Tenants not notified of a sale or new owner', condition: 'Buyer and payment address are not given to tenants after the transfer.', cost: 'Rent paid to the wrong party; disputes and delays.', fee: 'Notice of sale letter.', savings: 'Clean rent collection from day one.', legal: 'Conditional', rules: 'Lease notice terms; LA RSO notice rules.', loophole: 'Serve a Notice of Sale / New Owner with payment instructions and the new owner contact.' },

    // ---------- Employment ----------
    { id: 'e1', cat: 'Employment', sev: 'Medium', title: 'Missed meal or rest breaks', condition: 'Staff work through a required meal or rest break without a lawful waiver.', cost: 'One hour of premium pay per workday per violation.', fee: 'Schedule and time-clock fix.', savings: 'Avoid back pay claims and PAGA penalties.', legal: 'Illegal', rules: 'Labor Code §226.7; Wage Order 5.', loophole: 'Use a written on-duty meal agreement only where lawful, and keep time records.' },
    { id: 'e2', cat: 'Employment', sev: 'High', title: 'Exempt salary below the threshold', condition: 'Salaried manager is paid below the exempt salary threshold and treated as exempt.', cost: 'Unpaid overtime, meal premiums and PAGA penalties.', fee: 'Raise salary to the threshold or reclassify.', savings: 'Avoid back overtime.', legal: 'Illegal', rules: 'Labor Code §515; Wage Order 5. 2026 threshold: $70,304.', loophole: 'Raise salary to the threshold or pay overtime as a non-exempt employee.' },
    { id: 'e3', cat: 'Employment', sev: 'High', title: 'Lodging credit without a signed agreement', condition: 'Rent credit is taken from wages without a written, dated agreement before occupancy.', cost: 'Credit is void; unpaid wages and penalties.', fee: 'Signed lodging credit agreement.', savings: 'Keep the credit that Wage Order 5 allows.', legal: 'Illegal without agreement', rules: 'Labor Code §226; Wage Order 5 caps ($954.43 single / $1,411.85 couple in 2026 examples).', loophole: 'Signed, dated agreement before move-in and never above the cap.' },
    { id: 'e4', cat: 'Employment', sev: 'Medium', title: 'Late final paycheck', condition: 'Final wages are not paid on the last day or within the allowed time after quit.', cost: 'Waiting-time penalty up to 30 days of wages.', fee: 'Immediate final payment.', savings: 'Avoid waiting-time penalties.', legal: 'Illegal', rules: 'Labor Code §§201–203.', loophole: 'Pay at termination by the required method and document the payment.' },
    { id: 'e5', cat: 'Employment', sev: 'High', title: 'Workers\' comp injury not reported or no coverage', condition: 'Serious injury is not reported or the company has no workers\' comp policy.', cost: 'Penalties, personal liability, denied claim.', fee: 'Workers\' comp premium.', savings: 'Coverage protects personal assets.', legal: 'Illegal', rules: 'Labor Code §§3700 et seq., 5401; 8 CCR §342 (Cal/OSHA reporting).', loophole: 'Keep the policy current and report serious injuries to Cal/OSHA promptly.' },
    { id: 'e6', cat: 'Employment', sev: 'Medium', title: 'No itemized pay stub or unpaid expense reimbursement', condition: 'Pay stub misses required items, or staff pay for supplies without reimbursement.', cost: 'Labor Code §226 and §2802 penalties.', fee: 'Payroll system and expense process.', savings: 'Avoid per-employee penalties.', legal: 'Illegal', rules: 'Labor Code §226, §2802.', loophole: 'Use compliant itemized stubs and reimburse approved expenses.' },

    // ---------- Fair housing ----------
    { id: 'f1', cat: 'Fair Housing', sev: 'High', title: 'Refusing Section 8 or source of income', condition: 'Applicant is rejected because rent is paid by a housing voucher.', cost: 'Discrimination damages and civil penalties.', fee: 'Written screening policy and training.', savings: 'Avoid a fair housing complaint.', legal: 'Illegal', rules: 'Gov. Code §12955 (FEHA); local ordinances.', loophole: 'Apply the same objective written criteria to every applicant.' },
    { id: 'f2', cat: 'Fair Housing', sev: 'High', title: 'Asking about immigration status or children', condition: 'Application or interview asks about immigration status or family size in an unlawful way.', cost: 'Discrimination claims and penalties.', fee: 'Form and training update.', savings: 'Avoid penalties and bad PR.', legal: 'Illegal', rules: 'Civ. Code §1940.3; FEHA.', loophole: 'Limit questions to lawful occupancy standards and income criteria.' },

    // ---------- Safety & code ----------
    { id: 'sa1', cat: 'Safety & Code', sev: 'Medium', title: 'Pool without required safety features', condition: 'Pool or spa lacks the required fence, cover, alarm or door self-closing device.', cost: 'Fines and injury liability.', fee: 'One compliant safety feature.', savings: 'Protect assets and insurance coverage.', legal: 'Conditional', rules: 'Health & Safety Code §115920 et seq. (Pool Safety Act).', loophole: 'Pick one compliant safety feature and keep installation records.' },
    { id: 'sa2', cat: 'Safety & Code', sev: 'Medium', title: 'Unsafe common area', condition: 'Broken stairs, uneven walkway, poor lighting or a known trip hazard.', cost: 'Injury claims and damages.', fee: 'Repair and lighting.', savings: 'Avoid a premises liability claim.', legal: 'Illegal if unsafe', rules: 'Civ. Code §1714; §1941.1.', loophole: 'Inspect on a schedule and log every repair.' },
    { id: 'sa3', cat: 'Safety & Code', sev: 'High', title: 'Camera or recording in a private area', condition: 'Camera points into a unit, bathroom, bedroom or records private audio.', cost: 'Privacy claims, statutory penalties, criminal exposure.', fee: 'Remove or reposition the device.', savings: 'Avoid civil and criminal liability.', legal: 'Illegal', rules: 'CA Penal Code §647(j); Civ. Code §1708.8.', loophole: 'Monitor common areas only, with a written notice. No audio in private spaces.' },

    // ---------- Tax & payroll ----------
    { id: 't1', cat: 'Tax & Payroll', sev: 'Medium', title: 'Late EDD DE 9 / DE 9C', condition: 'Quarterly payroll return or deposit is filed late.', cost: 'Penalties and interest.', fee: 'E-file and calendar reminder.', savings: 'Avoid penalty and interest.', legal: 'Required', rules: 'EDD; CA Unemployment Insurance Code; RTC.', loophole: 'E-file. Due the last day of the month after quarter end.' },
    { id: 't2', cat: 'Tax & Payroll', sev: 'Medium', title: 'Late Form 941 or FICA deposits', condition: 'Federal payroll tax return or deposit is late.', cost: 'Failure-to-deposit penalty and interest.', fee: 'Payroll service and EFTPS.', savings: 'Avoid penalties.', legal: 'Required', rules: 'IRC §§3111, 3402, 6656.', loophole: 'Use EFTPS and a payroll calendar; check the deposit schedule each year.' },
    { id: 't3', cat: 'Tax & Payroll', sev: 'Medium', title: 'Late CDTFA sales tax return', condition: 'Sales and use tax return is filed or paid late.', cost: 'Penalties and interest.', fee: 'Online filing.', savings: 'Avoid penalties.', legal: 'Required', rules: 'RTC §6451 et seq. (CDTFA).', loophole: 'File on time even for $0 taxable sales and pay online.' },
    { id: 't4', cat: 'Tax & Payroll', sev: 'Low', title: 'Missed LA City business tax renewal', condition: 'Annual business tax renewal or payment is late.', cost: 'Penalty and interest.', fee: 'Renewal filing.', savings: 'Avoid collection action.', legal: 'Required', rules: 'LA City business tax ordinance.', loophole: 'Check the small-business exemption and file the renewal by the last day of February.' },
    { id: 't5', cat: 'Tax & Payroll', sev: 'Medium', title: 'Property tax paid after Dec 10 or Apr 10', condition: 'Secured property tax installment is paid after the last day without penalty.', cost: 'Late penalty and fee.', fee: 'On-time payment.', savings: 'Avoid the penalty.', legal: 'Required', rules: 'RTC §§2617–2618; LA County Treasurer and Tax Collector.', loophole: 'Pay early and check the secured bill online each year.' },
    { id: 't6', cat: 'Tax & Payroll', sev: 'High', title: 'Worker treated as a 1099 contractor when the control test fails', condition: 'Worker is paid on a 1099 but the owner controls hours, tools and method of work.', cost: 'Back payroll taxes, penalties and interest.', fee: 'Reclassify or document true independence.', savings: 'Avoid an EDD audit.', legal: 'Illegal if misclassified', rules: 'CA ABC test (Dynamex); Labor Code §2775.', loophole: 'Document a truly independent business, or put the worker on payroll.' },

    // ---------- Vendors & contracts ----------
    { id: 'v1', cat: 'Vendors & Contracts', sev: 'Medium', title: 'Unlicensed contractor hired', condition: 'Contractor does not hold a current CSLB license for the work.', cost: 'Contract may be unenforceable; owner may owe wages to the worker.', fee: 'License check and written contract.', savings: 'Avoid rework and liability.', legal: 'Illegal for the contractor to contract without a license', rules: 'Bus. & Prof. Code §7031.', loophole: 'Verify the CSLB license, workers\' comp and COI before any payment.' },
    { id: 'v2', cat: 'Vendors & Contracts', sev: 'Medium', title: 'Vendor order above limit or by a non-preapproved user', condition: 'An order is placed above the vendor limit or by a user who is not preapproved.', cost: 'Unauthorized spend and chargeback risk.', fee: 'Preapproval controls and vendor limits.', savings: 'Budget control and fewer disputes.', legal: 'Internal policy', rules: 'Company payment policy; cardholder agreement.', loophole: 'Use per-vendor autopay limits and a preapproved user list in the owner dashboard.' },
    { id: 'v3', cat: 'Vendors & Contracts', sev: 'Medium', title: 'Vendor without current COI or additional insured status', condition: 'Vendor works without insurance or the COI does not name the owner.', cost: 'Owner may absorb injury or property claims.', fee: 'COI plus additional insured endorsement.', savings: 'Shift risk by contract.', legal: 'Conditional', rules: 'Contract risk transfer; Labor Code §3700 for workers\' comp.', loophole: 'Collect a current COI before work starts and verify the endorsement.' },
    { id: 'd1', cat: 'Data & Privacy', sev: 'Medium', title: 'Data breach or unsecured tenant data', condition: 'SSNs, bank data or ID copies are stored or shared without reasonable security.', cost: 'Notification cost, civil penalties and claims.', fee: 'Secure storage and encryption.', savings: 'Avoid breach cost.', legal: 'Conditional', rules: 'Civ. Code §1798.82 (breach notice); §1798.81.5 (reasonable security).', loophole: 'Collect less data, encrypt it, and destroy old files on a schedule.' },

    // ---------- Estate & ownership edge cases ----------
    { id: 'es1', cat: 'Estate & Ownership Edge Cases', sev: 'Medium', title: 'Death without a funded living trust', condition: 'Owner dies with property still in their personal name and no funded trust.', cost: 'Statutory probate fees, court delay, frozen accounts.', fee: 'Trust drafting and deed recording.', savings: 'Avoid probate fees and delay.', legal: 'Legal planning tool', rules: 'CA Probate Code; statutory probate fees.', loophole: 'A trust only avoids probate if it is funded. Record deeds and retitle accounts.' },
    { id: 'es2', cat: 'Estate & Ownership Edge Cases', sev: 'Medium', title: 'Outdated beneficiary designations', condition: 'Life insurance, IRA or pay-on-death forms name a former spouse or wrong person.', cost: 'Asset goes to the wrong person; litigation.', fee: 'Plan review.', savings: 'Keep the estate plan aligned with the trust.', legal: 'Legal', rules: 'Plan documents; IRC §1014 step-up.', loophole: 'Beneficiary forms control retirement accounts and insurance. Review them every 3 years.' },
    { id: 'es3', cat: 'Estate & Ownership Edge Cases', sev: 'Low', title: 'Estate above the federal exemption', condition: 'Taxable estate is above the available lifetime exemption.', cost: 'Federal estate tax at 40% above the exemption.', fee: 'Estate attorney and CPA.', savings: 'Use portability, trusts and annual gifts.', legal: 'Required if over the threshold', rules: 'IRC §§2001, 2010(c), 2056. 2026 federal exclusion: $15,000,000 per person.', loophole: 'Spousal portability, annual exclusion gifts and charitable planning. California has no state estate tax.' },
    { id: 'es4', cat: 'Estate & Ownership Edge Cases', sev: 'Low', title: 'Gifting property before death loses step-up in basis', condition: 'Appreciated property is gifted while alive and heirs inherit a carryover basis.', cost: 'Heirs pay income tax on the old gain.', fee: 'CPA modeling.', savings: 'Compare gift tax vs. capital gains before gifting.', legal: 'Legal', rules: 'IRC §1015 (carryover basis) vs. §1014 (step-up at death).', loophole: 'Model both paths with a CPA before transferring appreciated property.' }
  ];

  var state = { tracked: {}, custom: [] };

  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.tracked) state = { tracked: parsed.tracked, custom: parsed.custom || [] };
      }
    } catch (e) {}
  }
  function save() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function allTriggers() { return TRIGGERS.concat(state.custom || []); }
  function findTrigger(id) { return allTriggers().filter(function (t) { return t.id === id; })[0] || null; }

  function legalBadge(legal) {
    var cls = 'pg-badge-muted';
    if (legal === 'Illegal' || legal === 'Illegal unless corrected' || legal === 'Illegal without agreement' || legal === 'Illegal if misclassified' || legal === 'Illegal if process skipped' || legal === 'Illegal if unsafe') cls = 'pg-badge-danger';
    else if (legal === 'Conditional') cls = 'pg-badge-warning';
    else if (legal === 'Legal') cls = 'pg-badge-success';
    return '<span class="pg-badge ' + cls + '">' + esc(legal) + '</span>';
  }

  function sevBadge(sev) {
    if (sev === 'High') return '<span class="pg-badge pg-badge-danger">High impact</span>';
    if (sev === 'Medium') return '<span class="pg-badge pg-badge-warning">Medium</span>';
    return '<span class="pg-badge pg-badge-muted">Low</span>';
  }

  function renderStats() {
    var el = $('lt-stats');
    if (!el) return;
    var all = allTriggers();
    var tracked = all.filter(function (t) { var r = state.tracked[t.id]; return r && r.status && r.status !== 'Not tracking'; });
    var open = tracked.filter(function (t) { var s = state.tracked[t.id].status; return s === 'Open' || s === 'Monitoring'; });
    var high = tracked.filter(function (t) { return t.sev === 'High'; });
    el.innerHTML =
      '<article class="pg-card"><span class="pg-label">Triggers in Library</span><span class="pg-stat-value pg-num">' + all.length + '</span><p class="pg-muted text-xs mt-1">' + CATEGORIES.length + ' categories including edge cases</p></article>' +
      '<article class="pg-card"><span class="pg-label">Tracked</span><span class="pg-stat-value pg-num text-[#D4AF37]">' + tracked.length + '</span><p class="pg-muted text-xs mt-1">' + state.custom.length + ' custom trigger' + (state.custom.length === 1 ? '' : 's') + '</p></article>' +
      '<article class="pg-card"><span class="pg-label">Open / Monitoring</span><span class="pg-stat-value pg-num text-[#FDE68A]">' + open.length + '</span><p class="pg-muted text-xs mt-1">Review these at least monthly</p></article>' +
      '<article class="pg-card"><span class="pg-label">High Impact Tracked</span><span class="pg-stat-value pg-num text-[#FFDAD6]">' + high.length + '</span><p class="pg-muted text-xs mt-1">Fix high-impact items first</p></article>';
  }

  function renderTracked() {
    var el = $('lt-tracked');
    if (!el) return;
    var rows = Object.keys(state.tracked).map(function (id) {
      var t = findTrigger(id);
      var rec = state.tracked[id];
      if (!t || !rec || !rec.status || rec.status === 'Not tracking') return null;
      return { t: t, rec: rec };
    }).filter(Boolean);
    if (!rows.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No triggers tracked yet. Set a status and add notes on any trigger below.</p>';
      return;
    }
    el.innerHTML = '<div class="pg-table-wrap"><table class="pg-table"><thead><tr><th>Trigger</th><th>Category</th><th>Status</th><th>Notes</th><th>Updated</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="font-semibold">' + esc(r.t.title) + '<br>' + legalBadge(r.t.legal) + '</td><td class="pg-muted">' + esc(r.t.cat) + '</td>' +
          '<td><span class="pg-badge ' + (r.rec.status === 'Resolved' ? 'pg-badge-success' : r.rec.status === 'Open' ? 'pg-badge-danger' : 'pg-badge-warning') + '">' + esc(r.rec.status) + '</span></td>' +
          '<td class="pg-muted">' + esc(r.rec.notes || '—') + '</td><td class="pg-muted whitespace-nowrap">' + esc(String(r.rec.updatedAt || '').slice(0, 10)) + '</td>' +
          '<td><button type="button" class="pg-btn pg-btn-ghost pg-btn-sm" data-lt-remove="' + esc(r.t.id) + '">Remove</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderList() {
    var el = $('lt-list');
    if (!el) return;
    var q = (($('lt-search') || {}).value || '').toLowerCase().trim();
    var cat = ($('lt-category') || {}).value || '';
    var legal = ($('lt-legal') || {}).value || '';
    var list = allTriggers().filter(function (t) {
      if (cat && t.cat !== cat) return false;
      if (legal === 'illegal' && t.legal.indexOf('Illegal') !== 0) return false;
      if (legal === 'conditional' && t.legal !== 'Conditional') return false;
      if (legal === 'legal' && t.legal !== 'Legal' && t.legal !== 'Legal planning tool') return false;
      if (q) {
        var hay = [t.title, t.condition, t.cost, t.fee, t.savings, t.rules, t.loophole, t.cat].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (!list.length) {
      el.innerHTML = '<p class="pg-muted text-sm">No triggers match these filters.</p>';
      return;
    }
    el.innerHTML = list.map(function (t) {
      var rec = state.tracked[t.id] || { status: 'Not tracking', notes: '' };
      var custom = t.custom ? '<span class="pg-badge pg-badge-gold">Custom</span>' : '';
      return '<article class="pg-card flex flex-col gap-3" data-trigger-id="' + esc(t.id) + '">' +
        '<div class="flex flex-wrap items-center gap-2"><h3 class="text-sm font-bold mr-1">' + esc(t.title) + '</h3>' + custom +
          '<span class="pg-badge pg-badge-muted">' + esc(t.cat) + '</span>' + legalBadge(t.legal) + sevBadge(t.sev) +
        '</div>' +
        '<p class="text-sm"><span class="pg-muted text-xs uppercase tracking-wide">Trigger: </span>' + esc(t.condition) + '</p>' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
          '<div class="pg-subcard"><span class="pg-label">Cost if it happens</span><span class="text-xs">' + esc(t.cost) + '</span></div>' +
          '<div class="pg-subcard"><span class="pg-label">Fee to fix / comply</span><span class="text-xs">' + esc(t.fee) + '</span></div>' +
          '<div class="pg-subcard"><span class="pg-label">Savings if handled</span><span class="text-xs">' + esc(t.savings) + '</span></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs">' +
          '<div class="pg-subcard"><span class="pg-label">Rules governing the issue</span><span>' + esc(t.rules) + '</span></div>' +
          '<div class="pg-subcard"><span class="pg-label">Loophole / lawful option</span><span>' + esc(t.loophole) + '</span></div>' +
        '</div>' +
        '<div class="flex flex-wrap items-end gap-2 border-t border-[#2A2A2A] pt-3">' +
          '<div><label class="pg-label">Tracker status</label><select class="pg-select lt-status w-40">' + ['Not tracking', 'Monitoring', 'Open', 'Resolved'].map(function (o) {
            return '<option' + (rec.status === o ? ' selected' : '') + '>' + o + '</option>';
          }).join('') + '</select></div>' +
          '<div class="flex-1 min-w-[180px]"><label class="pg-label">Action notes</label><input class="pg-input lt-notes" type="text" placeholder="Owner, due date, next step" value="' + esc(rec.notes || '') + '"></div>' +
          '<button type="button" class="pg-btn pg-btn-sm" data-lt-save="' + esc(t.id) + '">Save to tracker</button>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function fillCategories() {
    var sel = $('lt-category');
    if (sel) sel.innerHTML = '<option value="">All categories</option>' + CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
    var csel = $('ltc-category');
    if (csel) csel.innerHTML = CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  }

  function renderAll() {
    renderStats();
    renderTracked();
    renderList();
  }

  function init() {
    if (!$('lt-list')) return;
    load();
    fillCategories();
    renderAll();

    ['lt-search', 'lt-category', 'lt-legal'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener(id === 'lt-search' ? 'input' : 'change', renderList);
    });

    document.addEventListener('click', function (e) {
      var saveBtn = e.target.closest ? e.target.closest('[data-lt-save]') : null;
      if (saveBtn) {
        var card = saveBtn.closest('[data-trigger-id]');
        var id = saveBtn.getAttribute('data-lt-save');
        var status = card.querySelector('.lt-status').value;
        var notes = card.querySelector('.lt-notes').value;
        if (status === 'Not tracking' && !notes) delete state.tracked[id];
        else state.tracked[id] = { status: status, notes: notes, updatedAt: new Date().toISOString() };
        save();
        renderAll();
        var msg = $('lt-msg');
        if (msg) msg.innerHTML = '<div class="pg-result-ok">Tracker updated: ' + esc((findTrigger(id) || {}).title || '') + '.</div>';
        return;
      }
      var rm = e.target.closest ? e.target.closest('[data-lt-remove]') : null;
      if (rm) {
        delete state.tracked[rm.getAttribute('data-lt-remove')];
        save();
        renderAll();
      }
    });

    var form = $('lt-custom-form');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = ($('ltc-title') || {}).value || '';
      if (!title.trim()) {
        if ($('ltc-result')) $('ltc-result').innerHTML = '<div class="pg-result-blocked">Enter a trigger title.</div>';
        return;
      }
      var custom = {
        id: 'custom-' + Date.now().toString(36),
        custom: true,
        cat: ($('ltc-category') || {}).value || CATEGORIES[0],
        sev: ($('ltc-severity') || {}).value || 'Medium',
        title: title.trim(),
        condition: (($('ltc-condition') || {}).value || '').trim() || 'Custom condition',
        cost: (($('ltc-cost') || {}).value || '').trim() || 'Not estimated',
        fee: (($('ltc-fee') || {}).value || '').trim() || 'Not estimated',
        savings: (($('ltc-savings') || {}).value || '').trim() || 'Not estimated',
        legal: ($('ltc-legal') || {}).value || 'Conditional',
        rules: (($('ltc-rules') || {}).value || '').trim() || 'Confirm with counsel',
        loophole: (($('ltc-loophole') || {}).value || '').trim() || 'Confirm with counsel'
      };
      state.custom.push(custom);
      save();
      form.reset();
      if ($('ltc-result')) $('ltc-result').innerHTML = '<div class="pg-result-ok">Added custom trigger: ' + esc(custom.title) + '.</div>';
      renderAll();
    });

    var resetBtn = $('lt-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm('Clear all tracked statuses, notes and custom triggers?')) return;
      state = { tracked: {}, custom: [] };
      save();
      renderAll();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
