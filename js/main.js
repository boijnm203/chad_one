/**
 * Chad Talent Cloud — Phase 1–10
 */
document.documentElement.classList.add("js-ready");

(function initMobileNav() {
  const toggle = document.querySelector("#nav-toggle");
  const nav = document.querySelector("#primary-nav");
  const backdrop = document.querySelector("#nav-backdrop");
  if (!toggle || !nav) return;

  function isMobileNav() {
    return window.matchMedia("(max-width: 768px)").matches;
  }

  function menuToggleLabel(open) {
    const fr = document.documentElement.getAttribute("lang") === "fr";
    if (fr) return open ? "Fermer le menu" : "Ouvrir le menu";
    return open ? "إغلاق القائمة" : "فتح القائمة";
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", menuToggleLabel(open));
    nav.classList.toggle("is-open", open);
    toggle.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (backdrop) {
      backdrop.classList.toggle("is-visible", open);
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    }
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    if (isMobileNav()) {
      nav.setAttribute("aria-hidden", open ? "false" : "true");
    } else {
      nav.removeAttribute("aria-hidden");
    }
  }

  function close() {
    setOpen(false);
  }

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", close);
  });

  if (backdrop) {
    backdrop.addEventListener("click", close);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 769px)").matches) {
      close();
      nav.removeAttribute("aria-hidden");
    } else if (!nav.classList.contains("is-open")) {
      nav.setAttribute("aria-hidden", "true");
    }
  });

  if (isMobileNav()) {
    nav.setAttribute("aria-hidden", "true");
  }
})();

(function initRankingTabs() {
  const root = document.querySelector("[data-ranking-tabs]");
  if (!root) return;

  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
  if (!tabs.length || tabs.length !== panels.length) return;

  function select(index) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((panel, i) => {
      if (i === index) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      select(index);
      tab.focus();
    });

    tab.addEventListener("keydown", (e) => {
      const rtl = document.documentElement.getAttribute("dir") === "rtl";
      let next = index;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        let step = e.key === "ArrowRight" ? 1 : -1;
        if (rtl) step *= -1;
        next = ((index + step) % tabs.length + tabs.length) % tabs.length;
        select(next);
        tabs[next].focus();
      }
      if (e.key === "Home") {
        e.preventDefault();
        select(0);
        tabs[0].focus();
      }
      if (e.key === "End") {
        e.preventDefault();
        select(tabs.length - 1);
        tabs[tabs.length - 1].focus();
      }
    });
  });
})();

(function initMobileTabbar() {
  const tabbar = document.querySelector("#mobile-tabbar");
  if (!tabbar) return;

  const links = Array.from(tabbar.querySelectorAll(".mobile-tabbar__link[data-section]"));
  if (!links.length) return;

  /** ترتيب الأقسام في الصفحة (من الأعلى للأسفل) لتمييز التبويب النشط */
  const SECTION_SCROLL_ORDER = ["hero", "arcep-authority", "modules", "talent-preview", "faq"];

  function setActive(sectionId) {
    links.forEach((link) => {
      const match = link.getAttribute("data-section") === sectionId;
      link.classList.toggle("is-active", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveFromScroll() {
    const triggerY = window.scrollY + window.innerHeight * 0.28;
    let activeId = SECTION_SCROLL_ORDER[0];

    for (const id of SECTION_SCROLL_ORDER) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= triggerY) {
        activeId = id;
      }
    }

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (nearBottom) {
      activeId = "faq";
    }

    setActive(activeId);
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveFromScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateActiveFromScroll, { passive: true });
  updateActiveFromScroll();

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const toggle = document.querySelector("#nav-toggle");
      const nav = document.querySelector("#primary-nav");
      if (nav && nav.classList.contains("is-open") && toggle) {
        toggle.click();
      }
      window.requestAnimationFrame(() => updateActiveFromScroll());
    });
  });
})();
