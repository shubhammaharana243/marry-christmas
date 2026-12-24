/* =========================================================
   0. PAGE SLIDER, NAVBAR SCROLL, LOCK STATE & POPUP STATE
   ========================================================= */
const bodyEl = document.body;
const pageSlider = document.querySelector(".page-slider");
const sideInfo = document.querySelector(".side-info");
const leftSlideBtn = document.querySelector(".left-slide");
const rightSlideBtn = document.querySelector(".right-slide");
const navbarEl = document.querySelector(".navbar");
const basicPanel = document.querySelector(".basic-page");
const vibePanel = document.querySelector(".my-vibe-page");

let isVibeActive = false;
let isCountdownUnlocked = false;
let hasOpenedPopupOnce = false;

function syncNavbarScroll() {
    if (!navbarEl) return;
    const activePanel = isVibeActive ? vibePanel : basicPanel;
    const scrollTop = activePanel ? activePanel.scrollTop : 0;
    navbarEl.classList.toggle("scrolled", scrollTop > 50);
}

function setSlideControlsEnabled(enabled) {
    if (pageSlider) {
        pageSlider.setAttribute("aria-hidden", String(!enabled));
        if ("inert" in pageSlider) {
            pageSlider.inert = !enabled;
        }
    }

    [leftSlideBtn, rightSlideBtn].forEach((btn) => {
        if (!btn) return;
        btn.setAttribute("aria-disabled", String(!enabled));
        btn.tabIndex = enabled ? 0 : -1;
    });
}

function setVibeView(showVibe) {
    if (!isCountdownUnlocked) return;

    isVibeActive = Boolean(showVibe);
    bodyEl.classList.toggle("show-vibe", isVibeActive);

    if (sideInfo) {
        sideInfo.classList.toggle("active", isVibeActive);
    }
    if (leftSlideBtn) {
        leftSlideBtn.setAttribute("aria-selected", String(!isVibeActive));
    }
    if (rightSlideBtn) {
        rightSlideBtn.setAttribute("aria-selected", String(isVibeActive));
    }

    if (basicPanel) basicPanel.scrollTop = 0;
    if (vibePanel) vibePanel.scrollTop = 0;
    syncNavbarScroll();

    if (isVibeActive) {
    resizeSky();
    buildStars();
    ensureSkyLoop();

    changeMusicMode("vibe");

} else {
    resizeCanvas();
    buildLights();
    ensureSnowLoop();

    changeMusicMode("basic");
}
}

rightSlideBtn?.addEventListener("click", () => setVibeView(true));
leftSlideBtn?.addEventListener("click", () => setVibeView(false));

basicPanel?.addEventListener("scroll", syncNavbarScroll, { passive: true });
vibePanel?.addEventListener("scroll", syncNavbarScroll, { passive: true });

function openMusicPopupAfterUnlock() {
    if (!isCountdownUnlocked || hasOpenedPopupOnce || !musicPopup) return;
    hasOpenedPopupOnce = true;
    musicPopup.hidden = false;
    musicPopup.style.display = "flex";
    bodyEl.classList.add("popup-active");
}

function closeMusicPopup() {
    if (musicPopup) {
        musicPopup.hidden = true;
        musicPopup.style.display = "none";
    }
    bodyEl.classList.remove("popup-active");
    syncNavbarScroll();
    if (!isVibeActive) {
        ensureSnowLoop();
    } else {
        ensureSkyLoop();
    }
}

/* =========================================================
   1. FALLING SNOW & TWINKLING STARS CANVAS (BASIC)
   ========================================================= */
const canvas = document.getElementById("snowCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;
let width = 0;
let height = 0;
let snowflakes = [];
let stars = [];
let snowRafId = null;

function initParticles() {
    snowflakes = Array.from({ length: Math.min(90, Math.floor(width / 14)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.6 + 0.8,
        speedY: Math.random() * 1.05 + 0.35,
        speedX: Math.random() * 0.5 - 0.25,
        opacity: Math.random() * 0.6 + 0.25
    }));

    stars = Array.from({ length: 42 }, () => ({
        x: Math.random() * width,
        y: Math.random() * (height * 0.65),
        r: Math.random() * 1.4 + 0.4,
        alpha: Math.random(),
        delta: (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1)
    }));
}

function resizeCanvas() {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
}

function animateSnow() {
    if (!ctx || !isCountdownUnlocked || isVibeActive || bodyEl.classList.contains("popup-active")) {
        snowRafId = null;
        return;
    }

    ctx.clearRect(0, 0, width, height);

    for (const s of stars) {
        s.alpha += s.delta;
        if (s.alpha <= 0.1 || s.alpha >= 1) s.delta *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 241, 168, ${s.alpha})`;
        ctx.fill();
    }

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

    snowRafId = requestAnimationFrame(animateSnow);
}

function ensureSnowLoop() {
    if (!snowRafId && isCountdownUnlocked && !isVibeActive && !bodyEl.classList.contains("popup-active")) {
        snowRafId = requestAnimationFrame(animateSnow);
    }
}

/* =========================================================
   2. GLOWING STRING FAIRY LIGHTS
   ========================================================= */
const fairyLights = document.getElementById("fairyLights");
let lastLightCount = 0;

function buildLights() {
    if (!fairyLights || !isCountdownUnlocked) return;
    const count = Math.max(10, Math.floor(window.innerWidth / 68));
    if (count === lastLightCount && fairyLights.children.length === count) return;
    lastLightCount = count;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const bulb = document.createElement("div");
        bulb.className = "bulb";
        frag.appendChild(bulb);
    }
    fairyLights.replaceChildren(frag);
}

/* =========================================================
   3. CONFETTI BURST HELPER
   ========================================================= */
function launchConfetti(originX, originY, count = 48) {
    const colors = ["#f5d061", "#fff1a8", "#e63946", "#4ade80", "#ffffff"];
    for (let i = 0; i < count; i++) {
        const el = document.createElement("div");
        el.className = "confetti";
        el.style.left = `${originX}px`;
        el.style.top = `${originY}px`;
        el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        bodyEl.appendChild(el);

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 210 + 75;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity - 110;
        const rot = Math.random() * 720 - 360;

        el.animate(
            [
                { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
                { transform: `translate(${tx}px, ${ty + 170}px) rotate(${rot}deg)`, opacity: 0 }
            ],
            {
                duration: Math.random() * 750 + 850,
                easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)"
            }
        ).onfinish = () => el.remove();
    }
}

/* =========================================================
   4. LIVE COUNTDOWN (EXACT ZERO UNLOCK, NO RESET)
   ========================================================= */
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const countdownSection = document.getElementById("countdownSection");
const countdownGrid = document.getElementById("countdownGrid");
const countdownHeading = document.getElementById("countdownHeading");
const celebrationBanner = document.getElementById("celebrationBanner");
const christmasCelebration = document.getElementById("christmasCelebration");
const giftSection = document.getElementById("giftSection");

const christmasTargetMs = new Date(new Date().getFullYear(), 11, 24,20,39, 0).getTime();
let countdownIntervalId = null;
let hasCelebratedCountdown = false;

function unlockSiteAtZero() {
    if (isCountdownUnlocked) return;
    isCountdownUnlocked = true;

    if (countdownIntervalId !== null) {
        clearInterval(countdownIntervalId);
        countdownIntervalId = null;
    }

    bodyEl.classList.remove("countdown-locked");
    setSlideControlsEnabled(true);

    countdownSection?.classList.add("hidden");
    countdownGrid?.classList.add("hidden");
    countdownHeading?.classList.add("hidden");
    celebrationBanner?.classList.remove("hidden");
    christmasCelebration?.classList.remove("hidden");
    giftSection?.classList.remove("hidden");

    resizeCanvas();
    buildLights();
    ensureSnowLoop();

    if (!hasCelebratedCountdown) {
        hasCelebratedCountdown = true;
        launchConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 70);
    }

    openMusicPopupAfterUnlock();
}

function updateCountdown() {
    const remaining = Math.max(0, christmasTargetMs - Date.now());

    const d = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const h = Math.floor((remaining / (1000 * 60 * 60)) % 24);
    const m = Math.floor((remaining / (1000 * 60)) % 60);
    const s = Math.floor((remaining / 1000) % 60);

    if (daysEl) daysEl.textContent = String(d).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(h).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(m).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(s).padStart(2, "0");

    if (remaining === 0) {
        unlockSiteAtZero();
        return;
    }

    bodyEl.classList.add("countdown-locked");
    bodyEl.classList.remove("popup-active");
    setSlideControlsEnabled(false);
    if (musicPopup) {
        musicPopup.hidden = true;
        musicPopup.style.display = "none";
    }
    countdownSection?.classList.remove("hidden");
    countdownGrid?.classList.remove("hidden");
    countdownHeading?.classList.remove("hidden");
    celebrationBanner?.classList.add("hidden");
    christmasCelebration?.classList.add("hidden");
    giftSection?.classList.add("hidden");
}

/* =========================================================
   5. INTERACTIVE GIFT BOX & GREETING CARD MODAL
   ========================================================= */
const giftBox = document.getElementById("giftBox");
const reopenGiftBtn = document.getElementById("reopenGiftBtn");
const greetingModal = document.getElementById("greetingModal");
const closeCardX = document.getElementById("closeCardX");
const closeAndResetBtn = document.getElementById("closeAndResetBtn");
const giftHint = document.getElementById("giftHint");

let isGiftOpen = false;
let cardTimer = null;

function showGreetingCard() {
    if (!greetingModal) return;
    if (greetingModal.parentElement !== bodyEl) {
        bodyEl.appendChild(greetingModal);
    }
    bodyEl.classList.add("modal-open");
    greetingModal.classList.remove("hidden");
    greetingModal.classList.add("flex");
    requestAnimationFrame(() => {
        greetingModal.classList.add("show");
    });
}

function openGift() {
    if (!giftBox || !isCountdownUnlocked) return;
    if (isGiftOpen) {
        showGreetingCard();
        return;
    }
    isGiftOpen = true;

    const rect = giftBox.getBoundingClientRect();
    giftBox.classList.add("gift-open");
    launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);
    if (giftHint) giftHint.textContent = "Surprise! Here is your Christmas card ✨";
    reopenGiftBtn?.classList.remove("hidden");

    clearTimeout(cardTimer);
    cardTimer = setTimeout(showGreetingCard, 380);
}

function closeAndResetGift() {
    clearTimeout(cardTimer);
    bodyEl.classList.remove("modal-open");
    greetingModal?.classList.remove("show");
    setTimeout(() => {
        greetingModal?.classList.add("hidden");
        greetingModal?.classList.remove("flex");
    }, 250);

    giftBox?.classList.remove("gift-open");
    isGiftOpen = false;
    if (giftHint) {
        giftHint.textContent = "Click the gift box to pop the lid and reveal your Christmas card!";
    }
    reopenGiftBtn?.classList.add("hidden");
}

giftBox?.addEventListener("click", openGift);
reopenGiftBtn?.addEventListener("click", closeAndResetGift);
closeCardX?.addEventListener("click", closeAndResetGift);
closeAndResetBtn?.addEventListener("click", closeAndResetGift);
greetingModal?.addEventListener("click", (e) => {
    if (e.target === greetingModal) closeAndResetGift();
});

/* =========================================================
   6. MUSIC PERMISSION POPUP & SLIDE AUDIO SWITCHER
   ========================================================= */
const musicPopup = document.getElementById("musicPopup");
const yesMusic = document.getElementById("yesMusic");
const noMusic = document.getElementById("noMusic");

const basicMusic = document.getElementById("bgMusic");
const vibeMusic = document.getElementById("bgMusic-vibe");

let musicEnabled = false;
let currentMode = "basic";
let fadeInterval = null;
let playToken = 0;

function getActiveMusic() {
    return currentMode === "vibe" ? vibeMusic : basicMusic;
}

function clearFade() {
    if (fadeInterval !== null) {
        clearInterval(fadeInterval);
        fadeInterval = null;
    }
}

function stopOtherTracks(activeAudio) {
    [basicMusic, vibeMusic].forEach((audio) => {
        if (!audio || audio === activeAudio) return;
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
    });
}

function stopAllMusic() {
    playToken++;
    clearFade();
    stopOtherTracks(null);
}

async function playActiveMusic(options = {}) {
    const { restart = false } = options;
    if (!musicEnabled || !isCountdownUnlocked) return;

    const music = getActiveMusic();
    if (!music) return;

    const token = ++playToken;
    clearFade();
    stopOtherTracks(music);

    if (restart) {
        music.currentTime = 0;
    }

    if (!music.paused && !restart) {
        music.volume = 1;
        return;
    }

    music.volume = 0;

    try {
        await music.play();
        if (token !== playToken) return;

        const fadeDuration = 3500;
        const steps = 70;
        const stepTime = fadeDuration / steps;
        let currentStep = 0;

        fadeInterval = setInterval(() => {
            if (token !== playToken) {
                clearFade();
                return;
            }
            currentStep++;
            music.volume = Math.min(currentStep / steps, 1);

            if (currentStep >= steps) {
                clearFade();
            }
        }, stepTime);
    } catch (error) {
        if (token !== playToken) return;
        console.log("Music playback failed:", error);
        showToast("Tap anywhere to enable audio ♫");
    }
}

// User clicks YES
yesMusic?.addEventListener("click", () => {
    if (!isCountdownUnlocked) return;

    musicEnabled = true;
    currentMode = isVibeActive ? "vibe" : "basic";
    closeMusicPopup();
    playActiveMusic({ restart: true });
});

// User clicks NO
noMusic?.addEventListener("click", () => {
    if (!isCountdownUnlocked) return;

    musicEnabled = false;
    stopAllMusic();
    closeMusicPopup();
});

// Switch between BASIC and MY VIBE on slide click
function changeMusicMode(mode) {
    const normalizedMode = mode === "vibe" ? "vibe" : "basic";
    if (currentMode === normalizedMode) {
        if (musicEnabled) {
            playActiveMusic({ restart: false });
        }
        return;
    }

    currentMode = normalizedMode;

    if (musicEnabled) {
        playActiveMusic({ restart: true });
    } else {
        stopAllMusic();
    }
}



/* =========================================================
   7. AUDIO CHIME ENGINE (WEB AUDIO API)
   ========================================================= */
let audiocrtx = null;

function ensureAudio() {
    if (!audiocrtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audiocrtx = new AudioCtx();
    }
    if (audiocrtx && audiocrtx.state === "suspended") {
        audiocrtx.resume();
    }
}

function playTone(freq, duration = 0.35, volume = 0.08, type = "sine") {
    try {
        ensureAudio();
        if (!audiocrtx) return;
        const now = audiocrtx.currentTime;
        const osc = audiocrtx.createOscillator();
        const gain = audiocrtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(audiocrtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
    } catch {
        // Blocked prior to gesture
    }
}

function playSparkleChime() {
    [1046.5, 1318.5, 1568.0].forEach((f, i) => {
        setTimeout(() => playTone(f, 0.25, 0.06, "sine"), i * 45);
    });
}

/* =========================================================
   8. TOAST HELPER
   ========================================================= */
const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* =========================================================
   9. 4-PALETTE THEME SWITCHER (MY VIBE)
   ========================================================= */
const themePalettes = {
    "midnight-aurora": ["#fbbf24", "#10b981", "#fb7185", "#38bdf8", "#f8fafc"],
    "cyber-berry":     ["#fb7185", "#c084fc", "#38bdf8", "#fbbf24", "#fdf2f8"],
    "frost-mint":      ["#2dd4bf", "#38bdf8", "#a7f3d0", "#fbbf24", "#f0fdfa"],
    "sunset-velvet":   ["#fb923c", "#fb7185", "#fbbf24", "#c084fc", "#fff7ed"]
};

let currentBulbColors = themePalettes["midnight-aurora"];
const themeButtons = document.querySelectorAll(".theme-btn");

function applyTheme(target) {
    const themeKey = themePalettes[target] ? target : "midnight-aurora";
    document.documentElement.setAttribute("data-theme", themeKey);
    vibePanel?.setAttribute("data-theme", themeKey);
    currentBulbColors = themePalettes[themeKey];

    themeButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.themeTarget === themeKey);
    });

    lastStarCount = 0;
    if (isCountdownUnlocked && isVibeActive) {
        buildStars();
    }
}

themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themeTarget);
        playTone(659.25, 0.28, 0.055, "sine");
    });
});

/* =========================================================
   10. CLICKABLE 5-POINTED SVG STAR STRING LIGHTS
   ========================================================= */
const starString = document.getElementById("starString");
let lastStarCount = 0;

function buildStars() {
    if (!starString) return;
    const count = Math.max(9, Math.floor(window.innerWidth / 76));
    if (count === lastStarCount && starString.children.length === count) return;
    lastStarCount = count;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const c = currentBulbColors[i % currentBulbColors.length];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-bulb";
        btn.setAttribute("aria-label", "Sparkle star bulb");
        btn.style.animationDelay = `${(i * 0.22) % 2}s`;
        btn.style.filter = `drop-shadow(0 0 8px ${c}) drop-shadow(0 0 16px ${c})`;
        btn.innerHTML = `
            <svg viewBox="0 0 64 64" style="animation-delay:${(i * 0.15) % 1.5}s">
                <polygon points="32,4 40,22 60,24 45,38 49,58 32,48 15,58 19,38 4,24 24,22"
                    fill="${c}" stroke="#f8fafc" stroke-width="1.8" stroke-linejoin="round"/>
                <circle cx="32" cy="30" r="4.5" fill="#ffffff" opacity="0.65"/>
            </svg>`;
        btn.addEventListener("click", () => {
            const rect = btn.getBoundingClientRect();
            spawnStarBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14, c);
            playSparkleChime();
        });
        frag.appendChild(btn);
    }
    starString.replaceChildren(frag);
}

/* =========================================================
   11. TWO "6-7" SEESAW CHRISTMAS TREES
   ========================================================= */
const treeLeft = document.getElementById("treeLeft");
const treeRight = document.getElementById("treeRight");
const badge6 = document.getElementById("badge6");
const badge7 = document.getElementById("badge7");
const do67Btn = document.getElementById("do67Btn");
const hypeCountEl = document.getElementById("hypeCount");

let hypeCount = 0;
let animating67 = false;

const audio67 = new Audio("assets/music/do67.mp3");
audio67.preload = "auto";
audio67.volume = 0.8; // adjust 0.0 to 1.0 as needed

function trigger67(playSound = true) {
    if (!isCountdownUnlocked || animating67 || !treeLeft || !treeRight) return;
    animating67 = true;

    hypeCount++;
    if (hypeCountEl) hypeCountEl.textContent = String(hypeCount);

    treeLeft.classList.remove("do-67-left");
    treeRight.classList.remove("do-67-right");
    badge6?.classList.remove("pop-badge-6");
    badge7?.classList.remove("pop-badge-7");
    void treeLeft.offsetWidth;

    treeLeft.classList.add("do-67-left");
    treeRight.classList.add("do-67-right");
    badge6?.classList.add("pop-badge-6");
    badge7?.classList.add("pop-badge-7");

    const lRect = treeLeft.getBoundingClientRect();
    const rRect = treeRight.getBoundingClientRect();
    spawnStarBurst(lRect.left + lRect.width / 2, lRect.top + 35, 14, "#fbbf24");
    spawnStarBurst(rRect.left + rRect.width / 2, rRect.top + 35, 14, "#38bdf8");

    if (playSound) {
        audio67.currentTime = 0;
        audio67.play().catch((err) => {
            // Browser autoplay policy blocks audio until a user gesture occurs,
            // or the path may be wrong if served from a subpath.
            console.warn("Could not play assets/music/do67.mp3:", err);
        });
    }

    setTimeout(() => { animating67 = false; }, 1680);
}


do67Btn?.addEventListener("click", () => trigger67(true));

/* =========================================================
   12. POV CHRISTMAS RECEIPT GENERATOR
   ========================================================= */
const vibeData = {
    "Cozy Chaos": {
        items: [
            ["1x Peace of Mind", "OUT OF STOCK", true],
            ["Infinite Warmth", "INCLUDED", false],
            ["Zero Drama Pass", "$0.00", false],
            ["Unmatched 6-7 Aura", "PRICELESS", true],
            ["Main Character Energy", "$0.00", false],
            ["Extra Cozy Socks", "100%", false]
        ],
        wish: "Merry Christmas! May your December be loud with laughter, soft with blankets, and chaotic only in the fun ways."
    },
    "Main Character": {
        items: [
            ["1x Iconic Plot Twist", "INCLUDED", false],
            ["Zero Drama Pass", "$0.00", false],
            ["Unmatched 6-7 Aura", "PRICELESS", true],
            ["Main Character Energy", "$0.00", false],
            ["Full Camera Roll Energy", "100%", false],
            ["Hater Energy", "OUT OF STOCK", true]
        ],
        wish: "Merry Christmas! Walking into 2027 with the lighting right, the vibe locked in, and zero skips on the playlist."
    },
    "Soft Launch": {
        items: [
            ["1x Mystery Cocoa Photo", "INCLUDED", false],
            ["Infinite Warmth", "INCLUDED", false],
            ["Unmatched 6-7 Aura", "PRICELESS", true],
            ["1x Peace of Mind", "OUT OF STOCK", true],
            ["Zero Drama Pass", "$0.00", false],
            ["Lowkey Good Vibes", "100%", false]
        ],
        wish: "Merry Christmas! Keeping the circle small, the lights dim, and the holiday memories undefeated."
    },
    "Unbothered": {
        items: [
            ["Do Not Disturb Mode", "ON", true],
            ["Zero Drama Pass", "$0.00", false],
            ["1x Peace of Mind", "RESTOCKED", true],
            ["Infinite Warmth", "INCLUDED", false],
            ["Unmatched 6-7 Aura", "PRICELESS", true],
            ["Extra Cozy Socks", "100%", false]
        ],
        wish: "Merry Christmas! May your sleep be deep, your group chat stay peaceful, and your 2026 finale feel effortless."
    }
};

const recipientInput = document.getElementById("recipientInput");
const printReceiptBtn = document.getElementById("printReceiptBtn");
const vibeChips = document.querySelectorAll(".vibe-chip");
const thermalReceipt = document.getElementById("thermalReceipt");
const rOrderMeta = document.getElementById("rOrderMeta");
const rRecipient = document.getElementById("rRecipient");
const rVibe = document.getElementById("rVibe");
const rItems = document.getElementById("rItems");
const rWish = document.getElementById("rWish");
const rBarcodeSvg = document.getElementById("rBarcodeSvg");
const rBarcodeNum = document.getElementById("rBarcodeNum");
const copyReceiptBtn = document.getElementById("copyReceiptBtn");
const savePrintBtn = document.getElementById("savePrintBtn");

let selectedVibe = "Cozy Chaos";
let lastOrderNum = "2026-067";

function drawBarcode(seed) {
    if (!rBarcodeSvg) return;
    rBarcodeSvg.innerHTML = "";
    let x = 2;
    const totalW = 216;
    let s = seed;
    const rand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
    };
    while (x < totalW) {
        const barW = rand() > 0.65 ? 4 : rand() > 0.35 ? 2 : 1;
        const gap = rand() > 0.7 ? 4 : 2;
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(x));
        rect.setAttribute("y", "0");
        rect.setAttribute("width", String(barW));
        rect.setAttribute("height", "44");
        rect.setAttribute("fill", "#0f172a");
        rBarcodeSvg.appendChild(rect);
        x += barW + gap;
    }
}

function generateReceipt(animate = true, withSound = true) {
    const name = (recipientInput?.value.trim() || "FAAH").toUpperCase();
    const now = new Date();
    const randNum = String(Math.floor(Math.random() * 899 + 100));
    lastOrderNum = `2026-${randNum}`;

    const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }).toUpperCase();
    const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

    if (rOrderMeta) rOrderMeta.textContent = `ORDER #${lastOrderNum} • ${dateStr} ${timeStr}`;
    if (rRecipient) rRecipient.textContent = name;
    if (rVibe) rVibe.textContent = selectedVibe.toUpperCase();

    const data = vibeData[selectedVibe] || vibeData["Cozy Chaos"];
    if (rItems) {
        rItems.innerHTML = data.items
            .map(
                ([label, price, isBadge]) => `
                <div class="r-item">
                    <span class="r-item-name">${label}</span>
                    <span class="r-item-price ${isBadge ? "badge" : ""}">${price}</span>
                </div>`
            )
            .join("");
    }

    if (rWish) rWish.textContent = data.wish;
    drawBarcode(parseInt(randNum, 10) * 67 + name.length);
    if (rBarcodeNum) rBarcodeNum.textContent = `2026 0${randNum} 1225 6767`;

    if (animate && thermalReceipt) {
        thermalReceipt.classList.remove("receipt-print-anim");
        void thermalReceipt.offsetWidth;
        thermalReceipt.classList.add("receipt-print-anim");
    }
    if (withSound) {
        playTone(880, 0.08, 0.05, "triangle");
        setTimeout(() => playTone(1174.66, 0.14, 0.05, "triangle"), 90);
    }
}

function getPlainTextReceipt() {
    const name = (recipientInput?.value.trim() || "BESTIE").toUpperCase();
    const data = vibeData[selectedVibe] || vibeData["Cozy Chaos"];
    return [
        "NORTH POLE CO. • DEC 2026",
        "REGISTER #67 • CASHIER: SANTA.EXE",
        rOrderMeta?.textContent || "",
        "--------------------------------",
        `TO:   ${name}`,
        `VIBE: ${selectedVibe.toUpperCase()}`,
        "--------------------------------",
        ...data.items.map(([label, price]) => `${label.padEnd(22, " ")} ${price}`),
        "--------------------------------",
        "TOTAL: $0.00 • ALREADY PAID",
        "--------------------------------",
        data.wish,
        "",
        rBarcodeNum?.textContent || ""
    ].join("\n");
}

vibeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        vibeChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        selectedVibe = chip.dataset.vibe || "Cozy Chaos";
        generateReceipt(true, true);
    });
});

printReceiptBtn?.addEventListener("click", () => {
    generateReceipt(true, true);
    showToast("Receipt printed ✨");
});

copyReceiptBtn?.addEventListener("click", async () => {
    const text = getPlainTextReceipt();
    try {
        await navigator.clipboard.writeText(text);
        showToast("Receipt text copied! 📋");
    } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        bodyEl.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("Receipt text copied! 📋");
    }
});

savePrintBtn?.addEventListener("click", () => window.print());

/* =========================================================
   13. STAR-DUST CURSOR TRAIL & GENTLE SNOW CANVAS (MY VIBE)
   ========================================================= */
const skyCanvas = document.getElementById("skyCanvas");
const crtx = skyCanvas ? skyCanvas.getContext("2d") : null;
let w = 0;
let h = 0;
let flakes = [];
let dust = [];
let skyRafId = null;

function resizeSky() {
    if (!skyCanvas) return;
    w = skyCanvas.width = window.innerWidth;
    h = skyCanvas.height = window.innerHeight;
    flakes = Array.from({ length: Math.min(80, Math.floor(w / 15)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 0.7,
        vy: Math.random() * 0.9 + 0.25,
        vx: Math.random() * 0.4 - 0.2,
        a: Math.random() * 0.55 + 0.2
    }));
}

function drawFourPointStar(x, y, size, color, alpha) {
    if (!crtx) return;
    crtx.save();
    crtx.translate(x, y);
    crtx.globalAlpha = alpha;
    crtx.fillStyle = color;
    crtx.beginPath();
    crtx.moveTo(0, -size);
    crtx.quadraticCurveTo(0, 0, size, 0);
    crtx.quadraticCurveTo(0, 0, 0, size);
    crtx.quadraticCurveTo(0, 0, -size, 0);
    crtx.quadraticCurveTo(0, 0, 0, -size);
    crtx.fill();
    crtx.restore();
}

function spawnStarBurst(x, y, count = 12, color = "#fbbf24") {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.8 + 1.2;
        dust.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 6 + 4,
            color,
            alpha: 1,
            decay: Math.random() * 0.025 + 0.018
        });
    }
    ensureSkyLoop();
}

window.addEventListener(
    "pointermove",
    (e) => {
        if (!isCountdownUnlocked || !isVibeActive || bodyEl.classList.contains("popup-active")) return;
        if (Math.random() > 0.65) {
            dust.push({
                x: e.clientX,
                y: e.clientY,
                vx: (Math.random() - 0.5) * 0.9,
                vy: (Math.random() - 0.5) * 0.9 - 0.4,
                size: Math.random() * 5 + 3,
                color: currentBulbColors[Math.floor(Math.random() * currentBulbColors.length)],
                alpha: 0.9,
                decay: 0.03
            });
            ensureSkyLoop();
        }
    },
    { passive: true }
);

function renderSky() {
    if (!crtx || !isCountdownUnlocked || !isVibeActive || bodyEl.classList.contains("popup-active")) {
        skyRafId = null;
        return;
    }

    crtx.clearRect(0, 0, w, h);

    for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.01) * 0.2;
        if (f.y > h) {
            f.y = -4;
            f.x = Math.random() * w;
        }
        if (f.x > w) f.x = 0;
        if (f.x < 0) f.x = w;
        crtx.beginPath();
        crtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        crtx.fillStyle = `rgba(248, 250, 252, ${f.a})`;
        crtx.fill();
    }

    for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        d.alpha -= d.decay;
        if (d.alpha <= 0) {
            dust.splice(i, 1);
            continue;
        }
        drawFourPointStar(d.x, d.y, d.size, d.color, d.alpha);
    }

    skyRafId = requestAnimationFrame(renderSky);
}

function ensureSkyLoop() {
    if (!skyRafId && isCountdownUnlocked && isVibeActive && !bodyEl.classList.contains("popup-active")) {
        skyRafId = requestAnimationFrame(renderSky);
    }
}

/* =========================================================
   14. INTERACTIVE MYSTERY GIFT BOX & TYPEWRITER CARD
   ========================================================= */
const mysteryGiftBtn = document.getElementById("mysteryGiftBtn");
const giftCardReveal = document.getElementById("giftCardReveal");
const typewriterTarget = document.getElementById("typewriterTarget");
const typeCursor = document.getElementById("typeCursor");
const resetGiftBtn = document.getElementById("resetGiftBtn");
const giftSubtext = document.getElementById("giftSubtext");
const giftSfx = document.getElementById("giftSfx");

const giftMessage = `Chill bro, just drop into Battle Royale or gear up for some DMZ action. Loot hard, fight smart, secure those wins, and keep that zero-lag energy alive! 🔥

But remember, life is just like a game — sometimes you win, sometimes you lose, sometimes you get knocked down, but what matters is getting back up and fighting again. Never give up, keep grinding, and make every match count! 😎

Stay tuned, stay blessed, and stay cooked! 💀😂

Merry Christmas, bro! 🎄🎅❤️`;

let is_gift_open = false;
let typeInterval = null;
let cardDelayTimer = null;

function startTypewriter(text, speed = 34) {
    clearInterval(typeInterval);
    if (typewriterTarget) typewriterTarget.textContent = "";
    if (typeCursor) typeCursor.style.display = "inline-block";
    let idx = 0;

    typeInterval = setInterval(() => {
        if (idx < text.length) {
            if (typewriterTarget) typewriterTarget.textContent += text.charAt(idx);
            idx++;
        } else {
            clearInterval(typeInterval);
        }
    }, speed);
}

function openMysteryGift() {
    if (!isCountdownUnlocked || is_gift_open || !mysteryGiftBtn) return;
    is_gift_open = true;

    if (giftSfx) {
        giftSfx.currentTime = 0;
        giftSfx.play()?.catch(() => {});
    }

    const rect = mysteryGiftBtn.getBoundingClientRect();
    spawnStarBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24, "#fbbf24");
    spawnStarBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16, "#38bdf8");

    mysteryGiftBtn.classList.add("is-open");
    if (giftSubtext) giftSubtext.textContent = "Incoming transmission decoded...";

    clearTimeout(cardDelayTimer);
    cardDelayTimer = setTimeout(() => {
        giftCardReveal?.classList.add("show");
        if (resetGiftBtn) resetGiftBtn.style.display = "inline-flex";
        startTypewriter(giftMessage, 34);
    }, 420);
}

function resetMysteryGift() {
    clearTimeout(cardDelayTimer);
    clearInterval(typeInterval);
    is_gift_open = false;
    mysteryGiftBtn?.classList.remove("is-open");
    giftCardReveal?.classList.remove("show");
    if (typewriterTarget) typewriterTarget.textContent = "";
    if (resetGiftBtn) resetGiftBtn.style.display = "none";
    if (giftSubtext) {
        giftSubtext.textContent = "Click the glowing box to pop the lid, trigger your sound effect, and decode the message.";
    }
}

mysteryGiftBtn?.addEventListener("click", openMysteryGift);
resetGiftBtn?.addEventListener("click", resetMysteryGift);

/* =========================================================
   15. INITIALIZATION & RESIZE
   ========================================================= */
let resizeTimer = null;
window.addEventListener(
    "resize",
    () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            lastLightCount = 0;
            lastStarCount = 0;
            if (!isCountdownUnlocked) return;
            resizeCanvas();
            resizeSky();
            buildLights();
            buildStars();
        }, 120);
    },
    { passive: true }
);

window.addEventListener("load", () => {
    applyTheme("midnight-aurora");
    generateReceipt(false, false);
    updateCountdown();

    if (!isCountdownUnlocked) {
        countdownIntervalId = setInterval(updateCountdown, 1000);
    }
});
