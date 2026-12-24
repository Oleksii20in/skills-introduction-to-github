import { message } from "./i18n.js";

const form = document.querySelector("#compare-form");
const results = document.querySelector("#compare-results");
const status = document.querySelector("#compare-status");
const first = form.elements.first;
const second = form.elements.second;
const models = [...document.querySelectorAll(".model")];
let comparing = false;

for (const model of models) {
  for (const select of [first, second]) {
    const option = document.createElement("option");
    option.value = model.dataset.model;
    option.textContent = model.dataset.label;
    select.append(option);
  }
}
second.selectedIndex = 1;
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
  if (first.value === second.value) {
    status.textContent = message("Выберите две разные модели.", "Choose two different models.");
    return;
  }
  const selectedStyle = document.querySelector("#styles [aria-pressed='true']").dataset.style;
  const selectedWorld = document.querySelector("[data-world][aria-pressed='true']").dataset.world;
  const selections = [first, second].map((select) => ({
    model: select.value, label: select.selectedOptions[0].textContent,
  }));
  comparing = true;
  const controls = [...form.querySelectorAll("input,textarea,select,button")];
  controls.forEach((element) => { element.disabled = true; });
  results.replaceChildren();
  status.textContent = message("Запущены два отдельных запроса…", "Two separate requests are in progress…");

  try {
    await Promise.all(selections.map(async ({ model, label }) => {
      const card = document.createElement("article");
      card.className = "compare-result";
      const heading = document.createElement("strong");
      heading.textContent = label;
      const state = document.createElement("p");
      state.textContent = message("Создаём изображение…", "Generating image…");
      card.append(heading, state);
      results.append(card);
      let response, data;
      try {
        response = await fetch("/api/generate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, model, style: selectedStyle, mode: selectedWorld }),
        });
        data = await response.json();
      } catch {
        state.textContent = message("Нет связи с сервером.", "Could not reach the server.");
        return;
      }
      if (!response.ok || !data.image) {
        state.textContent = data.error || message("Не удалось создать изображение.", "Could not create an image.");
        return;
      }
      const image = document.createElement("img");
      image.src = data.image;
      image.alt = prompt;
      state.replaceWith(image);
      document.dispatchEvent(new CustomEvent("workshop:created", {
        detail: { image: data.image, prompt, model, label, style: selectedStyle, world: selectedWorld, createdAt: Date.now() },
      }));
    }));
    status.textContent = message("Сравнение завершено. Успешные результаты сохраняются в галерее.", "Comparison finished. Successful results are saved to the gallery.");
  } finally {
    controls.forEach((element) => { element.disabled = false; });
    comparing = false;
  }
});
