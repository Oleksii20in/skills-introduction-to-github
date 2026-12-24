let views = [];
let buttons = [];
let current = null;
let menu;

function resolveView(target) {
  if (target === "top" || target === "home-view") return views.find((view) => view.dataset.view === "top");
  return document.getElementById(target)?.closest("[data-view]") || null;
}

export function openView(target, { updateHistory = true, focus = false } = {}) {
  const view = resolveView(target);
  if (!view) return false;
  const changed = current !== view;
  const focusWasInOldView = current?.contains(document.activeElement);
  if (changed) {
    document.dispatchEvent(new CustomEvent("app:view-changing", { detail: { from: current?.dataset.view, to: view.dataset.view } }));
    for (const item of views) item.hidden = item !== view;
    current = view;
  }
  for (const button of buttons) {
    const active = button.dataset.target === view.dataset.view;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  menu.classList.toggle("has-active", Boolean(menu.querySelector(".nav-btn.active")));
  menu.open = false;
  if (updateHistory && location.hash !== `#${target}`) history.pushState(null, "", `#${target}`);
  const anchor = document.getElementById(target);
  if (anchor && anchor !== view && target !== "top") anchor.scrollIntoView({ block: "start" });
  else if (changed) window.scrollTo({ top: 0, behavior: "instant" });
  if (changed && (focus || focusWasInOldView)) {
    const heading = view.querySelector("h1, h2") || view;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  return true;
}

export function initNavigation() {
  views = [...document.querySelectorAll("[data-view]")];
  buttons = [...document.querySelectorAll(".nav-btn[data-target]")];
  menu = document.querySelector("#nav-more");
  for (const button of buttons) {
    const view = resolveView(button.dataset.target);
    if (view) button.setAttribute("aria-controls", view.id);
    button.addEventListener("click", () => openView(button.dataset.target, { focus: true }));
  }
  document.addEventListener("click", (event) => {
    if (menu?.open && !menu.contains(event.target)) menu.open = false;
    const anchor = event.target.closest("a[href^='#']");
    if (!anchor || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target || anchor.hasAttribute("download")) return;
    const target = anchor.getAttribute("href").slice(1);
    if (resolveView(target)) {
      event.preventDefault();
      openView(target, { focus: true });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu?.open) {
      const inside = menu.contains(document.activeElement);
      menu.open = false;
      if (inside) menu.querySelector("summary")?.focus();
    }
  });
  window.addEventListener("hashchange", () => openView(location.hash.slice(1) || "top", { updateHistory: false, focus: true }));
  if (!openView(location.hash.slice(1) || "top", { updateHistory: false })) openView("top", { updateHistory: false });
}
