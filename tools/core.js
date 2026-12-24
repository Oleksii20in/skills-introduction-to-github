export const MAX_PROMPT = 400;
export const MODES = ["world", "manga", "merch"];

export function validateTool(tool) {
  if (!tool || typeof tool !== "object" || typeof tool.name !== "string" ||
      !tool.name.trim() || tool.name.trim().length > 60) throw new Error("Укажите название до 60 символов.");
  if (!MODES.includes(tool.mode)) throw new Error("Выберите мастерскую.");
  if (!Array.isArray(tool.fields) || tool.fields.length < 1 || tool.fields.length > 4 ||
      tool.fields.some((field) => typeof field !== "string" || !field.trim() || field.trim().length > 40)) {
    throw new Error("Добавьте от 1 до 4 названий полей (до 40 символов каждое).");
  }
  if (new Set(tool.fields.map((field) => field.trim().toLowerCase())).size !== tool.fields.length) {
    throw new Error("Названия полей должны отличаться.");
  }
  if (typeof tool.template !== "string" || !tool.template.trim() || tool.template.length > 400) {
    throw new Error("Шаблон должен содержать от 1 до 400 символов.");
  }
  const placeholders = [...tool.template.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1]);
  const remainder = tool.template.replace(/\{[^{}]*\}/g, "");
  if (/[{}]/.test(remainder) || placeholders.some((key) => !/^[1-4]$/.test(key) || Number(key) > tool.fields.length) ||
      tool.fields.some((_, index) => !placeholders.includes(String(index + 1)))) {
    throw new Error("Используйте каждое поле в шаблоне: {1}, {2} и так далее; лишние скобки недопустимы.");
  }
  return {
    name: tool.name.trim(),
    mode: tool.mode,
    fields: tool.fields.map((field) => field.trim()),
    template: tool.template.trim(),
  };
}

export function renderTool(tool, values) {
  const definition = validateTool(tool);
  if (!Array.isArray(values) || values.length !== definition.fields.length ||
      values.some((value) => typeof value !== "string" || !value.trim())) {
    throw new Error("Заполните все поля инструмента.");
  }
  const result = definition.template.replace(/\{([1-4])\}/g, (_, index) => values[Number(index) - 1].trim());
  if (result.length > MAX_PROMPT) throw new Error("Описание длиннее 400 символов. Сократите текст полей или шаблон.");
  if (result.length < 3) throw new Error("Описание должно содержать хотя бы 3 символа.");
  return result;
}

export const BUILT_IN_TOOLS = [
  { name: "Персонаж", mode: "world", fields: ["Герой", "Мир", "Настроение"], template: "Персонаж: {1}, в мире {2}, настроение: {3}, выразительный образ" },
  { name: "Страница манги", mode: "manga", fields: ["Герой", "Событие", "Эмоция"], template: "Манга: {1}, {2}, эмоция: {3}, четыре выразительные панели" },
  { name: "Принт для мерча", mode: "merch", fields: ["Предмет", "Принт", "Цвета"], template: "{1}, принт: {2}, палитра: {3}, выразительная композиция" },
];
