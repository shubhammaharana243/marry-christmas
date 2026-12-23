/* =========================================================
           1. FALLING SNOW & TWINKLING STARS CANVAS
           ========================================================= */
        const canvas = document.getElementById('snowCanvas');
        const ctx = canvas.getContext('2d');
        let width, height, snowflakes = [], stars = [];

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initParticles();
        }

        function initParticles() {
            snowflakes = Array.from({ length: Math.min(115, Math.floor(width / 12)) }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 2.8 + 0.8,
                speedY: Math.random() * 1.15 + 0.35,
                speedX: Math.random() * 0.6 - 0.3,
                opacity: Math.random() * 0.6 + 0.25
            }));

            stars = Array.from({ length: 50 }, () => ({
                x: Math.random() * width,
                y: Math.random() * (height * 0.65),
                r: Math.random() * 1.5 + 0.4,
                alpha: Math.random(),
                delta: (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1)
            }));
        }

        function animateSnow() {
            ctx.clearRect(0, 0, width, height);

            // Twinkling stars
            for (const s of stars) {
                s.alpha += s.delta;
                if (s.alpha <= 0.1 || s.alpha >= 1) s.delta *= -1;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 241, 168, ${s.alpha})`;
                ctx.fill();
            }

            // Falling snow
            for (const f of snowflakes) {
                f.y += f.speedY;
                f.x += f.speedX + Math.sin(f.y * 0.01) * 0.25;

                if (f.y > height) {
                    f.y = -5;
                    f.x = Math.random() * width;
                }
                if (f.x > width) f.x = 0;
                if (f.x < 0) f.x = width;

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
                ctx.fill();
            }

            requestAnimationFrame(animateSnow);
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animateSnow();

        /* =========================================================
           2. GLOWING STRING FAIRY LIGHTS
           ========================================================= */
        const fairyLights = document.getElementById('fairyLights');
        function buildLights() {
            fairyLights.innerHTML = '';
            const count = Math.max(10, Math.floor(window.innerWidth / 68));
            for (let i = 0; i < count; i++) {
                const bulb = document.createElement('div');
                bulb.className = 'bulb';
                fairyLights.appendChild(bulb);
            }
        }
        window.addEventListener('resize', buildLights);
        buildLights();

        /* =========================================================
           3. CONFETTI BURST HELPER
           ========================================================= */
        function launchConfetti(originX, originY, count = 56) {
            const colors = ['#f5d061', '#fff1a8', '#e63946', '#4ade80', '#ffffff'];
            for (let i = 0; i < count; i++) {
                const el = document.createElement('div');
                el.className = 'confetti';
                el.style.left = originX + 'px';
                el.style.top = originY + 'px';
                el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                document.body.appendChild(el);

                const angle = Math.random() * Math.PI * 2;
                const velocity = Math.random() * 210 + 75;
                const tx = Math.cos(angle) * velocity;
                const ty = Math.sin(angle) * velocity - 110;
                const rot = Math.random() * 720 - 360;

                el.animate([
                    { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                    { transform: `translate(${tx}px, ${ty + 170}px) rotate(${rot}deg)`, opacity: 0 }
                ], {
                    duration: Math.random() * 750 + 850,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }).onfinish = () => el.remove();
            }
        }

        
        /* =========================================================
        4. LIVE COUNTDOWN
        ========================================================= */

        let hasCelebratedCountdown = false;

        function updateCountdown() {

            const now = new Date();

            // Your target date
            const target = new Date(2026, 11, 23, 2, 0, 0);

            const remaining = target - now;

            const grid = document.getElementById('countdownGrid');
            const heading = document.getElementById('countdownHeading');
            const banner = document.getElementById('celebrationBanner');

            const countdownSection = document.getElementById('countdownSection');
            const christmasCelebration = document.getElementById('christmasCelebration');
            const giftSection = document.getElementById("giftSection");

            // CHECK: Countdown finished?
            if (remaining <= 0) {

                // Hide countdown
                countdownSection.classList.add('hidden');

                // Show Christmas tree
                christmasCelebration.classList.remove('hidden');
                giftSection.classList.remove('hidden');

                // Hide old countdown elements
                grid.classList.add('hidden');
                heading.classList.add('hidden');

                // Celebrate only once
                if (!hasCelebratedCountdown) {
                    hasCelebratedCountdown = true;
                    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 80);
                }

                return;

            } else {

                // Countdown is still running
                countdownSection.classList.remove('hidden');

                // Hide Christmas tree
                christmasCelebration.classList.add('hidden');

                // Show countdown
                grid.classList.remove('hidden');
                heading.classList.remove('hidden');
            }

            // Calculate remaining time
            const d = Math.floor(remaining / (1000 * 60 * 60 * 24));
            const h = Math.floor((remaining / (1000 * 60 * 60)) % 24);
            const m = Math.floor((remaining / (1000 * 60)) % 60);
            const s = Math.floor((remaining / 1000) % 60);

            // Update HTML
            document.getElementById('days').textContent = String(d).padStart(2, '0');
            document.getElementById('hours').textContent = String(h).padStart(2, '0');
            document.getElementById('minutes').textContent = String(m).padStart(2, '0');
            document.getElementById('seconds').textContent = String(s).padStart(2, '0');

        }

        updateCountdown();
        setInterval(updateCountdown, 1000);


        /* =========================================================
           5. INTERACTIVE GIFT BOX & GREETING CARD MODAL
           ========================================================= */
        const giftBox = document.getElementById('giftBox');
        const reopenGiftBtn = document.getElementById('reopenGiftBtn');
        const greetingModal = document.getElementById('greetingModal');
        const closeCardX = document.getElementById('closeCardX');
        const closeAndResetBtn = document.getElementById('closeAndResetBtn');
        const giftHint = document.getElementById('giftHint');

        let isGiftOpen = false;
        let cardTimer = null;

        function openGift() {
            if (isGiftOpen) {
                showGreetingCard();
                return;
            }
            isGiftOpen = true;

            const rect = giftBox.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

            giftBox.classList.add('gift-open');
            launchConfetti(cx, cy, 70);
            giftHint.textContent = 'Surprise! Here is your Christmas card ✨';
            reopenGiftBtn.classList.remove('hidden');

            // Smoothly pop open the greeting card after the lid starts lifting
            clearTimeout(cardTimer);
            cardTimer = setTimeout(() => {
                showGreetingCard();
            }, 380);
        }

        function showGreetingCard() {
            greetingModal.classList.remove('hidden');
            greetingModal.classList.add('flex');
            requestAnimationFrame(() => {
                greetingModal.classList.add('show');
            });
        }

        function closeAndResetGift() {
            clearTimeout(cardTimer);
            greetingModal.classList.remove('show');
            setTimeout(() => {
                greetingModal.classList.add('hidden');
                greetingModal.classList.remove('flex');
            }, 250);

            // Reset gift box so visitors can click and pop it open again
            giftBox.classList.remove('gift-open');
            isGiftOpen = false;
            giftHint.textContent = 'Click the gift box to pop the lid and reveal your Christmas card!';
            reopenGiftBtn.classList.add('hidden');
        }

        giftBox.addEventListener('click', openGift);
        reopenGiftBtn.addEventListener('click', closeAndResetGift);
        closeCardX.addEventListener('click', closeAndResetGift);
        closeAndResetBtn.addEventListener('click', closeAndResetGift);
        greetingModal.addEventListener('click', (e) => {
            if (e.target === greetingModal) closeAndResetGift();
        });

        /* =========================================================
           6. WEB AUDIO API — GENTLE CHRISTMAS CHIME MELODY
           ========================================================= */
        const musicBtn = document.getElementById('musicBtn');
        const musicLabel = document.getElementById('musicLabel');
        let audioCtx = null;
        let isPlaying = false;
        let melodyTimer = null;

        // "We Wish You a Merry Christmas" (frequency in Hz, duration in beats)
        const melody = [
            [392.00, 1],
            [523.25, 1],
            [523.25, 0.5], [587.33, 0.5], [523.25, 0.5], [493.88, 0.5],
            [440.00, 1], [440.00, 1], [440.00, 1],
            [587.33, 1], [587.33, 0.5], [659.25, 0.5], [587.33, 0.5], [523.25, 0.5],
            [493.88, 1], [392.00, 1], [392.00, 1],
            [659.25, 1], [659.25, 0.5], [698.46, 0.5], [659.25, 0.5], [587.33, 0.5],
            [523.25, 1], [440.00, 1], [392.00, 0.5], [392.00, 0.5],
            [440.00, 1], [587.33, 1], [493.88, 1],
            [523.25, 2], [0, 1]
        ];

        function playChime(freq, startTime, duration) {
            if (freq === 0) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(startTime);
            osc.stop(startTime + duration + 0.05);
        }

        function scheduleMelody() {
            if (!isPlaying) return;
            const beat = 0.42;
            let time = audioCtx.currentTime + 0.05;
            let totalDuration = 0;

            for (const [freq, dur] of melody) {
                playChime(freq, time, dur * beat);
                time += dur * beat;
                totalDuration += dur * beat;
            }

            melodyTimer = setTimeout(scheduleMelody, totalDuration * 1000);
        }

        
                // Music Permission Popup
        const musicPopup = document.getElementById('musicPopup');
        const yesMusic = document.getElementById('yesMusic');
        const noMusic = document.getElementById('noMusic');
        const music = document.getElementById("bgMusic");

        // YES button
        yesMusic.addEventListener("click", async function() {

    music.volume = 0; // Start with zero volume

    try {
        await music.play();

        musicPopup.style.display = "none";

        // Slowly increase volume
        const fadeDuration = 3500; // 2.5 seconds
        const maxVolume = 1;

        const steps = 100;
        const stepTime = fadeDuration / steps;
        let currentStep = 0;

        const fadeInterval = setInterval(() => {

            currentStep++;

            music.volume = Math.min(
                (currentStep / steps) * maxVolume,
                maxVolume
            );

            if (currentStep >= steps) {
                clearInterval(fadeInterval);
                music.volume = maxVolume;
            }

        }, stepTime);

    } catch(error) {
        alert("Music could not be played. Please try again.");
    }

});

        // NO button
        noMusic.addEventListener('click', () => {
            musicPopup.style.display = 'none';
            music.pause();
        });