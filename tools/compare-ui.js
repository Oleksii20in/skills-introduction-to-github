import { localize, message } from "./i18n.js";

const form = document.querySelector("#compare-form");
const results = document.querySelector("#compare-results");
const status = document.querySelector("#compare-status");
const model = document.querySelector(".model");
let comparing = false;

document.querySelector("#compare-from-prompt").addEventListener("click", () => {
  form.elements.prompt.value = document.querySelector("#prompt").value;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (comparing) return;
  const prompt = form.elements.prompt.value.trim();
  if (prompt.length < 3) {
    status.textContent = message("Опишите сцену хотя бы парой слов.", "Describe the scene in a few words.");
    return;
  }
  const selectedStyle = document.querySelector("#styles [aria-pressed='true']").dataset.style;
  const selectedWorld = document.querySelector("[data-world][aria-pressed='true']").dataset.world;
  const selections = [1, 2];
  comparing = true;
  const controls = [...form.querySelectorAll("input,textarea,select,button")];
  controls.forEach((element) => { element.disabled = true; });
  results.replaceChildren();
  status.textContent = message("Запущены два отдельных запроса…", "Two separate requests are in progress…");

  try {
    await Promise.all(selections.map(async (number) => {
      const card = document.createElement("article");
      card.className = "compare-result";
      const heading = document.createElement("strong");
      heading.textContent = message(`Вариант ${number}`, `Version ${number}`);
      const state = document.createElement("p");
      state.textContent = message("Создаём изображение…", "Generating image…");
      card.append(heading, state);
      results.append(card);
      let response, data;
      try {
        response = await fetch("/api/generate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, model: model.dataset.model, style: selectedStyle, mode: selectedWorld }),
        });
        data = await response.json();
      } catch {
        state.textContent = message("Нет связи с сервером.", "Could not reach the server.");
        return;
      }
      if (!response.ok || !data.image) {
        state.textContent = data.error ? localize(data.error) : message("Не удалось создать изображение.", "Could not create an image.");
        return;
      }
      const image = document.createElement("img");
      image.src = data.image;
      image.alt = prompt;
      const frame = document.createElement("div");
      frame.className = "art-frame";
      const mark = document.createElement("span");
      mark.className = "op-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "O.p";
      frame.append(image, mark);
      state.replaceWith(frame);
      document.dispatchEvent(new CustomEvent("workshop:created", {
        detail: { image: data.image, prompt, model: model.dataset.model, label: model.dataset.label, style: selectedStyle, world: selectedWorld, createdAt: Date.now() },
      }));
    }));
    status.textContent = message("Сравнение завершено. Успешные результаты сохраняются в галерее.", "Comparison finished. Successful results are saved to the gallery.");
  } finally {
    controls.forEach((element) => { element.disabled = false; });
    comparing = false;
  }
});
