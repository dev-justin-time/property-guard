/* Core: onboarding flow (account type, plan, bank link). */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};
    var step = 1;

    function resetOnboarding() {
        step = 1;
        updateOnboardingUI();
    }

    function updateOnboardingUI() {
        document.querySelectorAll('.onboarding-step').forEach(function (s) {
            s.classList.add('hidden');
        });
        var current = document.getElementById('onboard-step-' + step);
        if (current) current.classList.remove('hidden');
        var num = document.getElementById('onboarding-step-num');
        if (num) num.textContent = step;
        var progress = document.getElementById('onboarding-progress');
        if (progress) progress.style.width = (step * 20) + '%';
    }

    function nextOnboardingStep() {
        if (step < 5) {
            step++;
            updateOnboardingUI();
        }
    }

    function prevOnboardingStep() {
        if (step > 1) {
            step--;
            updateOnboardingUI();
        }
    }

    function showOnboarding() {
        PG.nav.showPage('onboarding-page');
        resetOnboarding();
    }

    function selectAccountType(type) {
        nextOnboardingStep();
    }

    function selectPlan(plan) {
        if (step === 3) {
            nextOnboardingStep();
        } else {
            showOnboarding();
            step = 3;
            updateOnboardingUI();
        }
    }

    PG.onboarding = {
        reset: resetOnboarding,
        next: nextOnboardingStep,
        prev: prevOnboardingStep,
        update: updateOnboardingUI,
        open: showOnboarding,
        selectAccountType: selectAccountType,
        selectPlan: selectPlan,
        getStep: function () { return step; }
    };

    window.showOnboarding = showOnboarding;
    window.resetOnboarding = resetOnboarding;
    window.nextOnboardingStep = nextOnboardingStep;
    window.prevOnboardingStep = prevOnboardingStep;
    window.updateOnboardingUI = updateOnboardingUI;
    window.selectAccountType = selectAccountType;
    window.selectPlan = selectPlan;
})();
