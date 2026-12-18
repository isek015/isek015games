/* =========================================================
   ISEK015 GAMES — wspólny skrypt (strona główna + podstrony gier)
   Każdy moduł sprawdza, czy jego elementy istnieją na stronie.
   ========================================================= */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Menu mobilne ---------- */
    function initNav() {
        var toggle = document.querySelector('.nav-toggle');
        var menu = document.getElementById('menu');
        if (!toggle || !menu) return;

        function setOpen(open) {
            toggle.setAttribute('aria-expanded', String(open));
            toggle.querySelector('.sr-only').textContent = open ? 'Zamknij menu' : 'Otwórz menu';
            menu.classList.toggle('is-open', open);
        }
        toggle.addEventListener('click', function () {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) setOpen(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                toggle.focus();
            }
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 860) setOpen(false);
        });
    }

    /* ---------- Podświetlanie aktywnej sekcji w nawigacji ---------- */
    function initScrollSpy() {
        if (!('IntersectionObserver' in window)) return;
        var links = document.querySelectorAll('.nav-links a[href^="#"]');
        if (!links.length) return;
        var map = {};
        links.forEach(function (a) {
            var sec = document.getElementById(a.getAttribute('href').slice(1));
            if (sec) map[sec.id] = a;
        });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
                var a = map[en.target.id];
                if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
    }

    /* ---------- Animacje pojawiania przy przewijaniu ---------- */
    function initReveal() {
        var items = document.querySelectorAll('.reveal');
        if (!items.length) return;
        if (!('IntersectionObserver' in window) || reduceMotion) {
            items.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }
        var io = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-visible');
                    obs.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        items.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Rok w stopce ---------- */
    function initYear() {
        var el = document.querySelector('[data-year]');
        if (!el) return;
        var y = new Date().getFullYear();
        el.textContent = y > 2025 ? '2025–' + y : '2025';
    }

    /* ---------- Zegar biurowy (Europe/Warsaw) ---------- */
    var TZ = 'Europe/Warsaw';
    var IMG_DIR = './content/images/';
    var IMGS = {
        A: { src: IMG_DIR + 'background-A.webp', alt: 'Suisei przy biurku z kubkiem kawy – godziny pracy biura' },
        B: { src: IMG_DIR + 'background-B.webp', alt: 'Suisei śpi na biurku po godzinach pracy' },
        // Plik na dysku nazywa się „Background-C.webp" (wielka litera) – GitHub Pages rozróżnia wielkość liter.
        C: { src: IMG_DIR + 'Background-C.webp', alt: 'Specjalna grafika na godzinę 21:37' }
    };

    function initClock() {
        var clockEl = document.getElementById('current-time');
        if (!clockEl) return;

        var hEl = clockEl.querySelector('[data-h]');
        var mEl = clockEl.querySelector('[data-m]');
        var sEl = clockEl.querySelector('[data-s]');
        var dateEl = document.getElementById('office-date');
        var zoneEl = document.getElementById('office-zone');
        var imgEl = document.getElementById('timeimg');

        var partsFmt, dateFmt;
        try {
            partsFmt = new Intl.DateTimeFormat('en-GB', {
                timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
            });
            dateFmt = new Intl.DateTimeFormat('pl-PL', {
                timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
            });
        } catch (err) {
            partsFmt = null; // starsze przeglądarki bez obsługi stref – czas urządzenia
        }

        function warsawNow(now) {
            if (!partsFmt) {
                return { y: now.getFullYear(), mo: now.getMonth() + 1, d: now.getDate(), h: now.getHours(), mi: now.getMinutes(), s: now.getSeconds(), offset: null };
            }
            var p = {};
            partsFmt.formatToParts(now).forEach(function (x) { if (x.type !== 'literal') p[x.type] = parseInt(x.value, 10); });
            var asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
            var offset = Math.round((asUTC - Math.floor(now.getTime() / 1000) * 1000) / 3600000);
            return { y: p.year, mo: p.month, d: p.day, h: p.hour % 24, mi: p.minute, s: p.second, offset: offset };
        }

        var pad = function (n) { return String(n).padStart(2, '0'); };
        var lastDay = '', lastImg = '', swapTimer = null;

        function pickImage(h, m) {
            var minuteOfDay = h * 60 + m;
            if (minuteOfDay >= 10 * 60 && minuteOfDay <= 18 * 60 - 1) return 'A';   // 10:00–17:59
            if (minuteOfDay === 21 * 60 + 37) return 'C';                          // 21:37
            return 'B';
        }

        function setImage(key) {
            if (!imgEl || key === lastImg) return;
            var first = lastImg === '';
            lastImg = key;
            var next = IMGS[key];
            if (first || reduceMotion) {
                imgEl.src = next.src; imgEl.alt = next.alt;
                return;
            }
            imgEl.classList.add('is-swapping');
            clearTimeout(swapTimer);
            swapTimer = setTimeout(function () {
                imgEl.onload = function () { imgEl.classList.remove('is-swapping'); };
                imgEl.onerror = function () { imgEl.classList.remove('is-swapping'); };
                imgEl.src = next.src; imgEl.alt = next.alt;
            }, 350);
        }

        function render() {
            var now = new Date();
            var t = warsawNow(now);
            var hh = pad(t.h), mm = pad(t.mi), ss = pad(t.s);
            if (hEl.textContent !== hh) hEl.textContent = hh;
            if (mEl.textContent !== mm) mEl.textContent = mm;
            sEl.textContent = ss;
            clockEl.setAttribute('datetime', t.y + '-' + pad(t.mo) + '-' + pad(t.d) + 'T' + hh + ':' + mm + ':' + ss);

            var dayKey = t.y + '-' + t.mo + '-' + t.d + '-' + t.offset;
            if (dayKey !== lastDay) {
                lastDay = dayKey;
                if (dateEl) {
                    var ds = dateFmt ? dateFmt.format(now) : now.toLocaleDateString('pl-PL');
                    dateEl.textContent = ds.charAt(0).toUpperCase() + ds.slice(1);
                }
                if (zoneEl) {
                    zoneEl.textContent = t.offset === 2 ? 'Czas w Polsce · czas letni (CEST, UTC+2)'
                        : t.offset === 1 ? 'Czas w Polsce · czas zimowy (CET, UTC+1)'
                        : 'Czas w Polsce (Europe/Warsaw)';
                }
            }

            // Dzień/noc/21:37 – na godzinę wcześniej ładujemy grafikę specjalną, by pojawiła się bez opóźnienia.
            if (t.h === 21 && t.mi === 36 && !IMGS.C.preloaded) {
                IMGS.C.preloaded = true;
                (new Image()).src = IMGS.C.src;
            }
            setImage(pickImage(t.h, t.mi));
        }

        function tick() {
            render();
            setTimeout(tick, 1000 - (Date.now() % 1000) + 5); // synchronizacja z pełną sekundą
        }
        document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });
        tick();
    }

    function init() {
        initNav();
        initScrollSpy();
        initReveal();
        initYear();
        initClock();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
