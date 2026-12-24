export function fitPart(width, height, limit = 400) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("Invalid image dimensions");
  }
  const factor = limit / Math.max(width, height);
  return { width: width * factor, height: height * factor };
}

export function containsPoint(layer, x, y) {
  const angle = -layer.rotation * Math.PI / 180;
  const dx = x - layer.x;
  const dy = y - layer.y;
  const localX = dx * Math.cos(angle) - dy * Math.sin(angle);
  const localY = dx * Math.sin(angle) + dy * Math.cos(angle);
  return Math.abs(localX) <= layer.width * layer.scale / 2 &&
    Math.abs(localY) <= layer.height * layer.scale / 2;
}

export function moveLayer(layers, index, direction) {
  const target = index + direction;
  if (index < 0 || index >= layers.length || target < 0 || target >= layers.length || Math.abs(direction) !== 1) return false;
  [layers[index], layers[target]] = [layers[target], layers[index]];
  return true;
}

export function drawLayers(ctx, layers) {
  for (const layer of layers) {
    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate(layer.rotation * Math.PI / 180);
    if ("filter" in ctx) ctx.filter = `brightness(${layer.brightness ?? 100}%)`;
    ctx.drawImage(layer.image, -layer.width * layer.scale / 2, -layer.height * layer.scale / 2,
      layer.width * layer.scale, layer.height * layer.scale);
    ctx.restore();
  }
}
