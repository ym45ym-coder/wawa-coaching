const academyVideo = document.querySelector("#about .academy-video");

if (academyVideo && !document.querySelector(".academy-cardtoon")) {
    const count = 9;
    const imageBase = new URL("assets/cardtoon/", document.currentScript.src);
    const carousel = document.createElement("div");
    carousel.className = "academy-cardtoon";
    carousel.setAttribute("aria-label", "와와학습코칭학원 카드툰");
    carousel.innerHTML = `
        <div class="academy-cardtoon-caption">
            <h3>만화로 만나보는 와와학습코칭학원</h3>
            <p>옆으로 한 장씩 넘겨 보세요 👉🏻</p>
        </div>
        <div class="academy-cardtoon-stage">
            <div class="academy-cardtoon-viewport" tabindex="0" aria-label="카드툰 장면, 좌우로 넘기기"></div>
            <button class="academy-cardtoon-arrow academy-cardtoon-prev" type="button" aria-label="이전 장면"></button>
            <button class="academy-cardtoon-arrow academy-cardtoon-next" type="button" aria-label="다음 장면"></button>
        </div>
        <div class="academy-cardtoon-progress" role="progressbar" aria-label="카드툰 진행" aria-valuemin="1" aria-valuemax="9" aria-valuenow="1">
            <span class="academy-cardtoon-progress-thumb"></span>
        </div>`;
    academyVideo.insertAdjacentElement("afterend", carousel);

    const viewport = carousel.querySelector(".academy-cardtoon-viewport");
    const prev = carousel.querySelector(".academy-cardtoon-prev");
    const next = carousel.querySelector(".academy-cardtoon-next");
    const progress = carousel.querySelector(".academy-cardtoon-progress");
    const thumb = carousel.querySelector(".academy-cardtoon-progress-thumb");

    for (let index = 0; index < count; index += 1) {
        const slide = document.createElement("div");
        slide.className = "academy-cardtoon-slide";
        const img = document.createElement("img");
        img.src = new URL(`${String(index + 1).padStart(2, "0")}.jpg`, imageBase).href;
        img.alt = `학습 카드툰 ${index + 1}번째 장면`;
        img.loading = index === 0 ? "eager" : "lazy";
        img.width = 1080;
        img.height = 1080;
        slide.append(img);
        viewport.append(slide);
    }

    const slides = [...viewport.children];
    let activeIndex = 0;
    let scrollFrame = 0;
    let touchStart = null;

    function updateState(index) {
        activeIndex = Math.max(0, Math.min(count - 1, index));
        prev.disabled = activeIndex === 0;
        next.disabled = activeIndex === count - 1;
        thumb.style.transform = `translateX(${activeIndex * 100}%)`;
        progress.setAttribute("aria-valuenow", String(activeIndex + 1));
        progress.setAttribute("aria-valuetext", `${activeIndex + 1} / ${count}`);
    }

    function goTo(index) {
        const destination = Math.max(0, Math.min(count - 1, index));
        updateState(destination);
        viewport.scrollTo({
            left: slides[destination].offsetLeft - slides[0].offsetLeft,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
        });
    }

    prev.addEventListener("click", () => goTo(activeIndex - 1));
    next.addEventListener("click", () => goTo(activeIndex + 1));
    viewport.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        goTo(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
    });
    viewport.addEventListener("touchstart", (event) => {
        const touch = event.touches[0];
        touchStart = { x: touch.clientX, y: touch.clientY, index: activeIndex };
    }, { passive: true });
    viewport.addEventListener("touchend", (event) => {
        if (!touchStart) return;
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStart.x;
        const deltaY = touch.clientY - touchStart.y;
        if (Math.abs(deltaX) > 35 && Math.abs(deltaX) > Math.abs(deltaY)) {
            goTo(touchStart.index + (deltaX < 0 ? 1 : -1));
        }
        touchStart = null;
    }, { passive: true });
    viewport.addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });
    viewport.addEventListener("scroll", () => {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(() => {
            const step = slides[1].offsetLeft - slides[0].offsetLeft;
            if (step) updateState(Math.round(viewport.scrollLeft / step));
        });
    }, { passive: true });
    progress.addEventListener("click", (event) => {
        const fraction = (event.clientX - progress.getBoundingClientRect().left) / progress.clientWidth;
        goTo(Math.floor(fraction * count));
    });
    updateState(0);
}
