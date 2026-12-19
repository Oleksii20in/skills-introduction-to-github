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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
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

  const modelKey = typeof body?.model === "string" && body.model in MODELS ? body.model : "gpt-image";
  const style = typeof body?.style === "string" && STYLES.has(body.style) ? body.style : "cinematic";

  try {
    const { image } = await generateImage({
      model: MODELS[modelKey],
      prompt: `${prompt}. Style: ${STYLE_HINTS[style]}. Original artwork, rich detail, no text or watermarks.`,
      aspectRatio: "1:1",
    });
    return json({ image: `data:${image.mediaType || "image/png"};base64,${image.base64}`, model: MODELS[modelKey] });
  } catch (error) {
    const message = String(error?.message || error);
    console.error("[generate] failed:", message);
    if (/credit card|customer_verification|unauthori[sz]ed|authentication/i.test(message)) {
      return json({
        error: "ИИ-генерация ещё не активирована: добавьте карту в настройках AI Gateway на Vercel.",
        code: "gateway_setup_required",
      }, 503);
    }
    return json({ error: "Модель сейчас недоступна. Попробуйте другую или повторите позже." }, 502);
  }
}

export function GET() {
  return json({ error: "Используйте POST" }, 405);
}
