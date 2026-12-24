import { removeBackground } from "./cutout-core.js";

self.onmessage = ({ data }) => {
  try {
    const pixels = new Uint8ClampedArray(data.buffer);
    const removed = removeBackground(pixels, data.width, data.height, data.tolerance);
    self.postMessage({ buffer: pixels.buffer, removed }, [pixels.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message === "Transparent corner" ? "transparent_corner" : "cutout_failed" });
  }
};
