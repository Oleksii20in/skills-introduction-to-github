import test from "node:test";
import assert from "node:assert/strict";
import { watermarkedImage } from "../tools/artwork.js";

test("watermarked export preserves the original and uses full dimensions", async () => {
  const previousImage = globalThis.Image;
  const previousDocument = globalThis.document;
  const calls = [];
  const context = {
    drawImage: (...args) => calls.push(["image", ...args]),
    strokeText: (...args) => calls.push(["stroke", ...args]),
    fillText: (...args) => calls.push(["text", ...args]),
  };
  const canvas = {
    width: 0, height: 0,
    getContext: () => context,
    toBlob: (callback, type) => {
      calls.push(["encode", canvas.width, canvas.height, type]);
      callback(new Blob(["image"], { type }));
    },
  };
  try {
    globalThis.Image = class {
      naturalWidth = 400;
      naturalHeight = 200;
      set src(value) { this.source = value; queueMicrotask(() => this.onload()); }
    };
    globalThis.document = { createElement: () => canvas };
    const source = "data:image/png;base64,original";
    const file = await watermarkedImage(source);
    assert.equal(file.type, "image/png");
    assert.equal(file.name, "op-studio.png");
    assert.equal(calls[0][1].source, source);
    assert.deepEqual(calls.at(-1), ["encode", 400, 200, "image/png"]);
    assert.equal(calls.find(([kind]) => kind === "text")[1], "O.p");
    assert.equal(canvas.width, 0);
    assert.equal(canvas.height, 0);
  } finally {
    globalThis.Image = previousImage;
    globalThis.document = previousDocument;
  }
});

test("watermarked export reports tiny, undecodable, and unencodable images", async () => {
  const previousImage = globalThis.Image;
  const previousDocument = globalThis.document;
  try {
    globalThis.Image = class {
      naturalWidth = 2;
      naturalHeight = 2;
      set src(value) { queueMicrotask(() => this.onload()); }
    };
    await assert.rejects(watermarkedImage("tiny"), /too small/);
    globalThis.Image = class {
      set src(value) { queueMicrotask(() => this.onerror()); }
    };
    await assert.rejects(watermarkedImage("invalid"), /decode/);
    globalThis.Image = class {
      naturalWidth = 100;
      naturalHeight = 100;
      set src(value) { queueMicrotask(() => this.onload()); }
    };
    const canvas = {
      getContext: () => ({ drawImage() {}, strokeText() {}, fillText() {} }),
      toBlob: (callback) => callback(null),
    };
    globalThis.document = { createElement: () => canvas };
    await assert.rejects(watermarkedImage("unencodable"), /encode/);
    assert.equal(canvas.width, 0);
    assert.equal(canvas.height, 0);
  } finally {
    globalThis.Image = previousImage;
    globalThis.document = previousDocument;
  }
});
