# PropertyGuard — Fillable Form Library

## How to Use This Document Library

### Digital Filling
1. Open `library/form.html` in any modern browser (Chrome, Safari, Edge).
2. Click a form card to open the fillable form.
3. Click form fields to type directly.
4. Auto-calculations work in real-time (rent increases, deposits, pay stubs, tax totals, owner statements).
5. Checkboxes and radio buttons are interactive.

### PDF Export
- Open any individual form file in your browser.
- Press `Ctrl+P` (Windows) or `Cmd+P` (Mac).
- Select "Save as PDF".
- The CSS is optimized for 8.5" × 11" letter size.
- Each form prints on its own page with proper margins.
- All forms print in standard black and white (per policy).

### Organised Folders
Forms are grouped by topic under `library/`:

| Folder | Forms |
|--------|-------|
| `employment/` | Manager Employment Agreement, Lodging Credit Agreement, Meal Break Waiver, Pay Stub, Time Log, Employee Handbook Acknowledgment, Expense Reimbursement Request |
| `tenant-lease/` | Residential & Commercial Lease, Rental Application, Rent Increase, 3-Day/30/60-Day Notices, Security Deposit Itemization, Move-In/Out Inspection, Late Rent, Notice to Vacate, Pet Addendum, Lease Renewal, Move-Out Checklist, Listing, Showing Log, Open House Sign-In, Application Fee Receipt, Income Verification, Landlord Reference Check, Adverse Action, Roommate Agreement, Parking, Storage, Move-In Welcome Packet, Pre-Occupancy Inspection, Move-In Photo Log, Keys/Access Receipt, Garage Door Opener Receipt, Complaint Log, Lease Violation Warning, 3-Day Cure or Quit, Change in Terms, Noise Disturbance Warning, Unauthorized Occupant/Pet Notice, Pre-Move-Out Inspection Offer, Final Move-Out Inspection, Forwarding Address, Key Return Walkthrough, Abandoned Property (Notice/Inventory/Disposal) |
| `operations/` | Work Order, Vendor COI Verification, Payment Receipt (Rent Receipt), Maintenance Request, Vendor Work Order, Emergency Maintenance Authorization, Preventive Maintenance Checklist, Vendor Application, Vendor W-9, Vendor Performance Evaluation, Capital Improvement Request, Unit Turnover Checklist, Pool/Spa Service Log, Elevator Maintenance Log, Landscape Service Log, Energy & Water Usage Log, IPM Pest Service Log, Vendor Procurement Scorecard |
| `payments/` | ACH Payment Authorization, Wire Transfer Request, Card Payment Authorization, Vendor ACH Payout, Payment Plan Agreement, NSF Check Notice, Vendor Invoice Payment Request, Refund Request Form |
| `tax/` | Form 941, CA DE 9, Property Tax Worksheet, W-2/1099 Tracking |
| `compliance/` | AB 1482 Exemption Notice, LA RSO Registration, Lead Paint Disclosure, Mold Disclosure, Notice of Entry, Fair Housing Poster, Reasonable Accommodation Request, Screening Criteria Matrix, Bed Bug Disclosure, Sex Offender Database Notice, Utility Responsibility Disclosure, Smoke/CO Detector Acknowledgment, Proof of Service, Attorney Referral, Sheriff Lockout Coordination, Subpoena Response Log, Incident/Accident Report, Workplace Injury Report (OSHA), Reasonable Accommodation Approval/Denial, Rent Increase Justification Worksheet, Relocation Assistance Authorization, Data Breach Notification, Security & Access Control Log, Insurance Claim Report, Cybersecurity Incident Report, ADA Accessibility Audit |
| `property-sale/` | Real Estate Transfer Disclosure Statement (TDS), Natural Hazard Disclosure Statement, Rent Roll & Tenancy Disclosure, Notice to Tenants of Sale / New Ownership, Security Deposit Transfer Statement, Property Sale Compliance Checklist |
| `ellis-act/` | Ellis Act Notice of Intent to Withdraw, Ellis Act Notice to Tenants, Ellis Act Relocation Assistance Authorization, Ellis Act Compliance Checklist |
| `rent-control/` | Rent Control Coverage Determination, LA RSO Rent Increase Notice, LA RSO Just-Cause Termination Notice, Rent Control Compliance Checklist |
| `management/` | Property Management Agreement, Owner Monthly Statement, Trust Account Reconciliation, Owner Reserve Fund Request, CAM Reconciliation, Annual Budget Proposal, Mileage Log, Petty Cash Voucher, On-Call Duty Log, After-Hours Emergency Call Log, Manager Overtime Authorization, Property Condition Audit (Annual), SOP Acknowledgment & Training Sign-off, Business Continuity Checklist, Tenant Satisfaction Survey, KPI & Performance Report, Staff Training Plan, Quality Assurance Audit |

### Form Categories (112 SOP Forms)
All forms map to the PropertyGuard SOP Binder Section 10 "Forms Index" (Forms 01-112). See `sop/` folder. Forms 101-112 are High-Value Systems forms (SOP Section 11).

### Governing Law (every form)

Every form carries a **Governing Law** block above the footer. The block lists the statute, ordinance, code or regulation that governs the form and links back to the correct entry in `property law/property law.html`.

The reference page `property law/property law.html` is the California property law master index:
- **By topic** — 17 topics (leasing, rent control, eviction, deposits, habitability, screening, disclosures, safety, sale, Ellis Act, privacy, payments, employment, tax, management, operations, accessibility).
- **Form index (A–Z)** — all 139 forms with the law that governs each one. Each form links back to its entry.
- **Law index (A–Z)** — each authority cited, with the forms it governs.
- **Tag index** — subject, process and level-of-government tags. Search and tag filters work offline.
- **Law sources** — official links to confirm the current text of each law.

The data lives in `js/law/property-law-data*.js` and the renderer in `js/law/property-law.js`. Add a new form by adding a record there and giving the form the same Governing Law block.

### Key Compliance Features Built-In
- ✅ Von Nothdurft minimum wage reference in lodging agreement
- ✅ AB 1482 / LA RSO cap calculations auto-populated
- ✅ LC § 226 pay stub with all 11 required items
- ✅ CC § 1950.5 security deposit 21-day timeline warning
- ✅ Fair housing compliant rental application (no protected class inquiries)
- ✅ CCP § 1161(2) 3-day notice format
- ✅ Wage Order 5 lodging credit caps ($954.43/$1,411.85, 2026)
- ✅ Immutable audit ID placeholders on every form
- ✅ Card surcharge caps per CC § 1748.1
- ✅ ACH RENT SEC code for recurring rent payments
- ✅ Lead paint and mold disclosures (federal/CA)
- ✅ 24-hour notice of entry per CC § 1954

This library serves as both **digital fillable templates** and **print-ready PDF masters** for your PropertyGuard document vault.
SECTION 10: THE "TOP 100" FORMS INDEX
(Mapped to the SOP Sections above for rapid retrieval)
1. Company & HR (Forms 01-10)
01. Fair Housing Poster | 02. Reasonable Accommodation Request | 03. Screening Criteria Matrix | 04. Employee Handbook Acknowledgment | 05. Resident Manager Employment Agreement | 06. Lodging Credit Agreement (Wage Order 5) | 07. Meal/Rest Break Waiver | 08. Time Log Sheet | 09. Itemized Pay Stub (LC § 226) | 10. Expense Reimbursement Request
2. Marketing & Leasing (Forms 11-25)
11. Listing Agreement | 12. Showing Log | 13. Open House Sign-In | 14. Rental Application | 15. Application Fee Receipt | 16. Income Verification Form | 17. Landlord Reference Check | 18. Adverse Action Notice (Denial) | 19. Lease Agreement (Residential) | 20. Lease Agreement (Commercial) | 21. Roommate/Joint Tenant Agreement | 22. Pet Agreement & Addendum | 23. Parking Space Assignment | 24. Storage Unit Addendum | 25. Move-In Welcome Packet
3. Disclosures & Move-In (Forms 26-35)
26. Lead-Based Paint Disclosure | 27. Bed Bug History Disclosure | 28. Mold Disclosure | 29. Registered Sex Offender Database Notice | 30. Utility Responsibility Disclosure | 31. Pre-Occupancy Inspection Report | 32. Move-In Photo Log | 33. Keys & Access Device Receipt | 34. Garage Door Opener Receipt | 35. Smoke/CO Detector Acknowledgment
4. Maintenance & Operations (Forms 36-50)
36. Maintenance Request Form | 37. Work Order (In-House) | 38. Vendor Work Order | 39. 24-Hour Right of Entry Notice | 40. Emergency Maintenance Authorization | 41. Preventive Maintenance Checklist (Quarterly) | 42. Vendor Application | 43. Vendor W-9 | 44. COI Verification Checklist | 45. Vendor Performance Evaluation | 46. Capital Improvement Request | 47. Unit Turnover Checklist | 48. Pool/Spa Service Log | 49. Elevator Maintenance Log | 50. Landscape Service Log
5. Financial & Accounting (Forms 51-65)
51. Rent Receipt | 52. Late Rent Notice | 53. Payment Plan Agreement | 54. NSF Check Notice & Fee | 55. Monthly Owner Statement | 56. Trust Account Reconciliation Sheet | 57. Vendor Invoice Payment Request | 58. Owner Reserve Fund Request | 59. CAM (Common Area Maintenance) Reconciliation | 60. Annual Budget Proposal | 61. Mileage Log | 62. Petty Cash Voucher | 63. Refund Request Form | 64. ACH Authorization Form | 65. Credit Card Payment Authorization
6. Tenant Relations & Violations (Forms 66-75)
66. Tenant Complaint Log | 67. Lease Violation Warning (1st Offense) | 68. 3-Day Notice to Cure or Quit (Violation) | 69. 3-Day Notice to Pay Rent or Quit | 70. 30-Day Notice of Change in Terms | 71. 30-Day Notice to Vacate (<1 yr tenancy) | 72. 60-Day Notice to Vacate (≥1 yr tenancy) | 73. Notice of Entry for Inspections | 74. Noise Disturbance Warning | 75. Unauthorized Occupant/Pet Notice
7. Move-Out & Deposits (Forms 76-85)
76. Notice to Vacate (Tenant) | 77. Pre-Move-Out Inspection Offer (CA § 1950.5) | 78. Final Move-Out Inspection Report | 79. Security Deposit Itemized Disposition Statement | 80. Forwarding Address Confirmation | 81. Key Return & Final Walkthrough Sign-off | 82. Abandoned Property Notice (CA § 1980) | 83. Storage of Abandoned Property Inventory | 84. Disposal of Abandoned Property Notice | 85. Lease Renewal Offer
8. Legal, Compliance & Risk (Forms 86-95)
86. Proof of Service (Posting & Mailing) | 87. Attorney Referral Form (Unlawful Detainer) | 88. Sheriff Lockout Coordination Form | 89. Subpoena Response Log | 90. Incident / Accident Report | 91. Workplace Injury Report (OSHA) | 92. Reasonable Accommodation Approval/Denial | 93. Rent Increase Justification Worksheet (AB 1482) | 94. Relocation Assistance Payment Authorization | 95. Data Breach Notification Template
9. Specialized / Manager Specific (Forms 96-100)
96. On-Call Duty Log | 97. After-Hours Emergency Call Log | 98. Manager Overtime Authorization Form | 99. Property Condition Audit (Annual) | 100. SOP Acknowledgment & Training Sign-off
Implementation Best Practices for the Manager/Owner
The "Red Folder" Rule: The Emergency Response Matrix (Section 8) and key legal notices (3-Day, 60-Day) should be printed in a physical, highly visible red folder on the manager's desk.
Digital + Physical: While PropertyGuard handles digital workflows, certain legal documents (Notices to Vacate, 3-Day Notices) must be physically posted on the door and sent via certified mail to be legally defensible in court.
Annual SOP Training: Require all on-site managers and owners to sign Form #100 (SOP Acknowledgment) annually. This proves to a judge or DLSE auditor that the company actively trains its staff on compliance, which is a strong defense against claims of "reckless disregard" for the law.
Audit Trail: Every form generated or action taken must be logged in the PropertyGuard immutable audit trail with a timestamp and user ID.