// ==UserScript==
// @name         AdsLab Captcha Auto Claim
// @namespace    http://tampermonkey.net/
// @version      1.3
// @description  Нажимает Claim после появления сообщения AdsLab captcha и кнопку Klaim DOGE (исключение: bigmobfaucet.com — клик через 4 сек)
// @match        *://*/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    let timerActive = false;        // для AdsLab
    let timerActiveKlaim = false;   // для Klaim DOGE
    let timerActiveBigmob = false;  // для bigmobfaucet.com

    const isBigmob = location.hostname.includes('bigmobfaucet.com');

    // Общая проверка: можно ли кликать по кнопке
    function isClickable(btn) {
        if (!btn) return false;
        if (btn.disabled) return false;
        if (btn.hasAttribute('disabled')) return false;
        if (btn.getAttribute('aria-disabled') === 'true') return false;
        // непустой data-lock = кнопка заблокирована
        if (btn.getAttribute('data-lock')) return false;
        return true;
    }

    // ---- Исключение: bigmobfaucet.com ----
    // На этом сайте не ждём сообщения AdsLab — просто кликаем
    // по основной submit-кнопке через 4 секунды после её появления.
    function checkBigmob() {
        if (!isBigmob || timerActiveBigmob) return;

        const button = document.querySelector(
            'button.button.button-primary[type="submit"]'
        );

        if (!isClickable(button)) return;

        timerActiveBigmob = true;
        console.log('[Bigmob] Button detected. Clicking in 4 seconds...');

        setTimeout(() => {
            timerActiveBigmob = false;

            const btn = document.querySelector(
                'button.button.button-primary[type="submit"]'
            );

            if (isClickable(btn)) {
                console.log('[Bigmob] Claim clicked');
                btn.click();
            } else {
                console.log('[Bigmob] Button is locked/disabled, skip');
            }
        }, 5000);
    }

    // ---- AdsLab ----
    function checkAdsLab() {
        // На bigmobfaucet.com работает отдельное исключение
        if (isBigmob) return;

        const note = [...document.querySelectorAll('p.fp-adslab-note')]
            .find(el => el.textContent.includes('Claiming opens a short captcha on AdsLab'));

        if (!note || timerActive) return;

        const button = note.closest('form')?.querySelector(
            'button.button.button-primary[type="submit"]'
        ) || document.querySelector(
            'button.button.button-primary[type="submit"]'
        );

        if (!isClickable(button)) return;

        timerActive = true;
        console.log('[AdsLab] Captcha detected. Clicking in 4 seconds...');

        setTimeout(() => {
            timerActive = false;

            const btn = note.closest('form')?.querySelector(
                'button.button.button-primary[type="submit"]'
            ) || document.querySelector(
                'button.button.button-primary[type="submit"]'
            );

            if (isClickable(btn)) {
                console.log('[AdsLab] Claim clicked');
                btn.click();
            } else {
                console.log('[AdsLab] Button is disabled, skip');
            }
        }, 5000);
    }

    // ---- Klaim DOGE ----
    function checkKlaim() {
        if (timerActiveKlaim) return;

        const button = document.querySelector(
            'button#claim-submit[type="submit"], button.cx2-btn.cx2-btn-gold[type="submit"]'
        );

        if (!isClickable(button)) return;

        timerActiveKlaim = true;
        console.log('[Klaim] Button detected. Clicking in 4 seconds...');

        setTimeout(() => {
            timerActiveKlaim = false;

            const btn = document.querySelector(
                'button#claim-submit[type="submit"], button.cx2-btn.cx2-btn-gold[type="submit"]'
            );

            if (isClickable(btn)) {
                console.log('[Klaim] Claim clicked');
                btn.click();
            } else {
                console.log('[Klaim] Button is locked/disabled, skip');
            }
        }, 5000);
    }

    function check() {
        checkBigmob();   // исключение для bigmobfaucet.com
        checkAdsLab();
        checkKlaim();
    }

    check();

    new MutationObserver(check).observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true
    });

    setInterval(check, 5000);
})();
