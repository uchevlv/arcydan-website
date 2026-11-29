const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("show-menu");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll("#nav-menu a").forEach((link) => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("show-menu");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const sections = Array.from(document.querySelectorAll(".section"));
const navLinks = document.querySelectorAll(".navbar a");
let sectionOffsets = [];
let activeSection = "";
let scrollPending = false;

function updateSectionOffsets() {
    sectionOffsets = sections.map((section) => ({
        id: section.id,
        top: section.offsetTop - 120
    }));
}

function updateActiveSection() {
    scrollPending = false;
    let current = "";

    for (const section of sectionOffsets) {
        if (window.scrollY >= section.top) current = section.id;
    }

    if (current === activeSection) return;
    activeSection = current;

    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
}

function scheduleActiveSectionUpdate() {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(updateActiveSection);
}

updateSectionOffsets();
updateActiveSection();
window.addEventListener("resize", updateSectionOffsets, { passive: true });
window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });

function initializeGallery() {
    const video = document.querySelector(".gallery video");
    const button = document.querySelector(".video-play");
    const status = document.querySelector(".video-status");
    if (!video || !button) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.controls = false;
    video.parentElement.classList.add("awaiting-playback");
    loadRemainingImages().then(() => { video.preload = "auto"; });
    let visible = false;
    let attempt = 0;
    let sourceFailed = false;

    async function playPreview() {
        const current = ++attempt;
        status.textContent = "";
        try {
            if (sourceFailed || video.error) {
                sourceFailed = false;
                video.load();
            }
            await video.play();
        } catch (error) {
            if (current !== attempt) return;
            button.hidden = false;
            if (error.name !== "NotAllowedError") {
                status.textContent = "Preview unavailable. Tap to retry.";
                console.warn("Gallery preview playback failed", error);
            }
        }
    }

    button.addEventListener("click", playPreview);
    video.addEventListener("playing", () => {
        video.parentElement.classList.remove("awaiting-playback");
        button.hidden = true;
        status.textContent = "";
    });
    video.querySelector("source").addEventListener("error", () => {
        status.textContent = "Preview unavailable. Tap to retry.";
        button.hidden = false;
        console.warn("Gallery preview source failed to load");
        sourceFailed = true;
    });

    function updateVisibility(inView) {
        if (visible === inView) return;
        visible = inView;
        if (visible) {
            playPreview();
        } else {
            ++attempt;
            video.pause();
        }
    }

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting)).observe(video);
    } else {
        const check = () => {
            const bounds = video.getBoundingClientRect();
            updateVisibility(bounds.bottom > 0 && bounds.top < window.innerHeight);
        };
        window.addEventListener("scroll", check, { passive: true });
        window.addEventListener("resize", check);
        check();
    }
}

async function loadRemainingImages() {
    const hero = document.querySelector(".hero-photo img");
    const images = [...document.querySelectorAll('img[loading="lazy"]')];

    const observer = "IntersectionObserver" in window
        ? new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const image = entry.target;
                image.fetchPriority = "high";
                image.loading = "eager";
                observer.unobserve(image);
            }
        })
        : null;

    const pending = images.map(image => {
        observer?.observe(image);
        return waitForImage(image).then(() => observer?.unobserve(image));
    });

    await waitForImage(hero);
    images.forEach(image => {
        if (image.loading === "lazy") {
            image.fetchPriority = "low";
            image.loading = "eager";
        }
    });
    await Promise.all(pending);
    observer?.disconnect();
}

function waitForImage(image) {
    if (image.complete) return Promise.resolve();
    return new Promise(resolve => {
        function finish() {
            image.removeEventListener("load", finish);
            image.removeEventListener("error", finish);
            resolve();
        }

        image.addEventListener("load", finish);
        image.addEventListener("error", finish);
    });
}

function initializeEntrances() {
    if (!("IntersectionObserver" in window) ||
        !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("entering");
            observer.unobserve(entry.target);
        }
    });
    sections.forEach(section => observer.observe(section));
}

initializeGallery();
initializeEntrances();
