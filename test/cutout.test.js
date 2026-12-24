import test from "node:test";
import assert from "node:assert/strict";
import { removeBackground } from "../tools/cutout-core.js";

test("removes edge-connected solid background while preserving the subject", () => {
  const pixels = new Uint8ClampedArray(3 * 3 * 4);
  for (let i = 0; i < pixels.length; i += 4) pixels.set([255, 255, 255, 255], i);
  pixels.set([200, 30, 40, 255], 4 * 4);
  assert.equal(removeBackground(pixels, 3, 3, 0), 8);
  assert.deepEqual([...pixels.slice(16, 20)], [200, 30, 40, 255]);
  assert.equal(pixels[3], 0);
});

test("does not erase matching pixels isolated from the image edges", () => {
  const pixels = new Uint8ClampedArray(5 * 5 * 4);
  for (let i = 0; i < pixels.length; i += 4) pixels.set([0, 0, 0, 255], i);
  pixels.set([255, 255, 255, 255], 0);
  pixels.set([255, 255, 255, 255], (2 * 5 + 2) * 4);
  assert.equal(removeBackground(pixels, 5, 5, 0), 1);
  assert.equal(pixels[(2 * 5 + 2) * 4 + 3], 255);
});

test("tolerance controls how much of a similar background is removed", () => {
  const image = new Uint8ClampedArray(3 * 3 * 4);
  for (let i = 0; i < image.length; i += 4) image.set([240, 240, 240, 255], i);
  image.set([255, 255, 255, 255], 0);
  image.set([10, 20, 30, 255], 16);
  assert.equal(removeBackground(image.slice(), 3, 3, 0), 1);
  assert.equal(removeBackground(image.slice(), 3, 3, 10), 8);
});

test("reports invalid inputs and already-transparent corners", () => {
  assert.throws(() => removeBackground(new Uint8ClampedArray(4), 1, 1, 10), /Transparent corner/);
  assert.throws(() => removeBackground(new Uint8ClampedArray(4), 2049, 1, 10), /Invalid/);
  assert.throws(() => removeBackground(new Uint8ClampedArray(4), 1, 1, -1), /Invalid/);
});
