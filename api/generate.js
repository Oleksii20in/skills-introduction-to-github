import { generateImage } from "ai";

export const config = { maxDuration: 60 };

const MODELS = {
  "gpt-image": "openai/gpt-image-2",
  "flux": "bfl/flux-3.1-image",
  "kling": "klingai/kling-image-4.0",
  "seedream": "bytedance/seedream-5.5",
  "recraft": "recraft/recraft-v4.1",
  "grok": "spacexai/grok-imagine-image-2.0",
};

const STYLES = new Set(["cinematic", "watercolor", "anime", "photo", "neon", "clay"]);
const STYLE_HINTS = {
  cinematic: "cinematic lighting, wide composition, film still",
  watercolor: "soft watercolor painting, visible paper texture",
  anime: "high-quality anime illustration, clean line art",
  photo: "photorealistic, natural light, 35mm photograph",
  neon: "neon-lit, vivid magenta and teal glow, night atmosphere",
  clay: "handmade claymation miniature, soft studio light",
};

const MODES = {
  world: { aspectRatio: "1:1", size: "1024x1024", suffix: "single finished world artwork" },
  manga: { aspectRatio: "3:4", size: "1024x1365", suffix: "single manga page, 4 expressive panels, clear reading order, bold ink, manga screen tones, no text" },
  merch: { aspectRatio: "1:1", size: "1024x1024", suffix: "clean merchandise mockup, centered isolated product, subtle studio background, print-ready vector-like artwork" },
};

export function imageDimensions(model, mode) {
  const { aspectRatio, size } = MODES[mode];
  return model === "recraft" ? { size } : { aspectRatio };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export function gatewayErrorResponse(message) {
  if (/free tier users do not have access to this model/i.test(message)) {
    return json({
      error: "Эта модель требует купленных кредитов AI Gateway. Владельцу сайта нужно пополнить баланс Vercel или выбрать другую модель.",
      code: "gateway_credits_required",
    }, 503);
  }
  if (/credit card|customer_verification|unauthori[sz]ed|authentication/i.test(message)) {
    return json({
      error: "AI Gateway отклонил запрос. Владельцу сайта следует проверить настройки доступа и оплаты в Vercel.",
      code: "gateway_setup_required",
    }, 503);
  }
  return json({ error: "Модель сейчас недоступна. Попробуйте другую или повторите позже." }, 502);
}

export function referencePrompt(reference, prompt) {
  if (!reference || typeof reference !== "object" || typeof reference.image !== "string" ||
      reference.image.length > 3_500_000 ||
      !["edit", "character", "merch"].includes(reference.kind)) return null;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(reference.image);
  if (!match || match[2].length % 4 !== 0) return null;
  const bytes = Buffer.from(match[2], "base64");
  const valid = match[1] === "png" ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : match[1] === "jpeg" ? bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
      : bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  if (!valid) return null;
  const products = { shirt: "T-shirt", hoodie: "hoodie", mug: "mug" };
  if (reference.kind === "merch" && !Object.hasOwn(products, reference.product)) return null;
  const instruction = reference.kind === "edit" ? "Edit the supplied image as instructed, preserving unrelated details."
    : reference.kind === "character" ? "Use the character in the supplied image as a visual reference, keeping recognizable features in the new scene."
      : `Create a realistic ${products[reference.product]} mockup using the supplied image as the printed design.`;
  return { text: `${instruction} ${prompt}`, images: [reference.image] };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Некорректный запрос" }, 400);
  }

  const prompt = typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 400) : "";
  if (prompt.length < 3) {
    return json({ error: "Опишите сцену хотя бы парой слов" }, 400);
  }

  const modelKey = typeof body?.model === "string" && Object.hasOwn(MODELS, body.model) ? body.model : "gpt-image";
  const style = typeof body?.style === "string" && STYLES.has(body.style) ? body.style : "cinematic";
  const mode = typeof body?.mode === "string" && Object.hasOwn(MODES, body.mode) ? body.mode : "world";
  const modeConfig = MODES[mode];
  const panelCount = mode === "manga" ? "with 4 distinct panels" : mode === "merch" ? "as a polished physical mockup" : "";
  const referenceText = body?.reference?.kind === "character" ? `${prompt}. ${modeConfig.suffix}. Style: ${STYLE_HINTS[style]}.`
    : body?.reference?.kind === "merch" ? `${prompt}. Style: ${STYLE_HINTS[style]}.` : prompt;
  const reference = body?.reference === undefined ? undefined : referencePrompt(body.reference, referenceText);
  if (body?.reference !== undefined && (!reference || body?.model !== "gpt-image")) {
    return json({ error: "Для работы с изображением выберите GPT Image 2 и изображение PNG, JPEG или WebP до 2,5 МБ." }, 400);
  }

  try {
    const { image } = await generateImage({
      model: MODELS[modelKey],
      prompt: reference || `${prompt}. ${modeConfig.suffix}. ${panelCount}. Style: ${STYLE_HINTS[style]}. Original artwork, rich detail, no text or watermarks.`,
      ...imageDimensions(modelKey, mode),
    });
    return json({ image: `data:${image.mediaType || "image/png"};base64,${image.base64}`, model: MODELS[modelKey] });
  } catch (error) {
    const message = String(error?.message || error);
    console.error("[generate] failed:", message);
    return gatewayErrorResponse(message);
  }
}

export function GET() {
  return json({ error: "Используйте POST" }, 405);
}
