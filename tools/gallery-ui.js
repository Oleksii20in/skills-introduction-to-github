import { deleteImage, listImages, saveImage } from "./gallery.js";
import { message } from "./i18n.js";

const grid = document.querySelector("#gallery-list");
const status = document.querySelector("#gallery-status");
const more = document.querySelector("#gallery-more");
let limit = 8;
let refreshId = 0;

function showStatus(ru, en) { status.textContent = message(ru, en); }

async function refresh() {
  const current = ++refreshId;
  try {
    const result = await listImages(limit);
    if (current !== refreshId) return false;
    grid.replaceChildren();
    for (const item of result.items) {
      const card = document.createElement("article");
      card.className = "gallery-card";
      const image = document.createElement("img");
      image.dataset.i18nSkip = "";
      image.src = item.image;
      image.alt = item.prompt;
      image.loading = "lazy";
      const frame = document.createElement("div");
      frame.className = "art-frame";
      const mark = document.createElement("span");
      mark.className = "op-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "O.p";
      frame.append(image, mark);
      const caption = document.createElement("div");
      caption.className = "gallery-caption";
      const title = document.createElement("strong");
      title.dataset.i18nSkip = "";
      title.textContent = item.prompt;
      const info = document.createElement("small");
      info.textContent = item.label;
      const actions = document.createElement("div");
      actions.className = "card-actions";
      const open = document.createElement("button");
      open.type = "button";
      open.className = "button alt small";
      open.textContent = message("Открыть", "Open");
      open.addEventListener("click", () => document.dispatchEvent(new CustomEvent("workshop:open-image", { detail: item })));
      const share = document.createElement("button");
      share.type = "button";
      share.className = "button alt small";
      share.textContent = message("Поделиться", "Share");
      share.addEventListener("click", () => document.dispatchEvent(new CustomEvent("workshop:share-image", { detail: item })));
      const build = document.createElement("button");
      build.type = "button";
      build.className = "button alt small";
      build.textContent = message("В конструктор", "Add to builder");
      build.addEventListener("click", () => document.dispatchEvent(new CustomEvent("workshop:composer-add", { detail: item })));
      const cutout = document.createElement("button");
      cutout.type = "button";
      cutout.className = "button alt small";
      cutout.textContent = message("Вырезать", "Cut out");
      cutout.addEventListener("click", () => document.dispatchEvent(new CustomEvent("workshop:cutout-image", { detail: item })));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button alt small";
      remove.textContent = message("Удалить", "Delete");
      remove.setAttribute("aria-label", message("Удалить изображение", "Delete image") + ": " + item.prompt);
      remove.addEventListener("click", async () => {
        if (!confirm(message("Удалить изображение из галереи?", "Delete this image from the gallery?"))) return;
        try {
          await deleteImage(item.id);
          if (await refresh()) showStatus("Изображение удалено.", "Image deleted.");
        } catch {
          showStatus("Не удалось удалить изображение.", "Could not delete the image.");
        }
      });
      if (!item.uploaded) actions.append(open);
      actions.append(build, cutout, share, remove);
      const purpose = document.createElement("select");
      purpose.setAttribute("aria-label", message("Как использовать изображение", "How to use the image"));
      for (const [value, ru, en] of [["edit", "Редактировать", "Edit"], ["character", "Создать сцену с персонажем", "Create a character scene"], ["merch", "Примерить на мерч", "Create a merch mockup"]]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = message(ru, en);
        purpose.append(option);
      }
      const use = document.createElement("button");
      use.type = "button";
      use.className = "button alt small";
      use.textContent = message("Использовать", "Use");
      use.addEventListener("click", () => document.dispatchEvent(new CustomEvent("workshop:use-reference", { detail: { item, kind: purpose.value } })));
      caption.append(title, info, purpose, use, actions);
      card.append(frame, caption);
      grid.append(card);
    }
    if (!result.items.length) {
      const empty = document.createElement("p");
      empty.className = "gallery-empty";
      empty.textContent = message("Создайте изображение — оно появится здесь.", "Create an image and it will appear here.");
      grid.append(empty);
    }
    more.hidden = !result.hasMore;
    return true;
  } catch {
    if (current !== refreshId) return false;
    more.hidden = true;
    showStatus("Не удалось открыть галерею. Проверьте доступ к хранилищу браузера.", "Could not open the gallery. Check browser storage access.");
    return false;
  }
}

document.addEventListener("workshop:created", async (event) => {
  try {
    await saveImage(event.detail);
    if (await refresh()) showStatus("Изображение сохранено в галерее этого браузера.", "Image saved to this browser's gallery.");
  } catch {
    showStatus("Не удалось сохранить изображение в галерею. Скачайте его, чтобы не потерять.", "Could not save the image to the gallery. Download it to keep it.");
    document.dispatchEvent(new Event("workshop:gallery-error"));
  }
});
more.addEventListener("click", () => { limit += 8; refresh(); });
document.addEventListener("workshop:gallery-refresh", refresh);
document.addEventListener("languagechange:app", refresh);

const upload = document.querySelector("#gallery-upload");
document.querySelector("#gallery-upload-button").addEventListener("click", () => upload.click());
upload.addEventListener("change", async () => {
  const file = upload.files[0];
  upload.value = "";
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || !file.size) {
    showStatus("Выберите непустое изображение PNG, JPEG или WebP.", "Choose a non-empty PNG, JPEG, or WebP image.");
    return;
  }
  try {
    const image = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    await new Promise((resolve, reject) => {
      const preview = new Image();
      preview.onload = resolve;
      preview.onerror = reject;
      preview.src = image;
    });
    await saveImage({ image, prompt: file.name, label: message("Загруженное изображение", "Uploaded image"), model: "gpt-image", style: "photo", world: "world", uploaded: true, createdAt: Date.now() });
    if (await refresh()) showStatus("Изображение добавлено в галерею.", "Image added to the gallery.");
  } catch {
    showStatus("Не удалось прочитать или сохранить изображение. Проверьте файл и место в браузере.", "Could not read or save the image. Check the file and browser storage.");
  }
});
refresh();
