import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("      const rouletteIdeas = {");
const end = html.indexOf("      $('#studio-form').onsubmit", start);
assert.ok(start >= 0 && end > start);
const source = html.slice(start, end);

function setup() {
  const elements = Object.fromEntries(["idea-roulette", "roulette-apply", "roulette-preview", "roulette-style", "roulette-result"].map((id) => [`#${id}`, {}]));
  const styles = [{ textContent: "Cinema" }, { textContent: "Anime" }];
  const events = {};
  const math = Object.create(Math);
  math.random = () => 0.99;
  const context = vm.createContext({
    Math: math, styles, style: styles[0], prompt: { value: "My existing idea", focus() {} },
    document: { addEventListener: (name, handler) => { events[name] = handler; } },
    $: (selector) => elements[selector],
    message: (_ru, en) => en, confirm: () => false,
    pick: (_list, selected) => selected, syncCount() {}, toast() {},
  });
  vm.runInContext(source, context);
  return { context, elements, styles, events };
}

test("spinning previews an idea and style without replacing the existing prompt", () => {
  const { context, elements, styles } = setup();
  elements["#idea-roulette"].onclick();
  assert.equal(context.prompt.value, "My existing idea");
  assert.equal(context.style, styles[0]);
  assert.equal(elements["#roulette-result"].hidden, false);
  assert.match(elements["#roulette-preview"].textContent, /lighthouse.*Mars.*adventure/);
  assert.equal(elements["#roulette-style"].textContent, "Style: Anime");
});

test("applying requires confirmation before replacing text and selects the previewed style", () => {
  const { context, elements, styles } = setup();
  elements["#idea-roulette"].onclick();
  elements["#roulette-apply"].onclick();
  assert.equal(context.prompt.value, "My existing idea");
  assert.equal(context.style, styles[0]);
  context.confirm = () => true;
  elements["#roulette-apply"].onclick();
  assert.equal(context.prompt.value, elements["#roulette-preview"].textContent);
  assert.equal(context.style, styles[1]);
});

test("changing language updates the preview without changing the saved prompt", () => {
  const { context, elements, events } = setup();
  elements["#idea-roulette"].onclick();
  context.message = (ru) => ru;
  events["languagechange:app"]();
  assert.match(elements["#roulette-preview"].textContent, /маяк/);
  assert.match(elements["#roulette-style"].textContent, /^Стиль:/);
  assert.equal(context.prompt.value, "My existing idea");
});
