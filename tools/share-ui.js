import { watermarkedImage, downloadArtwork } from "./artwork.js";
import { message } from "./i18n.js";

const section = document.querySelector("#share");
const preview = document.querySelector("#share-preview");
const prompt = document.querySelector("#share-prompt");
const status = document.querySelector("#share-status");
const download = document.querySelector("#share-download");
const share = document.querySelector("#share-send");
let selection = 0;
let prepared = null;

document.addEventListener("workshop:share-image", async (event) => {
  const current = ++selection;
  const item = event.detail;
  prepared = null;
  download.disabled = true;
  share.disabled = true;
  preview.src = item.image;
  preview.alt = item.prompt;
  prompt.textContent = item.prompt;
  document.querySelector("#share-empty").hidden = true;
  document.querySelector("#share-content").hidden = false;
  section.scrollIntoView({ behavior: "smooth" });
  status.textContent = message("Готовим изображение с логотипом…", "Preparing your image with the logo…");
  try {
    const file = await watermarkedImage(item.image);
    if (selection !== current) return;
    prepared = { file, prompt: item.prompt };
    download.disabled = false;
    share.disabled = false;
    status.textContent = message("Оригинал сохранён без изменений.", "The original remains unchanged.");
  } catch {
    if (selection !== current) return;
    status.textContent = message("Не удалось добавить логотип. Проверьте изображение и память браузера.", "Could not add the logo. Check the image and browser memory.");
  }
});

download.addEventListener("click", () => {
  if (!prepared) return;
  try {
    downloadArtwork(prepared.file);
    status.textContent = message("Скачивание началось.", "Download started.");
  } catch {
    status.textContent = message("Не удалось скачать изображение.", "Could not download the image.");
  }
});

share.addEventListener("click", async () => {
  if (!prepared) return;
  const current = selection;
  const data = { files: [prepared.file], title: "O.p Studio", text: prepared.prompt };
  try {
    if (!navigator.share || !navigator.canShare || !navigator.canShare(data)) {
      status.textContent = message("Ваш браузер не поддерживает отправку изображения. Скачайте его и поделитесь вручную.", "Your browser cannot share this image. Download it and share it manually.");
      return;
    }
    status.textContent = message("Открываем меню отправки…", "Opening the sharing menu…");
    await navigator.share(data);
    if (selection === current) status.textContent = message("Изображение передано для отправки.", "Image handed off for sharing.");
  } catch (error) {
    if (selection !== current) return;
    if (error.name === "AbortError") {
      status.textContent = message("Отправка отменена.", "Sharing cancelled.");
    } else {
      status.textContent = message("Не удалось поделиться изображением. Попробуйте скачать его.", "Could not share the image. Try downloading it.");
    }
  }
});
