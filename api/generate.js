export default async function handler(request) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "OPENAI_API_KEY is not configured" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 400) : "";
  if (!prompt) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const model = typeof body.model === "string" ? body.model : "GPT Image";
  const openAIResponse = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-image-1",
      prompt: `Create a polished concept art scene inspired by: ${prompt}. Artistic direction: ${model}. Cinematic composition, vivid detail, original work.`,
      size: "1024x1024",
      quality: "medium",
      n: 1,
    }),
  });

  const data = await openAIResponse.json();
  if (!openAIResponse.ok) {
    return new Response(JSON.stringify({
      error: data.error?.message || "Image generation failed",
    }), {
      status: openAIResponse.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const image = data.data?.[0];
  return new Response(JSON.stringify({
    url: image?.url || null,
    b64: image?.b64_json || null,
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
