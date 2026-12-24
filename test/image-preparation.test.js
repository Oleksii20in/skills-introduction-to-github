import test from "node:test";
import assert from "node:assert/strict";
import { MAX_REFERENCE_LENGTH, prepareReferenceImage } from "../tools/image-preparation.js";

test("small source images are returned unchanged", async () => {
  const image = "data:image/png;base64,abc";
  assert.deepEqual(await prepareReferenceImage(image), { image, resized: false });
});

test("large images use a smaller PNG when WebP is unavailable", async () => {
  const originalImage = globalThis.Image;
  const originalDocument = globalThis.document;
  const canvas = {
    width: 0, height: 0,
    getContext: () => ({ drawImage() {} }),
    toDataURL: () => "data:image/png;base64,compressed",
  };
  try {
    globalThis.Image = class {
      naturalWidth = 4000;
      naturalHeight = 2000;
      set src(value) { queueMicrotask(() => this.onload()); }
    };
    globalThis.document = { createElement: () => canvas };
    const source = "data:image/png;base64," + "A".repeat(MAX_REFERENCE_LENGTH);
    const prepared = await prepareReferenceImage(source);
    assert.equal(prepared.image, "data:image/png;base64,compressed");
    assert.equal(prepared.resized, true);
    assert.equal(canvas.width, 0);
    assert.equal(canvas.height, 0);
  } finally {
    globalThis.Image = originalImage;
    globalThis.document = originalDocument;
  }
});

test("undecodable large images fail instead of being sent", async () => {
  const originalImage = globalThis.Image;
  try {
    globalThis.Image = class {
      set src(value) { queueMicrotask(() => this.onerror()); }
    };
    await assert.rejects(prepareReferenceImage("data:image/png;base64," + "A".repeat(MAX_REFERENCE_LENGTH)), /decode/);
  } finally {
    globalThis.Image = originalImage;
  }
});
