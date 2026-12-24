import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("      async function createScene() {");
const end = html.indexOf("\n      models.forEach", start);
assert.ok(start >= 0 && end > start);
const createScene = html.slice(start, end);
const restoreStart = html.indexOf("      function restoreScene(item) {");
const restoreEnd = html.indexOf("\n      function renderFavorites()", restoreStart);
assert.ok(restoreStart >= 0 && restoreEnd > restoreStart);
const restoreScene = html.slice(restoreStart, restoreEnd);

function setup(fetch) {
  const calls = { render: [], save: [], notice: [], status: [], toast: [], stopped: 0 };
  const button = { classList: { add() {}, remove() {} }, disabled: false };
  const context = vm.createContext({
    fetch, Intl, document: { dispatchEvent() {} }, CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    prompt: { value: "A colorful garden", focus() {} },
    model: { dataset: { model: "gpt-image", label: "O.p Muse" } },
    style: { dataset: { style: "photo" }, textContent: "Фото" },
    activeWorld: "world", busy: false, reference: null,
    prepareReferenceImage: async (image) => ({ image, resized: false }),
    $: () => button,
    showLoading: () => () => { calls.stopped++; },
    showNotice: (text) => calls.notice.push(text),
    setStatus: (state) => calls.status.push(state),
    toast: (text) => calls.toast.push(text),
    render: (...args) => calls.render.push(args),
    save: (item) => calls.save.push(item),
  });
  vm.runInContext(`${createScene}\nthis.createScene = createScene;`, context);
  return { context, button, calls };
}

test("gateway errors do not create a demo or block a later retry", async () => {
  let requests = 0;
  const { context, button, calls } = setup(async () => {
    requests++;
    return requests === 1
      ? { ok: false, json: async () => ({ code: "gateway_setup_required", error: "Check gateway" }) }
      : { ok: true, json: async () => ({ image: "data:image/png;base64,abc" }) };
  });
  await context.createScene();
  assert.equal(calls.notice.at(-1), "Check gateway");
  assert.equal(calls.status.at(-1), "error");
  assert.equal(calls.render.length, 0);
  assert.equal(calls.save.length, 0);
  assert.equal(button.disabled, false);

  await context.createScene();
  assert.equal(requests, 2);
  assert.equal(calls.status.at(-1), "live");
  assert.equal(calls.render[0][1], "data:image/png;base64,abc");
  assert.equal(calls.save[0].model, "gpt-image");
  assert.equal(calls.stopped, 2);
});

test("network failure displays an error without adding a result", async () => {
  const { context, button, calls } = setup(async () => { throw new Error("offline"); });
  await context.createScene();
  assert.match(calls.notice.at(-1), /сервером/);
  assert.equal(calls.render.length, 0);
  assert.equal(calls.save.length, 0);
  assert.equal(button.disabled, false);
  assert.equal(context.busy, false);
});

test("a failed reference preparation does not send a request and permits retry", async () => {
  let requests = 0;
  const { context, calls, button } = setup(async () => { requests++; });
  context.reference = { image: "data:image/png;base64,abc", kind: "edit" };
  context.prepareReferenceImage = async () => { throw new Error("decode"); };
  await context.createScene();
  assert.equal(requests, 0);
  assert.match(calls.notice.at(-1), /подготовить/);
  assert.equal(button.disabled, false);
  assert.equal(context.busy, false);
  assert.equal(calls.stopped, 1);
});

test("a reference request carries the chosen purpose and product", async () => {
  let sent;
  const { context, button } = setup(async (_url, options) => {
    sent = JSON.parse(options.body);
    return { ok: false, json: async () => ({ error: "mock" }) };
  });
  context.reference = { image: "data:image/png;base64,abc", kind: "merch" };
  context.$ = (selector) => selector === "#reference-product" ? { value: "mug" } : button;
  await context.createScene();
  assert.deepEqual(sent.reference, { image: "data:image/png;base64,abc", kind: "merch", product: "mug" });
});

test("a prepared copy is sent while the original reference remains unchanged", async () => {
  let sent;
  const { context, calls, button } = setup(async (_url, options) => {
    sent = JSON.parse(options.body);
    return { ok: true, json: async () => ({ image: "data:image/png;base64,result" }) };
  });
  context.reference = { image: "large original", kind: "edit" };
  context.$ = (selector) => selector === "#reference-product" ? { value: "shirt" } : button;
  context.prepareReferenceImage = async () => ({ image: "reduced copy", resized: true });
  await context.createScene();
  assert.equal(sent.reference.image, "reduced copy");
  assert.equal(context.reference.image, "large original");
  assert.match(calls.notice.at(-1), /уменьшено/);
});

test("the result keeps the model and style selected when the request started", async () => {
  let respond;
  const { context, calls } = setup(() => new Promise((resolve) => { respond = resolve; }));
  const originalModel = context.model;
  const originalStyle = context.style;
  const pending = context.createScene();
  context.model = { dataset: { model: "gpt-image", label: "GPT Image 2" } };
  context.style = { dataset: { style: "anime" }, textContent: "Аниме" };
  context.activeWorld = "manga";
  respond({ ok: true, json: async () => ({ image: "data:image/png;base64,abc" }) });
  await pending;
  assert.equal(calls.render[0][2], originalModel);
  assert.equal(calls.render[0][3], originalStyle);
  assert.equal(calls.render[0][4], "world");
  assert.equal(calls.save[0].model, "gpt-image");
  assert.equal(calls.save[0].world, "world");
});

test("repeating a saved scene restores its workshop while older entries still work", () => {
  const manga = { dataset: { world: "manga" }, click() { this.clicked = true; } };
  const create = { scrollIntoView() { this.scrolled = true; } };
  const toasts = [];
  const context = vm.createContext({
    prompt: {}, models: [{ dataset: { model: "gpt-image" } }],
    styles: [{ dataset: { style: "photo" } }], style: null,
    $$: () => [manga], $: () => create,
    pick: (_list, item) => item, selectModel() {}, syncCount() {}, updateIngredients() {},
    toast: (text) => toasts.push(text),
  });
  vm.runInContext(`${restoreScene}\nthis.restoreScene = restoreScene;`, context);
  context.restoreScene({ prompt: "Manga", model: "flux", style: "photo", world: "manga" });
  assert.equal(manga.clicked, true);
  assert.equal(context.prompt.value, "Manga");
  assert.match(toasts.at(-1), /O.p Muse/);
  context.restoreScene({ prompt: "Old entry", model: "flux", style: "photo" });
  assert.equal(create.scrolled, true);
});
