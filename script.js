const slides = Array.from(document.querySelectorAll(".special-slide"));
const prevButton = document.querySelector(".slider-arrow.prev");
const nextButton = document.querySelector(".slider-arrow.next");
const sliderCard = document.querySelector(".special-card");
const dots = Array.from(document.querySelectorAll(".slider-dot"));

let currentSlide = 0;
let swipeStartX = 0;
let swipeStartY = 0;

function showSlide(index) {
    if (!slides.length) return;

    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("active", slideIndex === currentSlide);
    });
    dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === currentSlide);
    });
}

prevButton?.addEventListener("click", () => {
    showSlide(currentSlide - 1);
});

nextButton?.addEventListener("click", () => {
    showSlide(currentSlide + 1);
});

dots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => {
        showSlide(dotIndex);
    });
});

sliderCard?.addEventListener("pointerdown", (event) => {
    swipeStartX = event.clientX;
    swipeStartY = event.clientY;
});

sliderCard?.addEventListener("pointerup", (event) => {
    const diffX = event.clientX - swipeStartX;
    const diffY = event.clientY - swipeStartY;

    if (Math.abs(diffX) < 45 || Math.abs(diffX) < Math.abs(diffY)) return;

    if (diffX < 0) {
        showSlide(currentSlide + 1);
    } else {
        showSlide(currentSlide - 1);
    }
});

const siteHeader = document.querySelector(".site-header");
let lastScrollY = window.scrollY;
let ticking = false;

function updateMobileHeader() {
    if (!siteHeader) return;

    const currentScrollY = window.scrollY;
    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    const delta = currentScrollY - lastScrollY;

    if (!isMobile || currentScrollY < 40) {
        siteHeader.classList.remove("header-hidden");
        lastScrollY = currentScrollY;
        ticking = false;
        return;
    }

    if (delta > 8) {
        siteHeader.classList.add("header-hidden");
    } else if (delta < -8) {
        siteHeader.classList.remove("header-hidden");
    }

    lastScrollY = currentScrollY;
    ticking = false;
}

window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateMobileHeader);
}, { passive: true });

window.addEventListener("resize", () => {
    if (!window.matchMedia("(max-width: 900px)").matches) {
        siteHeader?.classList.remove("header-hidden");
    }
    lastScrollY = window.scrollY;
});

const trialForm = document.querySelector(".trial-form");
const trialToast = document.querySelector(".trial-toast");
let trialToastTimer;

trialForm?.addEventListener("submit", () => {
    if (!trialToast) return;

    window.clearTimeout(trialToastTimer);
    trialToast.classList.add("is-visible");

    trialToastTimer = window.setTimeout(() => {
        trialToast.classList.remove("is-visible");
    }, 2200);
});

(() => {
    if (!document.querySelector("#about .academy-video")) return;
    const base = new URL(".", document.currentScript.src);
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = new URL("cardtoon.css", base).href;
    document.head.append(stylesheet);
    const script = document.createElement("script");
    script.src = new URL("cardtoon.js", base).href;
    document.body.append(script);
})();

// Both Naver Ads accounts use one site ID. The existing Analytics tag runs first.
(() => {
    const domain = "wawacoaching.kr";
    if (location.hostname !== domain && location.hostname !== "www." + domain) return;
    const siteId = "s_3fd4010b425d";
    const lastSent = new Map();

    function start() {
        const { wcs, wcs_add: analytics } = window;
        if (typeof wcs?.inflow !== "function" || typeof wcs?.trans !== "function" ||
            typeof window.wcs_do !== "function" || analytics?.wa === siteId) return;

        try {
            window.wcs_add = { wa: siteId };
            wcs.inflow(domain);
            window.wcs_do();
        } catch {
            window.wcs_add = analytics;
            return;
        }

        function send(type) {
            if (window.wcs_add?.wa !== siteId) return;
            const now = Date.now();
            if (lastSent.has(type) && now - lastSent.get(type) < 2000) return;
            try {
                // Send only an action type, never a destination, number or form value.
                wcs.trans({ type });
                lastSent.set(type, now);
            } catch { /* The contact action must still work without tracking. */ }
        }

        document.addEventListener("click", event => {
            if (!event.isTrusted || event.defaultPrevented) return;
            const link = event.target.closest?.("a[href]");
            if (link?.protocol === "tel:") send("custom001");
            else if (link?.protocol === "sms:") send("custom002");
            else if (link?.matches(".level-test-btn")) send("custom003");
            else if (link?.matches(".floating-item.consult")) send("custom005");
        });

        trialForm?.addEventListener("submit", event => {
            if (!event.isTrusted || event.defaultPrevented) return;
            // Only a POST attempts delivery. Older forms just open the Google form.
            const attempt = trialForm.method === "post";
            queueMicrotask(() => {
                if (!event.defaultPrevented) send(attempt ? "custom004" : "custom005");
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else start();
})();
