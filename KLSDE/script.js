/* Podstrona KLS: Deluxe Edition – licznik, galeria i rotacja sprite'ów Suisei */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ==================== LICZNIK DO PREMIERY ====================
    var countdownElement = document.getElementById('countdownTimer');
    var countdownInterval;

    function updateCountdown() {
        if (!countdownElement) return; // element nie występuje na tej stronie

        var countdownDate = new Date('November 9, 2024 22:00:00 GMT+1');
        var distance = countdownDate - new Date().getTime();

        if (distance < 0) {
            countdownElement.textContent = 'OFICJALNA PREMIERA GRY!';
            clearInterval(countdownInterval);
            return;
        }

        var days = Math.floor(distance / (1000 * 60 * 60 * 24));
        var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        var seconds = Math.floor((distance % (1000 * 60)) / 1000);

        countdownElement.textContent = days + 'd ' + hours + 'h ' + minutes + 'm ' + seconds + 's';
    }

    if (countdownElement) {
        updateCountdown();
        countdownInterval = setInterval(updateCountdown, 1000);
    }

    // ==================== GALERIA ====================
    var currentIndex = 0;
    var images = [
        'sources/gallery/img1.webp',
        'sources/gallery/img2.webp',
        'sources/gallery/img3.webp',
        'sources/gallery/img4.webp',
        'sources/gallery/img5.webp'
    ];
    var mainImage = document.getElementById('mainImage');
    var thumbs = document.querySelectorAll('.thumbnails .thumb');
    var galleryInterval = null;

    function markActive(src) {
        thumbs.forEach(function (t) {
            var on = t.getAttribute('data-src') === src;
            t.classList.toggle('is-active', on);
            if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
        });
    }

    function changeImage(src) {
        if (!mainImage) return;
        var idx = images.indexOf(src);
        if (idx !== -1) currentIndex = idx;
        markActive(src);

        mainImage.classList.add('fade-out');
        setTimeout(function () {
            mainImage.src = src;
            mainImage.classList.remove('fade-out');
        }, reduceMotion ? 0 : 300);
    }
    window.changeImage = changeImage; // zachowane dla zgodności z wcześniejszą wersją strony

    function nextImage() {
        currentIndex = (currentIndex + 1) % images.length;
        changeImage(images[currentIndex]);
    }

    function startGallery() {
        if (reduceMotion) return; // bez automatycznego przełączania przy ograniczonym ruchu
        clearInterval(galleryInterval);
        galleryInterval = setInterval(nextImage, 5000);
    }

    thumbs.forEach(function (thumb) {
        thumb.addEventListener('click', function () {
            changeImage(thumb.getAttribute('data-src'));
            startGallery(); // kliknięcie resetuje timer auto-slide
        });
    });
    startGallery();

    // ==================== ROTACJA OBRAZÓW SUISEI ====================
    var suiseiIndex = 0;
    var suiseiImages = [
        'sources/suisei0.webp',
        'sources/suisei1.webp',
        'sources/suisei2.webp',
        'sources/suisei3.webp',
        'sources/suisei4.webp'
    ];
    var suiseiImage = document.getElementById('suiseiImage');

    function nextSuiseiImage() {
        if (!suiseiImage) return;
        suiseiImage.classList.add('fade-out');
        setTimeout(function () {
            suiseiIndex = (suiseiIndex + 1) % suiseiImages.length;
            suiseiImage.src = suiseiImages[suiseiIndex];
            suiseiImage.classList.remove('fade-out');
        }, 400);
    }

    if (suiseiImage && !reduceMotion) setInterval(nextSuiseiImage, 7000);
})();
