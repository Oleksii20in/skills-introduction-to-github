import { timingSafeEqual } from "node:crypto";
import { generateText } from "ai";
import { MAX_CONTEXT, MAX_CONTEXT_CHARS } from "../tools/chat-core.js";

export const config = { maxDuration: 60 };
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});

export async function POST(request) {
  const configured = process.env.MUSE_CHAT_ACCESS_CODE;
  if (!configured || configured.length < 32 || configured.length > 256) return json({ error: "chat_not_configured" }, 503);
  const supplied = request.headers.get("x-muse-code") || "";
  const expectedBytes = Buffer.from(configured);
  const suppliedBytes = Buffer.from(supplied);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return json({ error: "invalid_code" }, 401);
  }

  let body;
  try {
    const text = await request.text();
    if (text.length > 210000) return json({ error: "invalid_messages" }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: "invalid_messages" }, 400);
  }
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > MAX_CONTEXT ||
      messages.at(-1)?.role !== "user" ||
      !messages.every((item) => item && ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string" && item.content.trim() &&
        item.content.length <= (item.role === "user" ? 2000 : 6000)) ||
      messages.reduce((total, item) => total + item.content.length, 0) > MAX_CONTEXT_CHARS) {
    return json({ error: "invalid_messages" }, 400);
  }
  try {
    const result = await generateText({
      model: "openai/gpt-4.1-mini",
      system: "You are O.p Muse, a helpful creative studio assistant. Reply in the user's language. Help develop creative ideas and explain tools honestly. You cannot operate the site or generate files in this chat; do not claim that you have done so.",
      messages: messages.map(({ role, content }) => ({ role, content })),
      maxOutputTokens: 1000,
    });
    const answer = result.text.trim();
    if (!answer || answer.length > 6000) return json({ error: "invalid_response" }, 502);
    return json({ answer });
  } catch {
    console.error("[chat] AI Gateway request failed");
    return json({ error: "chat_unavailable" }, 503);
  }
}

export function GET() { return json({ error: "method_not_allowed" }, 405); }
