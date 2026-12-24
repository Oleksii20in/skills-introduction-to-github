import { BUILT_IN_TOOLS, validateTool, renderTool } from "./core.js";
import { initLanguage, localize, message } from "./i18n.js";
import { openView } from "./navigation.js";

initLanguage();

const $ = (selector) => document.querySelector(selector);
const storageKey = "ii-bot-custom-tools-v1";
const status = $("#tool-status");
const translationStatus = $("#translation-status");
const runForm = $("#tool-run");
let customTools = [];
let selectedTool = null;
let storageReadable = true;

function showStatus(element, text) { element.textContent = text; }
function loadTools() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length > 50) throw new Error("invalid storage");
    return parsed.map(validateTool);
  } catch {
    storageReadable = false;
    showStatus(status, message("Не удалось прочитать сохранённые инструменты. Проверьте доступ к хранилищу браузера.", "Could not read saved tools. Check browser storage access."));
    return [];
  }
}
function persist(tools) {
  if (!storageReadable) throw new Error(message("Сохранение недоступно: сначала восстановите доступ к хранилищу браузера.", "Saving is unavailable: restore browser storage access first."));
  try { localStorage.setItem(storageKey, JSON.stringify(tools)); }
  catch { throw new Error(message("Не удалось сохранить инструменты в браузере.", "Could not save tools in this browser.")); }
}
function preparePrompt(text, mode) {
  if (text.length > 400) throw new Error(message("Описание длиннее 400 символов. Сократите текст.", "The description exceeds 400 characters. Shorten it."));
  const prompt = $("#prompt");
  prompt.value = text;
  prompt.dispatchEvent(new Event("input", { bubbles: true }));
  if (mode) document.querySelector(`[data-world="${mode}"]`).click();
  else openView("create");
  prompt.focus({ preventScroll: true });
}
function openTool(tool) {
  selectedTool = tool;
  const builtIn = BUILT_IN_TOOLS.includes(tool);
  $("#tool-run-title").textContent = builtIn ? localize(tool.name) : tool.name;
  const fields = $("#tool-fields");
  fields.replaceChildren();
  tool.fields.forEach((name) => {
    const label = document.createElement("label");
    label.textContent = builtIn ? localize(name) : name;
    const input = document.createElement("input");
    input.required = true;
    input.maxLength = 400;
    label.append(input);
    fields.append(label);
  });
  runForm.hidden = false;
  fields.querySelector("input").focus();
}
function renderList() {
  const list = $("#tool-list");
  list.replaceChildren();
  [...BUILT_IN_TOOLS, ...customTools].forEach((tool, index) => {
    const item = document.createElement("div");
    item.className = "tool-item";
    const name = document.createElement("span");
    name.textContent = index < BUILT_IN_TOOLS.length ? localize(tool.name) : tool.name;
    const actions = document.createElement("div");
    const use = document.createElement("button");
    use.type = "button";
    use.className = "button alt small";
    use.textContent = message("Открыть", "Open");
    use.addEventListener("click", () => openTool(tool));
    actions.append(use);
    if (index >= BUILT_IN_TOOLS.length) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button alt small";
      remove.textContent = message("Удалить", "Delete");
      remove.setAttribute("aria-label", `${remove.textContent}: ${tool.name}`);
      remove.addEventListener("click", () => {
        const remaining = customTools.filter((_, i) => i !== index - BUILT_IN_TOOLS.length);
        try {
          persist(remaining);
          customTools = remaining;
          if (selectedTool === tool) { selectedTool = null; runForm.hidden = true; }
          renderList();
          showStatus(status, message("Инструмент удалён.", "Tool deleted."));
        } catch (error) { showStatus(status, error.message); }
      });
      actions.append(remove);
    }
    item.append(name, actions);
    list.append(item);
  });
}

customTools = loadTools();
renderList();
document.addEventListener("languagechange:app", () => {
  renderList();
  if (selectedTool && !runForm.hidden) {
    const builtIn = BUILT_IN_TOOLS.includes(selectedTool);
    $("#tool-run-title").textContent = builtIn ? localize(selectedTool.name) : selectedTool.name;
    [...$("#tool-fields").querySelectorAll("label")].forEach((label, index) => {
      label.firstChild.textContent = builtIn ? localize(selectedTool.fields[index]) : selectedTool.fields[index];
    });
  }
});
$("#tool-builder").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  try {
    if (customTools.length >= 50) throw new Error(message("Можно сохранить не более 50 инструментов.", "You can save up to 50 tools."));
    const tool = validateTool({ name: data.get("name"), mode: data.get("mode"), fields: data.get("fields").split(","), template: data.get("template") });
    if ([...BUILT_IN_TOOLS, ...customTools].some((item) => item.name.toLowerCase() === tool.name.toLowerCase())) {
      throw new Error(message("Инструмент с таким названием уже существует.", "A tool with this name already exists."));
    }
    persist([...customTools, tool]);
    customTools.push(tool);
    form.reset();
    renderList();
    showStatus(status, message("Инструмент сохранён в этом браузере.", "Tool saved in this browser."));
  } catch (error) { showStatus(status, localize(error.message)); }
});
runForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const tool = BUILT_IN_TOOLS.includes(selectedTool) ? { ...selectedTool, template: localize(selectedTool.template) } : selectedTool;
    const result = renderTool(tool, [...$("#tool-fields").querySelectorAll("input")].map((input) => input.value));
    preparePrompt(result, selectedTool.mode);
    showStatus(status, message("Описание подготовлено. Генерацию запустите отдельно.", "Description ready. Start generation separately."));
  } catch (error) { showStatus(status, localize(error.message)); }
});

const translateForm = $("#translate-form");
const result = $("#translation-result");
function clearTranslation() { result.value = ""; showStatus(translationStatus, ""); }
translateForm.elements.text.addEventListener("input", clearTranslation);
translateForm.elements.target.addEventListener("change", clearTranslation);
$("#translate-from-prompt").addEventListener("click", () => { translateForm.elements.text.value = $("#prompt").value; clearTranslation(); });
$("#translation-apply").addEventListener("click", () => {
  try {
    if (!result.value.trim()) throw new Error(message("Сначала переведите текст.", "Translate some text first."));
    preparePrompt(result.value.trim());
    showStatus(translationStatus, message("Перевод добавлен в мастерскую.", "Translation added to the studio."));
  } catch (error) { showStatus(translationStatus, error.message); }
});
translateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = translateForm.querySelector('[type="submit"]');
  const text = translateForm.elements.text.value.trim();
  if (!text) { showStatus(translationStatus, message("Введите текст.", "Enter text.")); return; }
  button.disabled = true;
  translateForm.elements.text.readOnly = true;
  translateForm.elements.target.disabled = true;
  $("#translation-apply").disabled = true;
  $("#translate-from-prompt").disabled = true;
  result.value = "";
  showStatus(translationStatus, message("Переводим…", "Translating…"));
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target: translateForm.elements.target.value }),
    });
    const data = await response.json();
    if (!response.ok || typeof data.translation !== "string" || !data.translation.trim()) {
      throw new Error(data.error || message("Не удалось перевести текст.", "Translation failed."));
    }
    result.value = data.translation;
    showStatus(translationStatus, message("Перевод готов.", "Translation ready."));
  } catch (error) { showStatus(translationStatus, localize(error.message) || message("Нет связи с переводчиком.", "Cannot reach the translator.")); }
  finally {
    button.disabled = false;
    translateForm.elements.text.readOnly = false;
    translateForm.elements.target.disabled = false;
    $("#translation-apply").disabled = false;
    $("#translate-from-prompt").disabled = false;
  }
});
