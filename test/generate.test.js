import test from "node:test";
import assert from "node:assert/strict";
import { imageDimensions } from "../api/generate.js";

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
