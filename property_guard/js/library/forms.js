/* Library: auto-calculations for the fillable forms. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};

    function money(n) { return '$' + n.toFixed(2); }
    function num(v) { return parseFloat(v) || 0; }
    function byId(id) { return document.getElementById(id); }

    function updateGrossNet() {
        var gross = 0;
        document.querySelectorAll('#form-4 .amt-reg, #form-4 .amt-ot, #form-4 .amt-dt, #form-4 .amt-meal, #form-4 .amt-rest, #form-4 .amt-oncall, #form-4 .amt-expense').forEach(function (el) {
            gross += num(el.value.replace('$', ''));
        });
        if (byId('gross-4')) byId('gross-4').value = money(gross);

        var dedTotal = 0;
        document.querySelectorAll('.ded').forEach(function (el) {
            dedTotal += num(el.value);
        });
        if (byId('total-ded-4')) byId('total-ded-4').value = money(dedTotal);
        if (byId('net-pay-4')) byId('net-pay-4').textContent = money(gross - dedTotal);
    }

    function calcLodgingCredit(fmv) {
        byId('twothirds-2').value = money(fmv * 2 / 3);
        byId('cap-single-2').value = money(fmv * 2 / 3);
        byId('cap-couple-2').value = money(fmv * 2 / 3);
        // Compare with Wage Order 5 caps.
        var singleCap = Math.min(fmv * 2 / 3, 954.43);
        var coupleCap = Math.min(fmv * 2 / 3, 1411.85);
        byId('credit-single-2').value = money(singleCap);
        byId('credit-couple-2').value = money(coupleCap);
        byId('final-credit-2').value = coupleCap.toFixed(2); // Default to couple for safety
    }

    function calcPayStub(e) {
        var hoursReg = document.querySelector('.hours-reg');
        var rateReg = document.querySelector('.rate-reg');
        if (!hoursReg || !rateReg) return;

        if (e.target.classList.contains('hours-reg') || e.target.classList.contains('rate-reg')) {
            document.querySelector('.amt-reg').value = money(num(hoursReg.value) * num(rateReg.value));
            updateGrossNet();
        }
        if (e.target.classList.contains('hours-ot')) {
            var otRate = num(rateReg.value) * 1.5;
            document.querySelector('.rate-ot').value = otRate.toFixed(2);
            document.querySelector('.amt-ot').value = money(num(document.querySelector('.hours-ot').value) * otRate);
            updateGrossNet();
        }
        if (e.target.classList.contains('hours-dt')) {
            var dtRate = num(rateReg.value) * 2;
            document.querySelector('.rate-dt').value = dtRate.toFixed(2);
            document.querySelector('.amt-dt').value = money(num(document.querySelector('.hours-dt').value) * dtRate);
            updateGrossNet();
        }
        if (e.target.classList.contains('ded')) {
            updateGrossNet();
        }
    }

    function calcRentIncrease() {
        var current = num(byId('current-rent-7').value);
        var newRent = num(byId('new-rent-7').value);
        var diff = newRent - current;
        var pct = current > 0 ? ((diff / current) * 100).toFixed(2) : 0;
        byId('increase-amt-7').value = money(diff);
        byId('increase-pct-7').value = pct + '%';

        var notice = byId('notice-date-7').value;
        var effective = byId('effective-date-7').value;
        if (notice && effective) {
            var days = Math.ceil((new Date(effective) - new Date(notice)) / (1000 * 60 * 60 * 24));
            byId('days-between-7').value = days;
        }
    }

    function calcNoticeTotal() {
        var total = 0;
        document.querySelectorAll('#form-8 tbody tr:not(:last-child)').forEach(function (row) {
            var cells = row.querySelectorAll('input');
            if (cells[3]) total += num(cells[3].value);
        });
        byId('total-due-8').value = money(total);
    }

    function calcDeposit() {
        var orig = num(byId('orig-dep-10').value);
        var dedTotal = 0;
        document.querySelectorAll('.ded-10').forEach(function (el) {
            dedTotal += num(el.value);
        });
        byId('total-ded-10').value = dedTotal.toFixed(2);
        byId('refund-10').value = Math.max(0, orig - dedTotal).toFixed(2);
    }

    function calcReceiptTotal() {
        var total = 0;
        document.querySelectorAll('.pay-amt').forEach(function (el) {
            total += num(el.value);
        });
        byId('total-paid-15').value = total.toFixed(2);
    }

    PG.forms = {
        updateGrossNet: updateGrossNet
    };

    window.updateGrossNet = updateGrossNet;

    document.addEventListener('input', function (e) {
        var id = e.target.id;
        // Form 2: Lodging Credit Calculations
        if (id === 'fmv-2' && byId('twothirds-2')) calcLodgingCredit(num(e.target.value));
        // Form 4: Pay Stub Calculations
        if (byId('form-4')) calcPayStub(e);
        // Form 7: Rent Increase Calculations
        if ((id === 'current-rent-7' || id === 'new-rent-7') && byId('increase-amt-7')) calcRentIncrease();
        // Form 8: 3-Day Notice Totals
        if (e.target.closest('#form-8 tbody')) calcNoticeTotal();
        // Form 10: Security Deposit
        if ((id === 'orig-dep-10' || e.target.classList.contains('ded-10')) && byId('total-ded-10')) calcDeposit();
        // Form 15: Payment Receipt
        if (e.target.classList.contains('pay-amt') && byId('total-paid-15')) calcReceiptTotal();
    });

    document.addEventListener('DOMContentLoaded', function () {
        var date1 = byId('date-1');
        if (date1) date1.textContent = new Date().toLocaleDateString();
    });
})();
