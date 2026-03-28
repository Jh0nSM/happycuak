document.addEventListener('DOMContentLoaded', () => {

    // ===== SCREEN NAVIGATION =====
    const screenPortada = document.getElementById('screenPortada');
    const screenDedicatoria = document.getElementById('screenDedicatoria');
    const goToDedicatoria = document.getElementById('goToDedicatoria');
    const goToPortada = document.getElementById('goToPortada');

    goToDedicatoria.addEventListener('click', () => {
        screenPortada.classList.remove('active');
        screenDedicatoria.classList.add('active');
        // Music keeps playing — no interruption!
    });

    goToPortada.addEventListener('click', () => {
        screenDedicatoria.classList.remove('active');
        screenPortada.classList.add('active');
    });

    // ===== DUCK RAIN =====
    const duckRain = document.getElementById('duckRain');
    const duckEmojis = ['🦆', '🐤', '🐥', '🦆', '🦆', '🎈', '🦆', '💛', '🦆'];

    function createDuckDrop() {
        const duck = document.createElement('div');
        duck.classList.add('duck-drop');
        duck.textContent = duckEmojis[Math.floor(Math.random() * duckEmojis.length)];
        duck.style.left = Math.random() * 100 + 'vw';
        duck.style.fontSize = (18 + Math.random() * 22) + 'px';
        duck.style.animationDuration = (4 + Math.random() * 6) + 's';
        duck.style.opacity = 0.5 + Math.random() * 0.5;
        duckRain.appendChild(duck);

        setTimeout(() => { duck.remove(); }, 12000);
    }

    // Initial burst
    for (let i = 0; i < 15; i++) {
        setTimeout(() => createDuckDrop(), i * 200);
    }
    // Continuous rain
    setInterval(createDuckDrop, 500);

    // ===== BACKGROUND MUSIC (single instance, never restarted) =====
    const bgMusic = document.getElementById('bgMusic');
    const musicToggle = document.getElementById('musicToggle');
    let musicPlaying = false;

    function tryAutoPlay() {
        bgMusic.volume = 0.4;
        const playPromise = bgMusic.play();

        if (playPromise !== undefined) {
            playPromise.then(() => {
                musicPlaying = true;
                musicToggle.classList.remove('paused');
            }).catch(() => {
                musicPlaying = false;
                musicToggle.classList.add('paused');

                const playOnInteraction = () => {
                    bgMusic.play().then(() => {
                        musicPlaying = true;
                        musicToggle.classList.remove('paused');
                    });
                    document.removeEventListener('click', playOnInteraction);
                    document.removeEventListener('touchstart', playOnInteraction);
                };
                document.addEventListener('click', playOnInteraction);
                document.addEventListener('touchstart', playOnInteraction);
            });
        }
    }

    tryAutoPlay();

    musicToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (musicPlaying) {
            bgMusic.pause();
            musicPlaying = false;
            musicToggle.classList.add('paused');
        } else {
            bgMusic.play();
            musicPlaying = true;
            musicToggle.classList.remove('paused');
        }
    });

    // ===== DUCK IMAGE CLICK =====
    const duckImg = document.getElementById('duckImg');
    if (duckImg) {
        duckImg.addEventListener('click', () => {
            playQuack();
            createLittleDucks(duckImg);
            duckImg.style.transform = 'scale(1.1) rotate(-10deg)';
            setTimeout(() => { duckImg.style.transform = ''; }, 200);
        });
    }

    function playQuack() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3);

            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.3);
        } catch (e) {}
    }

    function createLittleDucks(element) {
        const rect = element.getBoundingClientRect();
        for (let i = 0; i < 5; i++) {
            const duck = document.createElement('div');
            duck.innerText = '🦆';
            duck.style.position = 'fixed';
            duck.style.fontSize = Math.random() * 20 + 20 + 'px';
            duck.style.left = rect.left + rect.width / 2 + 'px';
            duck.style.top = rect.top + rect.height / 2 + 'px';
            duck.style.pointerEvents = 'none';
            duck.style.zIndex = '1000';
            duck.style.transition = 'all 1s ease-out';
            document.body.appendChild(duck);

            setTimeout(() => {
                const angle = Math.random() * Math.PI * 2;
                const distance = 100 + Math.random() * 150;
                duck.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(${Math.random() * 360}deg)`;
                duck.style.opacity = '0';
            }, 10);

            setTimeout(() => { duck.remove(); }, 1000);
        }
    }

    // ===== CAROUSEL =====
    const carouselTrack = document.getElementById('carouselTrack');
    const carouselPrev = document.getElementById('carouselPrev');
    const carouselNext = document.getElementById('carouselNext');
    const carouselCounter = document.getElementById('carouselCounter');
    const carouselDots = document.getElementById('carouselDots');

    if (carouselTrack) {
        const slides = carouselTrack.querySelectorAll('.carousel-slide');
        const totalSlides = slides.length;
        let currentSlide = 0;
        let autoPlayInterval;

        // Create dots
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => { goToSlide(i); resetAutoPlay(); });
            carouselDots.appendChild(dot);
        }

        const dots = carouselDots.querySelectorAll('.carousel-dot');

        function goToSlide(index) {
            currentSlide = index;
            carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            carouselCounter.textContent = `${currentSlide + 1} / ${totalSlides}`;
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });
        }

        function nextSlide() {
            goToSlide((currentSlide + 1) % totalSlides);
        }

        function prevSlide() {
            goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
        }

        carouselNext.addEventListener('click', () => { nextSlide(); resetAutoPlay(); });
        carouselPrev.addEventListener('click', () => { prevSlide(); resetAutoPlay(); });

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (!screenDedicatoria.classList.contains('active')) return;
            if (e.key === 'ArrowRight') { nextSlide(); resetAutoPlay(); }
            if (e.key === 'ArrowLeft') { prevSlide(); resetAutoPlay(); }
        });

        // Touch swipe
        let touchStartX = 0;
        const carouselContainer = document.getElementById('carouselContainer');

        carouselContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        carouselContainer.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const swipeDistance = touchStartX - touchEndX;
            if (Math.abs(swipeDistance) > 50) {
                if (swipeDistance > 0) nextSlide();
                else prevSlide();
                resetAutoPlay();
            }
        });

        // Auto-play
        function startAutoPlay() {
            autoPlayInterval = setInterval(nextSlide, 2000);
        }

        function resetAutoPlay() {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        }

        startAutoPlay();
    }
});
