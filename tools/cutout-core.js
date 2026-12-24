export function removeBackground(pixels, width, height, tolerance) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 2048 || height > 2048 || !(pixels instanceof Uint8ClampedArray) ||
      pixels.length !== width * height * 4 || !Number.isFinite(tolerance) || tolerance < 0 || tolerance > 100) {
    throw new Error("Invalid cutout input");
  }
  if (pixels[3] === 0) throw new Error("Transparent corner");
  const [red, green, blue] = pixels;
  const threshold = (tolerance * 4.42) ** 2;
  const count = width * height;
  const queue = new Int32Array(count);
  const visited = new Uint8Array(count);
  let head = 0, tail = 0, removed = 0;
  function add(index) {
    if (visited[index]) return;
    visited[index] = 1;
    const offset = index * 4;
    if (pixels[offset + 3] === 0) return;
    const dr = pixels[offset] - red, dg = pixels[offset + 1] - green, db = pixels[offset + 2] - blue;
    if (dr * dr + dg * dg + db * db > threshold) return;
    queue[tail++] = index;
  }
  for (let x = 0; x < width; x++) { add(x); add((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { add(y * width); add(y * width + width - 1); }
  while (head < tail) {
    const index = queue[head++];
    pixels[index * 4 + 3] = 0;
    removed++;
    const x = index % width;
    if (x > 0) add(index - 1);
    if (x < width - 1) add(index + 1);
    if (index >= width) add(index - width);
    if (index < count - width) add(index + width);
  }
  return removed;
}
