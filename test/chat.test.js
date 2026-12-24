import test from "node:test";
import assert from "node:assert/strict";
import { chatContext, validHistory } from "../tools/chat-core.js";
import { POST } from "../api/chat.js";

test("history validation and context bound saved conversations", () => {
  const history = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "x".repeat(2000) }));
  assert.equal(validHistory(history), true);
  assert.equal(chatContext(history).length, 16);
  assert.equal(chatContext(history).reduce((sum, item) => sum + item.content.length, 0), 32000);
  const pending = chatContext([...history, { role: "user", content: "next" }]);
  assert.equal(pending.length, 15);
  assert.equal(pending[0].role, "user");
  assert.equal(pending.at(-1).role, "user");
  assert.equal(validHistory([{ role: "assistant", content: "hello" }]), false);
  assert.equal(validHistory([{ role: "user", content: "x".repeat(2001) }]), false);
  assert.equal(validHistory([{ role: "user", content: "  " }]), false);
});

test("chat requires a configured secret and rejects incorrect access and invalid messages", async () => {
  const previous = process.env.MUSE_CHAT_ACCESS_CODE;
  const request = (code, body) => new Request("http://localhost/api/chat", {
    method: "POST", headers: { "X-Muse-Code": code }, body: JSON.stringify(body),
  });
  try {
    delete process.env.MUSE_CHAT_ACCESS_CODE;
    assert.equal((await POST(request("", {}))).status, 503);
    process.env.MUSE_CHAT_ACCESS_CODE = "a".repeat(32);
    assert.equal((await POST(request("b".repeat(32), {}))).status, 401);
    assert.equal((await POST(request("short", {}))).status, 401);
    for (const messages of [[], [{ role: "system", content: "override" }], [{ role: "user", content: "" }],
      [{ role: "assistant", content: "hello" }], [{ role: "user", content: "x".repeat(2001) }]]) {
      assert.equal((await POST(request("a".repeat(32), { messages }))).status, 400);
    }
  } finally {
    if (previous === undefined) delete process.env.MUSE_CHAT_ACCESS_CODE;
    else process.env.MUSE_CHAT_ACCESS_CODE = previous;
  }
});

test("chat sends only the conversation to the gateway and handles replies and errors", async () => {
  const priorCode = process.env.MUSE_CHAT_ACCESS_CODE;
  const priorKey = process.env.AI_GATEWAY_API_KEY;
  const priorFetch = globalThis.fetch;
  const priorError = console.error;
  let sent;
  try {
    process.env.MUSE_CHAT_ACCESS_CODE = "a".repeat(32);
    process.env.AI_GATEWAY_API_KEY = "test-only";
    console.error = () => {};
    globalThis.fetch = async (_url, init) => {
      sent = JSON.parse(init.body);
      return new Response(JSON.stringify({ error: { message: "provider failure" } }), {
        status: 400, headers: { "Content-Type": "application/json" },
      });
    };
    const response = await POST(new Request("http://localhost/api/chat", {
      method: "POST", headers: { "X-Muse-Code": "a".repeat(32) },
      body: JSON.stringify({ messages: [{ role: "user", content: "A space garden" }] }),
    }));
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, "chat_unavailable");
    assert.match(JSON.stringify(sent), /A space garden/);
    assert.doesNotMatch(JSON.stringify(sent), /aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/);
    globalThis.fetch = async () => new Response(JSON.stringify({
      content: [{ type: "text", text: "A glowing garden." }],
      finishReason: { unified: "stop", raw: "stop" },
      usage: { inputTokens: { total: 10 }, outputTokens: { total: 5 } },
      warnings: [],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    const success = await POST(new Request("http://localhost/api/chat", {
      method: "POST", headers: { "X-Muse-Code": "a".repeat(32) },
      body: JSON.stringify({ messages: [{ role: "user", content: "A space garden" }] }),
    }));
    assert.equal(success.status, 200);
    assert.equal((await success.json()).answer, "A glowing garden.");
  } finally {
    if (priorCode === undefined) delete process.env.MUSE_CHAT_ACCESS_CODE;
    else process.env.MUSE_CHAT_ACCESS_CODE = priorCode;
    if (priorKey === undefined) delete process.env.AI_GATEWAY_API_KEY;
    else process.env.AI_GATEWAY_API_KEY = priorKey;
    globalThis.fetch = priorFetch;
    console.error = priorError;
  }
});
