export const MAX_REFERENCE_LENGTH = 3_400_000;

export async function prepareReferenceImage(source) {
  if (typeof source !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(source)) {
    throw new Error("Unsupported image");
  }
  if (source.length <= MAX_REFERENCE_LENGTH) return { image: source, resized: false };

  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("Cannot decode image"));
    image.src = source;
  });
  if (!image.naturalWidth || !image.naturalHeight) throw new Error("Invalid dimensions");

  let scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  try {
    for (let attempt = 0; attempt < 20; attempt++) {
      canvas.width = Math.max(1, Math.floor(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.floor(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let output = canvas.toDataURL("image/webp", 0.84);
      if (!output.startsWith("data:image/webp;base64,")) output = canvas.toDataURL("image/png");
      if (output.length <= MAX_REFERENCE_LENGTH && /^data:image\/(png|webp);base64,/.test(output)) {
        return { image: output, resized: true };
      }
      if (canvas.width === 1 && canvas.height === 1) break;
      scale *= 0.75;
    }
    throw new Error("Cannot reduce image enough");
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
