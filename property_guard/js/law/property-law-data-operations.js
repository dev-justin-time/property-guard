/* PropertyGuard — California Property Law data: operations and payment forms. */
(function () {
    'use strict';
    var PG = window.PG = window.PG || {};
    if (!PG.propertyLaw) { return; }
    PG.propertyLaw.addForms([
{code:'PG-CI-046',title:'Capital Improvement Request',file:'operations/capital-improvement-request.html',topic:'operations',tags:['operations','management','accounting','tax'],laws:[
['IRC § 263','Capitalize improvements; repairs are expensed.'],
['IRC § 168','Depreciation rules for capital improvements.'],
['LA Municipal Code § 151.00 et seq.','RSO cost recovery for capital improvements where allowed.'],
['Civ. Code § 1941.1','Improvements must keep the unit habitable.']
]},
{code:'PG-EL-049',title:'Elevator Maintenance Log',file:'operations/elevator-maintenance-log.html',topic:'operations',tags:['operations','maintenance','safety','records'],laws:[
['Labor Code §§ 7300–7311','Elevator safety; permits and inspections by Cal/OSHA.'],
['8 CCR §§ 3000–3203','Elevator Safety Orders; maintenance and testing records.'],
['Health & Safety Code § 17920.3','An unsafe elevator makes the building substandard.']
]},
{code:'PG-EM-040',title:'Emergency Maintenance Authorization',file:'operations/emergency-maintenance-authorization.html',topic:'habitability',tags:['habitability','repair','emergency','notice'],laws:[
['Civ. Code § 1941.1','The landlord must repair habitability defects.'],
['Civ. Code § 1954(c)','Emergency entry without notice when life or property is at risk.'],
['Health & Safety Code § 17920.3','Substandard conditions must be corrected.'],
['Civ. Code § 1714','Duty of care to prevent harm.']
]},
{code:'PG-EW-102',title:'Energy & Water Usage Log',file:'operations/energy-water-usage-log.html',topic:'operations',tags:['operations','utilities','records'],laws:[
['Civ. Code § 1941.1','Working utilities are a habitability basic.'],
['Health & Safety Code § 17920.3','A utility failure can be a substandard condition.'],
['Water Code § 10610 et seq.','Urban water management and conservation plans.']
]},
{code:'PG-LS-050',title:'Landscape Service Log',file:'operations/landscape-service-log.html',topic:'operations',tags:['operations','vendors','maintenance','records'],laws:[
['Food & Agric. Code § 11701 et seq.','Pest control licensing when pesticides are used on the property.'],
['Water Code § 10610 et seq.','Local water conservation plans and irrigation limits.'],
['Civ. Code § 1714','Duty of care for safe grounds and walkways.']
]},
{code:'PG-MR-036',title:'Maintenance Request Form',file:'operations/maintenance-request-form.html',topic:'habitability',tags:['habitability','repair','notice','records'],laws:[
['Civ. Code § 1941.1','List of conditions the landlord must maintain.'],
['Civ. Code § 1942.5','No retaliation for requesting repairs.'],
['Health & Safety Code § 17920.3','Substandard conditions; a tenant may report them to the city.'],
['Civ. Code § 1942','Repair and deduct option when the landlord fails to act.']
]},
{code:'PG-RC-015',title:'Official Payment Receipt',file:'operations/payment-receipt.html',topic:'payments',tags:['payments','rent','fees','records'],laws:[
['Civ. Code § 1499','A written receipt for a payment must be given on request.'],
['Civ. Code § 1950.5','Deposit receipts and statements.'],
['Civ. Code § 1748.1','Card surcharge limits when a card is accepted.']
]},
{code:'PG-IPM-103',title:'IPM Pest Service Log',file:'operations/pest-ipm-service-log.html',topic:'operations',tags:['operations','pest','vendors','maintenance','records'],laws:[
['Bus. & Prof. Code § 8500 et seq.','Structural Pest Control Act; a licensed Branch 2 operator does the work.'],
['16 CCR § 1900 et seq.','Structural pest control regulations; records and notices.'],
['Food & Agric. Code § 11701 et seq.','Pesticide use rules.'],
['Civ. Code § 1941.1','Pest infestation is a habitability defect.']
]},
{code:'PG-PS-048',title:'Pool / Spa Service Log',file:'operations/pool-spa-service-log.html',topic:'operations',tags:['operations','pools','maintenance','safety','records'],laws:[
['Health & Safety Code §§ 116025–116090','Public swimming pool sanitation; pools serving apartments are regulated.'],
['22 CCR §§ 65501–65552','Public pool water quality, safety and records.'],
['Civ. Code § 1714','Duty of care: fencing, gates and warnings.']
]},
{code:'PG-PM-041',title:'Preventive Maintenance Checklist (Quarterly)',file:'operations/preventive-maintenance-checklist.html',topic:'operations',tags:['operations','maintenance','habitability','records','inspection'],laws:[
['Civ. Code § 1941.1','Habitability items to inspect and repair.'],
['Health & Safety Code § 17920.3','Substandard conditions.'],
['Health & Safety Code §§ 13113.7, 17926','Smoke and CO alarm testing.']
]},
{code:'PG-UT-047',title:'Unit Turnover Checklist',file:'operations/unit-turnover-checklist.html',topic:'operations',tags:['operations','inspection','move-out','habitability','records'],laws:[
['Civ. Code § 1950.5(f)','Move-out inspection; itemized deductions within 21 days under § 1950.5(g).'],
['Civ. Code § 1941.1','The unit must be habitable at re-rental.'],
['Health & Safety Code §§ 13113.7, 17926','Smoke alarm and carbon monoxide device checks.']
]},
{code:'PG-VA-042',title:'Vendor Application',file:'operations/vendor-application.html',topic:'operations',tags:['operations','vendors','contractors','records'],laws:[
['Bus. & Prof. Code § 7000 et seq.','Contractors State License Board licensing.'],
['Bus. & Prof. Code § 7030','Unlicensed contracting; contract unenforceable without the required license.'],
['Labor Code §§ 3700, 3702','Workers\' compensation insurance required for employers.'],
['IRC § 6041','Collect a W-9 for 1099-NEC reporting.']
]},
{code:'PG-COI-014',title:'Vendor Certificate of Insurance Verification',file:'operations/vendor-coi-verification.html',topic:'operations',tags:['operations','vendors','insurance','records'],laws:[
['Labor Code §§ 3700, 3702','Workers\' compensation coverage; verify it before work.'],
['Civ. Code § 2782','Indemnity and insurance limits in construction contracts.'],
['Bus. & Prof. Code § 7030','License check for contractors.']
]},
{code:'PG-VP-045',title:'Vendor Performance Evaluation',file:'operations/vendor-performance-evaluation.html',topic:'operations',tags:['operations','vendors','records'],laws:[
['Civ. Code § 1630','Evaluate the contractor against the contract terms.'],
['Civ. Code § 1714','Duty of care when hiring and supervising vendors.'],
['Bus. & Prof. Code § 7000 et seq.','Contractor license status.']
]},
{code:'PG-RFP-112',title:'Vendor Procurement Scorecard',file:'operations/vendor-procurement-scorecard.html',topic:'operations',tags:['operations','vendors','records'],laws:[
['Civ. Code § 1630','Contract award and terms.'],
['Bus. & Prof. Code § 7000 et seq.','Bidder license status.'],
['Civ. Code § 1714','Duty to select competent contractors.'],
['IRC § 6041','1099-NEC reporting for vendors.']
]},
{code:'PG-W9-043',title:'Vendor W-9',file:'operations/vendor-w9.html',topic:'operations',tags:['operations','vendors','tax','records','federal'],laws:[
['IRC § 6041','Payments of $600 or more to a non-employee must be reported on Form 1099-NEC.'],
['IRC § 3406','Backup withholding if the payee fails to give a valid TIN.'],
['26 C.F.R. § 1.6041-1','Information return rules; collect a W-9 before payment.']
]},
{code:'PG-VW-038',title:'Vendor Work Order',file:'operations/vendor-work-order.html',topic:'operations',tags:['operations','vendors','contractors','repair','records'],laws:[
['Civ. Code § 1630','Contract terms for scope, price and schedule.'],
['Bus. & Prof. Code § 7030','A licensed contractor is required for work of $500 or more.'],
['Labor Code § 3700','Workers\' compensation insurance.'],
['Civ. Code § 1941.1','Repairs must restore habitability.']
]},
{code:'PG-WO-013',title:'Work Order',file:'operations/work-order.html',topic:'operations',tags:['operations','repair','maintenance','records'],laws:[
['Civ. Code § 1941.1','Repair duties.'],
['Civ. Code § 1942.5','No retaliation for repair requests.'],
['Health & Safety Code § 17920.3','Substandard conditions.'],
['Civ. Code § 1954','Entry for repairs needs notice.']
]},
{code:'PG-ACH-016',title:'ACH Payment Authorization',file:'payments/ach-payment-authorization.html',topic:'payments',tags:['payments','ach','rent','federal','fees'],laws:[
['15 U.S.C. § 1693e','Consumer ACH debits need a signed written authorization; give the tenant a copy.'],
['12 C.F.R. § 1005.10','Regulation E rules for preauthorized electronic transfers.'],
['NACHA Operating Rules','SEC code for recurring rent; return and error rules.']
]},
{code:'PG-CP-018',title:'Card Payment Authorization',file:'payments/card-payment-authorization.html',topic:'payments',tags:['payments','card','fees','state'],laws:[
['Civ. Code § 1748.1','A card surcharge cannot exceed the actual processing cost; no surcharge on debit cards.'],
['Civ. Code § 1630','Authorization terms follow the contract.']
]},
{code:'PG-NSF-054',title:'NSF Check Notice & Fee',file:'payments/nsf-check-notice.html',topic:'payments',tags:['payments','fees','notice','rent','state'],laws:[
['Civ. Code § 1719','Bad check damages: $100 or treble the amount, capped at $1,500.'],
['Code Civ. Proc. § 1161(2)','If a rent check is dishonored, serve a new 3-day notice; the first notice is void.'],
['Civ. Code § 1671','A late fee must be a reasonable estimate of the loss.']
]},
{code:'PG-PPA-036',title:'Payment Plan Agreement',file:'payments/payment-plan-agreement.html',topic:'payments',tags:['payments','rent','lease','state'],laws:[
['Civ. Code § 1630','Contract formation and terms.'],
['Civ. Code § 1671','Late fees must be reasonable.'],
['Civ. Code § 1947.12','A plan cannot waive the rent cap or tenant rights.'],
['Code Civ. Proc. § 1161(2)','Plan terms do not replace the 3-day notice.']
]},
{code:'PG-RF-063',title:'Refund Request Form',file:'payments/refund-request-form.html',topic:'payments',tags:['payments','deposit','fees','records'],laws:[
['Civ. Code § 1950.5','Deposits and refunds; itemized statement within 21 days.'],
['Civ. Code § 1499','Written receipt on request.'],
['Civ. Code § 1630','Refund terms follow the contract.']
]},
{code:'PG-VP-019',title:'Vendor ACH Payout',file:'payments/vendor-ach-payout.html',topic:'payments',tags:['payments','ach','vendors','tax','federal'],laws:[
['NACHA Operating Rules','Vendor ACH needs written authorization and secure account data.'],
['IRC § 6041','1099-NEC reporting for vendor payments of $600 or more.'],
['Civ. Code § 1798.81.5','Reasonable security for vendor bank details.']
]},
{code:'PG-VI-057',title:'Vendor Invoice Payment Request',file:'payments/vendor-invoice-payment-request.html',topic:'payments',tags:['payments','vendors','accounting','records'],laws:[
['Civ. Code § 1630','Pay per the contract terms.'],
['Civ. Code § 1714','Verify the work before payment.'],
['IRC § 6041','Collect a W-9 and track 1099 totals.']
]},
{code:'PG-WR-017',title:'Wire Transfer Request',file:'payments/wire-transfer-request.html',topic:'payments',tags:['payments','wire','vendors','records','federal'],laws:[
['Cal. Com. Code § 11101 et seq.','UCC Article 4A funds transfers; payment order acceptance rules.'],
['31 C.F.R. § 1010.410','Recordkeeping for funds transfers; verify beneficiary details.'],
['Welf. & Inst. Code § 15610.30','Financial abuse of elders and dependent adults; flag unusual wire requests.']
]}
    ]);
})();
