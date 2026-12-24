import test from "node:test";
import assert from "node:assert/strict";

test("navigation opens one view, follows anchors and restores history", async () => {
  const handlers = {};
  const windowHandlers = {};
  const heading = { focus() { this.focused = true; } };
  const view = (id, name = id) => ({
    id, dataset: { view: name }, hidden: true,
    closest: () => views.find((item) => item.id === id),
    contains: () => false,
    querySelector: () => heading,
  });
  const views = [view("home-view", "top"), view("create"), view("compare")];
  const nested = { closest: () => views[1], scrollIntoView() { this.scrolled = true; } };
  const button = (target) => ({
    dataset: { target }, attrs: {}, classList: { toggle(_name, value) { this.active = value; } },
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(_name, handler) { this.click = handler; },
  });
  const buttons = ["top", "create", "compare"].map(button);
  const menu = {
    classList: { toggle() {} }, open: false,
    contains: () => false,
    querySelector: (selector) => selector === "summary" ? heading : (buttons[2].classList.active ? buttons[2] : null),
  };
  const location = { hash: "#compare" };
  globalThis.location = location;
  globalThis.history = { pushState(_state, _title, hash) { location.hash = hash; } };
  globalThis.CustomEvent = class { constructor(type, options) { this.type = type; this.detail = options.detail; } };
  globalThis.window = {
    scrollTo() {},
    addEventListener(type, handler) { windowHandlers[type] = handler; },
  };
  globalThis.document = {
    activeElement: null,
    querySelectorAll: (selector) => selector === "[data-view]" ? views : buttons,
    querySelector: () => menu,
    getElementById: (id) => views.find((item) => item.id === id) || (id === "nested" ? nested : null),
    addEventListener(type, handler) { handlers[type] = handler; },
    dispatchEvent() {},
  };
  try {
    const { initNavigation, openView } = await import("../tools/navigation.js");
    initNavigation();
    assert.deepEqual(views.filter((item) => !item.hidden).map((item) => item.id), ["compare"]);
    assert.equal(buttons[2].attrs["aria-pressed"], "true");
    buttons[1].click();
    assert.equal(location.hash, "#create");
    assert.deepEqual(views.filter((item) => !item.hidden).map((item) => item.id), ["create"]);
    assert.equal(heading.focused, true);
    assert.equal(openView("nested"), true);
    assert.equal(nested.scrolled, true);
    location.hash = "#compare";
    windowHandlers.hashchange();
    assert.equal(views[2].hidden, false);
    assert.equal(views[1].hidden, true);
    assert.equal(openView("missing"), false);
    assert.equal(views[2].hidden, false);
    assert.equal(typeof handlers.click, "function");
    menu.open = true;
    handlers.click({ target: { closest: () => null } });
    assert.equal(menu.open, false);
    menu.open = true;
    handlers.keydown({ key: "Escape" });
    assert.equal(menu.open, false);
  } finally {
    delete globalThis.location;
    delete globalThis.history;
    delete globalThis.CustomEvent;
    delete globalThis.window;
    delete globalThis.document;
  }
});
