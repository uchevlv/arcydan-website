// =====================================
// ARCYDAN OFFICIAL WEBSITE
// Version 2.0
// =====================================


// ----------------------------
// Fade in sections on scroll
// ----------------------------

const sections = Array.from(document.querySelectorAll(".section"));

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

sections.forEach((section) => {
    observer.observe(section);
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            target.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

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


// ----------------------------
// Pause video when not visible
// ----------------------------

const galleryVideo = document.querySelector(".gallery video");

if (galleryVideo) {
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                galleryVideo.play().catch(() => {});
            } else {
                galleryVideo.pause();
            }
        });
    }, {
        threshold: 0.4,
        rootMargin: "200px 0px"
    });

    videoObserver.observe(galleryVideo);
}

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
