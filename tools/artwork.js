export async function watermarkedImage(source) {
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("Cannot decode image"));
    image.src = source;
  });
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (width < 24 || height < 24) throw new Error("Image too small");

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(image, 0, 0);
    const size = Math.max(4, Math.round(Math.min(width, height) * 0.065));
    const margin = Math.max(2, Math.round(Math.min(width, height) * 0.035));
    ctx.font = `800 ${size}px system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1, size * 0.16);
    ctx.strokeStyle = "rgba(0,0,0,.7)";
    ctx.fillStyle = "#fff";
    ctx.strokeText("O.p", width - margin, height - margin);
    ctx.fillText("O.p", width - margin, height - margin);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Cannot encode image")), "image/png");
    });
    return new File([blob], "op-studio.png", { type: "image/png" });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export function downloadArtwork(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
