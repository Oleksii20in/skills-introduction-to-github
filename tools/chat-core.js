export const MAX_HISTORY = 200;
export const MAX_CONTEXT = 16;
export const MAX_CONTEXT_CHARS = 32000;

export function validHistory(messages) {
  return Array.isArray(messages) && messages.length <= MAX_HISTORY && messages.every((item, index) =>
    item && item.role === (index % 2 === 0 ? "user" : "assistant") &&
    typeof item.content === "string" && item.content.trim().length > 0 &&
    item.content.length <= (item.role === "user" ? 2000 : 6000));
}

export function chatContext(history) {
  const context = [];
  let length = 0;
  for (let i = history.length - 1; i >= 0 && context.length < MAX_CONTEXT; i--) {
    const item = history[i];
    if (length + item.content.length > MAX_CONTEXT_CHARS) break;
    context.unshift({ role: item.role, content: item.content });
    length += item.content.length;
  }
  if (context[0]?.role === "assistant") context.shift();
  return context;
}
