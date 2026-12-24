import test from "node:test";
import assert from "node:assert/strict";
import { gatewayErrorResponse, imageDimensions, referencePrompt, POST } from "../api/generate.js";

test("GPT image requests retain workshop aspect ratios", () => {
  assert.deepEqual(imageDimensions("world"), { aspectRatio: "1:1" });
  assert.deepEqual(imageDimensions("manga"), { aspectRatio: "3:4" });
  assert.deepEqual(imageDimensions("merch"), { aspectRatio: "1:1" });
});

test("removed or unknown models are explicitly rejected", async () => {
  for (const model of ["flux", "kling", "seedream", "recraft", "grok", "unknown", null]) {
    const response = await POST(new Request("http://localhost/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Space garden", model }),
    }));
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /O.p Muse/);
  }
});

test("gateway credit restriction is explained without exposing upstream details", async () => {
  const response = gatewayErrorResponse("Free tier users do not have access to this model. Buy AI Gateway Credit. private details");
  const data = await response.json();
  assert.equal(response.status, 503);
  assert.equal(data.code, "gateway_credits_required");
  assert.match(data.error, /кредит/);
  assert.doesNotMatch(data.error, /private details/);
});

test("other gateway errors retain their existing responses", async () => {
  const auth = gatewayErrorResponse("Authentication failed");
  assert.equal(auth.status, 503);
  assert.equal((await auth.json()).code, "gateway_setup_required");
  const unavailable = gatewayErrorResponse("Unexpected upstream failure");
  assert.equal(unavailable.status, 502);
  assert.equal((await unavailable.json()).error, "Модель сейчас недоступна. Повторите попытку позже.");
});

test("reference image requests validate format, size, purpose and product", async () => {
  const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF7sAAAAASUVORK5CYII=";
  for (const kind of ["edit", "character", "merch"]) {
    const result = referencePrompt({ image, kind, product: "mug" }, "A space garden");
    assert.equal(result.images[0], image);
    assert.match(result.text, /space garden/);
  }
  for (const ref of [
    { image: "data:image/png;base64,YWJj", kind: "edit" },
    { image: "https://example.com/image.png", kind: "edit" },
    { image, kind: "merch", product: "__proto__" },
    { image, kind: "other" },
    { image: "x".repeat(3_500_001), kind: "edit" },
  ]) assert.equal(referencePrompt(ref, "A space garden"), null);
  const response = await POST(new Request("http://localhost/api/generate", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: "Space garden", model: "flux", reference: { image, kind: "edit" } }),
  }));
  assert.equal(response.status, 400);
});

test("editing passes the source image to the gateway SDK", async () => {
  const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF7sAAAAASUVORK5CYII=";
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  const originalKey = process.env.AI_GATEWAY_API_KEY;
  let sent;
  try {
    process.env.AI_GATEWAY_API_KEY = "test-only";
    console.error = () => {};
    globalThis.fetch = async (_url, init) => {
      sent = JSON.parse(init.body);
      return new Response(JSON.stringify({ error: { message: "mock provider error" } }), {
        status: 400, headers: { "Content-Type": "application/json" },
      });
    };
    const response = await POST(new Request("http://localhost/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Change the sky", model: "gpt-image", reference: { image, kind: "edit" } }),
    }));
    assert.equal(response.status, 502);
    assert.match(sent.prompt, /Change the sky/);
    assert.equal(sent.files.length, 1);
    assert.equal(sent.files[0].mediaType, "image/png");
    assert.equal(sent.files[0].data, image.split(",")[1]);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
    if (originalKey === undefined) delete process.env.AI_GATEWAY_API_KEY;
    else process.env.AI_GATEWAY_API_KEY = originalKey;
  }
});
