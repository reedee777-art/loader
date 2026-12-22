// ==UserScript==
// @name         ADSLab Auto Reload
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Автоматически нажимает кнопку Reload через 65 секунд после загрузки страницы
// @author       you
// @match        https://adslab.me/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const DELAY_MS = 65 * 1000; // 65 секунд

    // Ищем кнопку Reload по тексту и классам/иконке
    function findReloadButton() {
        // Вариант 1: по классам + тексту
        const buttons = document.querySelectorAll('button');
        for (const btn of buttons) {
            const text = (btn.textContent || '').trim().toLowerCase();
            const hasRefreshIcon = btn.querySelector('svg.lucide-refresh-cw');
            const hasBaseClasses =
                btn.classList.contains('flex-1') &&
                btn.classList.contains('rounded-xl');

            if (text === 'reload' && (hasRefreshIcon || hasBaseClasses)) {
                return btn;
            }
        }
        // Вариант 2: просто по тексту "Reload"
        for (const btn of buttons) {
            if ((btn.textContent || '').trim().toLowerCase() === 'reload') {
                return btn;
            }
        }
        return null;
    }

    function clickWhenReady() {
        const btn = findReloadButton();
        if (btn && !btn.disabled) {
            btn.click();
            console.log('[ADSLab Auto Reload] Кнопка Reload нажата');
            return true;
        }
        return false;
    }

    // Ждём 65 секунд, затем пытаемся нажать. Если кнопки ещё нет — пробуем каждые 2 сек.
    setTimeout(() => {
        if (clickWhenReady()) return;

        const interval = setInterval(() => {
            if (clickWhenReady()) {
                clearInterval(interval);
            }
        }, 2000);

        // Защита от бесконечного цикла — прекращаем через 60 сек попыток
        setTimeout(() => clearInterval(interval), 60 * 1000);
    }, DELAY_MS);
})();
