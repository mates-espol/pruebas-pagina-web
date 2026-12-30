// Shared progressive enhancements following modern-web-guidance (navbar)
// 1. Conditionally load @oddbird/popover-polyfill only when native Popover API is missing.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

// 2. Responsive site navigation without hard-coded breakpoints:
//    Measures the inline header row and toggles `is-wide` + `popover` attribute.
document.querySelectorAll(".site-header").forEach((header) => {
  const inner = header.querySelector(".header-inner");
  const menu = header.querySelector(".site-menu");
  if (!inner || !menu) return;

  let lastWidth = 0;

  const updateLayout = () => {
    const currentWidth = header.getBoundingClientRect().width;
    const wasWide = header.classList.contains("is-wide");

    // While collapsed, only remeasure when header width has grown to avoid layout thrashing.
    if (!wasWide && currentWidth <= lastWidth && lastWidth > 0) return;
    lastWidth = currentWidth;

    const wasOpen = !wasWide && menu.matches(":popover-open");
    header.classList.add("is-measuring", "is-wide");
    menu.removeAttribute("popover");

    const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

    if (!fitsInline) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (wasOpen && typeof menu.showPopover === "function") {
        try { menu.showPopover(); } catch (_) {}
      }
    }

    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  };

  const ro = new ResizeObserver(updateLayout);
  ro.observe(header);
  ro.observe(menu);
  updateLayout();

  // Close mobile popover when clicking an in-page anchor link.
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (link && !header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
      try { menu.hidePopover(); } catch (_) {}
    }
  });
});
