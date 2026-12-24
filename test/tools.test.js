import test from "node:test";
import assert from "node:assert/strict";
import { BUILT_IN_TOOLS, renderTool, validateTool } from "../tools/core.js";
import { POST } from "../api/translate.js";

test("built-in tools render as plain text", () => {
  for (const tool of BUILT_IN_TOOLS) {
    assert.ok(renderTool(tool, tool.fields.map(() => "<img onerror=alert(1)>")).includes("<img onerror=alert(1)>"));
  }
});

test("validates fields and every placeholder", () => {
  const tool = { name: "test", mode: "world", fields: ["One", "Two"], template: "{1}, {2}" };
  assert.deepEqual(validateTool(tool), tool);
  for (const change of [
    { fields: ["One", "one"] }, { template: "{1}" }, { template: "{1} {3}" },
    { template: "{1} {2} {" }, { template: "{1} {2} {x}" }, { mode: "other" },
  ]) assert.throws(() => validateTool({ ...tool, ...change }));
  assert.throws(() => renderTool(tool, ["one", " "]));
});

test("rejects output exceeding 400 characters without truncation", () => {
  const tool = { name: "test", mode: "world", fields: ["One"], template: "{1}" };
  assert.equal(renderTool(tool, ["x".repeat(400)]).length, 400);
  assert.throws(() => renderTool(tool, ["x".repeat(401)]), /400/);
});

test("translator validates input before contacting the provider", async () => {
  for (const data of [{ text: "", target: "en" }, { text: "a".repeat(2001), target: "en" },
    { text: "hello", target: "__proto__" }, { text: "hello", target: "xx" }]) {
    const response = await POST(new Request("http://localhost/api/translate", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    }));
    assert.equal(response.status, 400);
  }
  const invalid = await POST(new Request("http://localhost/api/translate", { method: "POST", body: "{" }));
  assert.equal(invalid.status, 400);
});
