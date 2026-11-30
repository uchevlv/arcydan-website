const menu = document.querySelector("#menu-toggle");
const links = document.querySelector("#nav-menu");

function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
}

menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
});

links.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
});

menu.closest("nav").addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menu.focus();
    }
});

const video = document.querySelector(".gallery video");
video.addEventListener("focus", () => { video.controls = true; });
video.addEventListener("blur", () => { video.controls = false; });
