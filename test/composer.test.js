import test from "node:test";
import assert from "node:assert/strict";
import { fitPart, containsPoint, moveLayer, drawLayers } from "../tools/composer-core.js";

test("parts fit within the initial area and retain their proportions", () => {
  assert.deepEqual(fitPart(800, 400), { width: 400, height: 200 });
  assert.deepEqual(fitPart(50, 100), { width: 200, height: 400 });
  assert.throws(() => fitPart(0, 100), /dimensions/);
});

test("hit testing follows the scaled and rotated part bounds", () => {
  const layer = { x: 100, y: 100, width: 100, height: 40, scale: 2, rotation: 90 };
  assert.equal(containsPoint(layer, 100, 190), true);
  assert.equal(containsPoint(layer, 150, 100), false);
  assert.equal(containsPoint(layer, 100, 201), false);
});

test("layer ordering respects boundaries and rendering follows that order", () => {
  const layers = [
    { image: "back", x: 1, y: 2, width: 10, height: 20, scale: 1, rotation: 0 },
    { image: "front", x: 3, y: 4, width: 30, height: 40, scale: 2, rotation: 90 },
  ];
  assert.equal(moveLayer(layers, 1, 1), false);
  assert.equal(moveLayer(layers, 0, 1), true);
  assert.deepEqual(layers.map((layer) => layer.image), ["front", "back"]);
  const drawn = [];
  const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, drawImage(image, ...args) { drawn.push([image, ...args]); } };
  drawLayers(ctx, layers);
  assert.deepEqual(drawn, [["front", -30, -40, 60, 80], ["back", -5, -10, 10, 20]]);
});

test("rendering applies brightness per layer and defaults old projects to neutral", () => {
  const filters = [];
  const ctx = { filter: "none", save() {}, restore() {}, translate() {}, rotate() {}, drawImage() { filters.push(this.filter); } };
  drawLayers(ctx, [
    { image: "one", x: 0, y: 0, width: 10, height: 10, scale: 1, rotation: 0, brightness: 130 },
    { image: "two", x: 0, y: 0, width: 10, height: 10, scale: 1, rotation: 0 },
  ]);
  assert.deepEqual(filters, ["brightness(130%)", "brightness(100%)"]);
});
