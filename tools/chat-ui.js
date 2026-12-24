import { chatContext, MAX_HISTORY, validHistory } from "./chat-core.js";
import { message } from "./i18n.js";

const key = "op-muse-chat-v1";
const form = document.querySelector("#chat-form");
const log = document.querySelector("#chat-log");
const announcement = document.querySelector("#chat-announcement");
const status = document.querySelector("#chat-status");
const input = document.querySelector("#chat-input");
const code = document.querySelector("#chat-code");
const send = document.querySelector("#chat-send");
const retry = document.querySelector("#chat-retry");
const removeLast = document.querySelector("#chat-remove-last");
const clear = document.querySelector("#chat-clear");
const download = document.querySelector("#chat-download");
const importButton = document.querySelector("#chat-import-button");
const upload = document.querySelector("#chat-import");
let history = [];
let storedValue = null;
let storageReady = true;
let busy = false;

function show(ru, en) { status.textContent = message(ru, en); }
function waitingForReply() { return history.at(-1)?.role === "user"; }
function persist(next) {
  if (localStorage.getItem(key) !== storedValue) throw new Error("History changed in another tab");
  const value = JSON.stringify(next);
  localStorage.setItem(key, value);
  storedValue = value;
}

function render() {
  log.replaceChildren();
  for (const item of history) {
    const bubble = document.createElement("div");
    bubble.className = `chat-message ${item.role}`;
    const author = document.createElement("strong");
    author.textContent = item.role === "user" ? message("Вы", "You") : "Muse ✦";
    const text = document.createElement("span");
    text.dataset.i18nSkip = "";
    text.textContent = item.content;
    bubble.append(author, text);
    log.append(bubble);
  }
  log.scrollTop = log.scrollHeight;
  const pending = waitingForReply();
  retry.hidden = removeLast.hidden = !pending;
  send.disabled = busy || !storageReady || pending;
  input.disabled = busy || !storageReady || pending;
  retry.disabled = removeLast.disabled = busy || !storageReady;
  code.disabled = busy;
  clear.disabled = importButton.disabled = busy;
}

try {
  storedValue = localStorage.getItem(key);
  if (storedValue !== null) {
    const saved = JSON.parse(storedValue);
    if (!validHistory(saved)) throw new Error("Invalid history");
    history = saved.map(({ role, content }) => ({ role, content }));
  }
} catch {
  storageReady = false;
  show("Не удалось открыть историю. Откройте сохранённую копию, если она у вас есть, или очистите чат после проверки хранилища браузера.", "Could not open the history. Use a backup if you have one, or clear the chat after checking browser storage.");
}
render();

function storageFailure() {
  show("Не удалось сохранить историю или она изменилась в другой вкладке. Скачайте копию и обновите страницу.", "Could not save the history, or it changed in another tab. Download a backup and refresh the page.");
}

async function requestReply() {
  if (busy || !storageReady || !waitingForReply()) return;
  if (!code.value) {
    show("Введите код доступа.", "Enter the access code.");
    code.focus();
    return;
  }
  if (!window.isSecureContext) {
    show("Для безопасной отправки кода откройте сайт через HTTPS.", "Open the site over HTTPS to send the code safely.");
    return;
  }
  busy = true;
  announcement.textContent = "";
  render();
  show("Muse думает…", "Muse is thinking…");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Muse-Code": code.value },
      body: JSON.stringify({ messages: chatContext(history) }),
      cache: "no-store",
      mode: "same-origin",
      redirect: "error",
    });
    const data = await response.json();
    if (!response.ok) {
      if (data.error === "invalid_code") show("Неверный код доступа. Проверьте его и повторите запрос.", "Incorrect access code. Check it and retry.");
      else if (data.error === "chat_not_configured") show("Чат ещё не настроен владельцем сайта.", "The site owner has not configured the chat yet.");
      else show("Не удалось получить ответ. Можно повторить запрос.", "Could not get a reply. You can retry.");
      return;
    }
    if (typeof data.answer !== "string" || !data.answer.trim() || data.answer.length > 6000) throw new Error("Invalid response");
    const next = [...history, { role: "assistant", content: data.answer }];
    history = next;
    announcement.textContent = data.answer;
    try {
      persist(next);
      show("Ответ получен. История сохранена в браузере.", "Reply received. History saved in this browser.");
    } catch { storageFailure(); }
  } catch {
    show("Нет связи или ответ недоступен. Можно повторить запрос.", "The connection or reply is unavailable. You can retry.");
  } finally {
    busy = false;
    render();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (busy || !storageReady || waitingForReply()) return;
  const text = input.value.trim();
  if (!text || text.length > 2000) { show("Введите сообщение до 2000 символов.", "Enter a message of up to 2,000 characters."); return; }
  if (!code.value) { show("Введите код доступа.", "Enter the access code."); code.focus(); return; }
  if (history.length > MAX_HISTORY - 2) {
    show("История заполнена. Скачайте её и очистите чат перед новым сообщением.", "The history is full. Download it and clear the chat before sending another message.");
    return;
  }
  const next = [...history, { role: "user", content: text }];
  try {
    persist(next);
    history = next;
    input.value = "";
    render();
    requestReply();
  } catch { storageFailure(); }
});
retry.addEventListener("click", requestReply);
removeLast.addEventListener("click", () => {
  if (!waitingForReply()) return;
  const next = history.slice(0, -1);
  try {
    persist(next);
    history = next;
    render();
    show("Последнее сообщение удалено.", "Last message removed.");
  } catch { storageFailure(); }
});
clear.addEventListener("click", () => {
  if (!confirm(message("Очистить историю чата в этом браузере?", "Clear the chat history in this browser?"))) return;
  try {
    persist([]);
    history = [];
    storageReady = true;
    render();
    show("История удалена из этого браузера.", "History cleared from this browser.");
  } catch { storageFailure(); }
});
download.addEventListener("click", () => {
  try {
    const file = new Blob([JSON.stringify({ version: 1, messages: history }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "op-muse-chat.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    show("Копия чата скачивается. Берегите её: она содержит переписку.", "Chat backup downloading. Keep it private: it contains the conversation.");
  } catch { show("Не удалось скачать чат.", "Could not download the chat."); }
});
importButton.addEventListener("click", () => upload.click());
upload.addEventListener("change", async () => {
  const file = upload.files[0];
  upload.value = "";
  if (!file) return;
  if (file.size > 2_000_000) { show("Файл копии слишком большой.", "The backup file is too large."); return; }
  if (history.length && !confirm(message("Заменить текущую историю содержимым копии?", "Replace the current history with this backup?"))) return;
  busy = true;
  render();
  try {
    const backup = JSON.parse(await file.text());
    if (backup?.version !== 1 || !validHistory(backup.messages)) throw new Error("Invalid backup");
    const next = backup.messages.map(({ role, content }) => ({ role, content }));
    persist(next);
    history = next;
    storageReady = true;
    render();
    show("Копия чата открыта.", "Chat backup opened.");
  } catch {
    show("Не удалось открыть копию. Проверьте файл и хранилище браузера.", "Could not open the backup. Check the file and browser storage.");
  } finally { busy = false; render(); }
});
window.addEventListener("storage", (event) => {
  if ((event.key === key || event.key === null) && event.newValue !== storedValue) storageFailure();
});
document.addEventListener("languagechange:app", render);
