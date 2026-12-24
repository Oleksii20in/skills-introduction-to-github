import test from "node:test";
import assert from "node:assert/strict";

test("English is the default and built-in text is localized", async () => {
  const { localize, message } = await import("../tools/i18n.js?test=default");
  assert.equal(message("Привет", "Hello"), "Hello");
  assert.equal(localize("Студия"), "Studio");
  assert.equal(localize("Неизвестный пользовательский текст"), "Неизвестный пользовательский текст");
});

test("the saved Russian language is respected", async () => {
  const previous = globalThis.localStorage;
  try {
    globalThis.localStorage = { getItem: () => "ru" };
    const { localize, message } = await import("../tools/i18n.js?test=russian");
    assert.equal(message("Привет", "Hello"), "Привет");
    assert.equal(localize("Студия"), "Студия");
  } finally {
    globalThis.localStorage = previous;
  }
});
