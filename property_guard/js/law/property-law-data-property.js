/* PropertyGuard — California Property Law data: property sale, rent control and tax forms. */
(function () {
    'use strict';
    var PG = window.PG = window.PG || {};
    if (!PG.propertyLaw) { return; }
    PG.propertyLaw.addForms([
{code:'PG-NHD-114',title:'Natural Hazard Disclosure Statement',file:'property-sale/natural-hazard-disclosure.html',topic:'sale',tags:['sale','disclosure','notice','state'],laws:[
['Gov. Code § 1103','Seller must give the Natural Hazard Disclosure Statement before transfer.'],
['Gov. Code § 1103.2','Exempt transfers and required contents of the statement.'],
['Gov. Code § 1103.4','Delivery timing and the buyer remedies if it is not delivered.']
]},
{code:'PG-NSO-116',title:'Notice to Tenants of Sale / New Ownership',file:'property-sale/notice-of-sale-new-owner.html',topic:'sale',tags:['sale','notice','rent','lease','deposits'],laws:[
['Civ. Code § 1950.5(h)','Deposit liability passes to the buyer; notice of the transfer.'],
['Civ. Code § 827','Notice of change in terms or payment instructions.'],
['Civ. Code § 1630','Lease notice terms still apply.']
]},
{code:'PG-SCC-118',title:'Property Sale Compliance Checklist',file:'property-sale/property-sale-compliance-checklist.html',topic:'sale',tags:['sale','disclosure','notice','records','state'],laws:[
['Civ. Code § 1102 et seq.','Transfer disclosure and the TDS process.'],
['Gov. Code § 1103','Natural hazard disclosure.'],
['Civ. Code § 1950.5(h)','Transfer of tenant deposits.'],
['Rev. & Tax. Code § 11901 et seq.','Documentary transfer tax and recording.']
]},
{code:'PG-RRD-115',title:'Rent Roll & Tenancy Disclosure',file:'property-sale/rent-roll-tenancy-disclosure.html',topic:'sale',tags:['sale','disclosure','rent','records'],laws:[
['Civ. Code § 1102','Disclose known tenancy and rent matters in the TDS.'],
['Civ. Code § 2079','Agent visual inspection and disclosure duty.'],
['Civ. Code § 1950.5','Deposit schedule attached to the sale file.']
]},
{code:'PG-SDT-117',title:'Security Deposit Transfer Statement',file:'property-sale/security-deposit-transfer-statement.html',topic:'sale',tags:['sale','deposit','notice','records'],laws:[
['Civ. Code § 1950.5(h)','Seller transfers deposits to the buyer or refunds them; the buyer becomes liable.'],
['Civ. Code § 1950.5(g)','Deposit accounting at move-out.']
]},
{code:'PG-TDS-113',title:'Real Estate Transfer Disclosure Statement',file:'property-sale/transfer-disclosure-statement.html',topic:'sale',tags:['sale','disclosure','notice','state'],laws:[
['Civ. Code § 1102','Seller delivers the TDS to the buyer before transfer.'],
['Civ. Code § 1102.3','Delivery timing; the buyer may rescind within 3 days if delivery is late.'],
['Civ. Code § 1102.6','Statutory TDS form content.'],
['Civ. Code § 2079','Agent visual inspection and disclosure duty.']
]},
{code:'PG-RC-126',title:'Rent Control Compliance Checklist',file:'rent-control/rent-control-compliance-checklist.html',topic:'rent',tags:['rent-control','city','ordinance','notice','rent'],laws:[
['LA Municipal Code § 151.00 et seq.','LA RSO rules: registration, rent cap, just cause and relocation.'],
['Civ. Code § 1947.12','AB 1482 rent cap and exemption notice.'],
['Civ. Code § 1946.2','AB 1482 just cause.'],
['Civ. Code § 1954.52','Costa-Hawkins; vacancy decontrol.']
]},
{code:'PG-RC-123',title:'Rent Control Coverage Determination',file:'rent-control/rent-control-coverage-determination.html',topic:'rent',tags:['rent-control','city','ordinance','rent'],laws:[
['LA Municipal Code § 151.00 et seq.','RSO covers rental units built on or before October 1, 1978.'],
['Civ. Code § 1947.12','AB 1482 exemptions: new construction under 15 years, single-family homes not owned by a corporation or REIT, owner-occupied duplex.'],
['Civ. Code § 1954.52','Costa-Hawkins limits local rent control.'],
['Civ. Code § 1946.2','AB 1482 just cause applies to non-RSO units.']
]},
{code:'PG-RC-125',title:'LA RSO Just-Cause Termination Notice',file:'rent-control/rso-just-cause-termination-notice.html',topic:'rent',tags:['rent-control','eviction','notice','city','ordinance'],laws:[
['LA Municipal Code § 151.09','RSO just cause for eviction and required notices.'],
['Civ. Code § 1946.2','AB 1482 just cause where the RSO does not apply.'],
['Code Civ. Proc. § 1161','Unlawful detainer after a valid termination notice.']
]},
{code:'PG-RC-124',title:'LA RSO Rent Increase Notice',file:'rent-control/rso-rent-increase-notice.html',topic:'rent',tags:['rent-control','rent','notice','city','ordinance'],laws:[
['LA Municipal Code § 151.00 et seq.','Annual allowable increase; registration required; relocation is not owed for a lawful increase.'],
['Civ. Code § 827(b)','30 days notice for increases of 10% or less.'],
['Civ. Code § 1947.12','The state cap does not replace a stricter local cap.']
]},
{code:'PG-DE9-021',title:'CA DE 9 Quarterly',file:'tax/ca-de9-quarterly.html',topic:'tax',tags:['tax','payroll','wage','state','fees'],laws:[
['Unc. Ins. Code § 1110','Quarterly payroll report (DE 9 and DE 9C) due the last day of the month after each quarter.'],
['Unc. Ins. Code §§ 976, 985','UI and SDI contributions.'],
['Unc. Ins. Code § 984','Employee SDI contribution rate.']
]},
{code:'PG-941-020',title:'Form 941 Quarterly',file:'tax/form-941-quarterly.html',topic:'tax',tags:['tax','payroll','federal','wage','payments'],laws:[
['IRC §§ 3101–3111','FICA: Social Security 6.2% up to the wage cap, Medicare 1.45% plus 0.9% over $200,000.'],
['IRC § 3402','Federal income tax withholding.'],
['IRC § 6302','Deposit rules (semiweekly or monthly).'],
['26 C.F.R. § 31.6011(a)-4','Form 941 is due the last day of the month after the quarter.']
]},
{code:'PG-PT-022',title:'Property Tax Worksheet',file:'tax/property-tax-worksheet.html',topic:'tax',tags:['tax','payments','county','state','records'],laws:[
['Cal. Const. art. XIII A, § 1','Prop 13: 1% base tax; assessed value grows at most 2% a year.'],
['Rev. & Tax. Code § 750 et seq.','Assessment of property.'],
['Rev. & Tax. Code § 2601 et seq.','Collection and delinquency.'],
['Rev. & Tax. Code § 218','Homeowners\' exemption.']
]},
{code:'PG-W2-023',title:'W-2 / 1099 Tracking',file:'tax/w2-1099-tracking.html',topic:'tax',tags:['tax','payroll','federal','vendors','records'],laws:[
['IRC § 6051','Form W-2 for employees by January 31.'],
['IRC § 6041','Form 1099-NEC for non-employee pay of $600 or more.'],
['IRC §§ 6721, 6722','Penalties for late or incorrect information returns.'],
['26 C.F.R. § 1.6041-1','Reporting rules for information returns.']
]}
    ]);
})();
