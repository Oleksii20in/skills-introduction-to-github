import test from "node:test";
import assert from "node:assert/strict";
import { gatewayErrorResponse, imageDimensions } from "../api/generate.js";

test("Recraft uses supported sizes instead of aspectRatio for each workshop", () => {
  assert.deepEqual(imageDimensions("recraft", "world"), { size: "1024x1024" });
  assert.deepEqual(imageDimensions("recraft", "manga"), { size: "1024x1365" });
  assert.deepEqual(imageDimensions("recraft", "merch"), { size: "1024x1024" });
});

test("other models retain their existing aspect ratios", () => {
  for (const model of ["gpt-image", "flux", "kling", "seedream", "grok"]) {
    assert.deepEqual(imageDimensions(model, "world"), { aspectRatio: "1:1" });
    assert.deepEqual(imageDimensions(model, "manga"), { aspectRatio: "3:4" });
    assert.deepEqual(imageDimensions(model, "merch"), { aspectRatio: "1:1" });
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
  assert.equal((await unavailable.json()).error, "Модель сейчас недоступна. Попробуйте другую или повторите позже.");
});
