import { saveImage } from "./gallery.js";
import { message } from "./i18n.js";

const section = document.querySelector("#cutout");
const upload = document.querySelector("#cutout-file");
const tolerance = document.querySelector("#cutout-tolerance");
const preview = document.querySelector("#cutout-preview");
const previewWrap = document.querySelector("#cutout-preview-wrap");
const status = document.querySelector("#cutout-status");
const run = document.querySelector("#cutout-run");
const add = document.querySelector("#cutout-add");
const save = document.querySelector("#cutout-save");
let selection = 0;
let worker = null;
let original = null;
let result = null;

function show(ru, en) { status.textContent = message(ru, en); }
function stopWorker() {
  worker?.terminate();
  worker = null;
}
function clearResult() {
  result = null;
  add.disabled = true;
  save.disabled = true;
}
function beginSelection() {
  const current = ++selection;
  stopWorker();
  original = null;
  clearResult();
  run.disabled = true;
  previewWrap.hidden = true;
  show("Открываем изображение…", "Opening image…");
  return current;
}
function decode(source) {
  if (typeof source !== "string" || !/^data:image\/(?:png|jpeg|webp);base64,/i.test(source)) return Promise.reject(new Error("Unsupported image"));
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Cannot decode image"));
    image.src = source;
  });
}
async function selectImage(source, name, current) {
  try {
    const image = await decode(source);
    if (selection !== current) return;
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Invalid dimensions");
    original = { image, source, name };
    preview.src = source;
    preview.alt = name;
    previewWrap.hidden = false;
    run.disabled = false;
    show("Изображение готово. Настройте допуск и нажмите предпросмотр.", "Image ready. Set the tolerance and choose Preview.");
  } catch {
    if (selection === current) show("Не удалось открыть изображение. Проверьте файл и память браузера.", "Could not open the image. Check the file and browser memory.");
  }
}
upload.addEventListener("change", async () => {
  const file = upload.files[0];
  upload.value = "";
  if (!file) return;
  const current = beginSelection();
  if (!file.size || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    show("Выберите непустое изображение PNG, JPEG или WebP.", "Choose a non-empty PNG, JPEG, or WebP image.");
    return;
  }
  try {
    const source = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error("Cannot read file"));
      reader.onabort = () => reject(new Error("File read cancelled"));
      reader.readAsDataURL(file);
    });
    await selectImage(source, file.name, current);
  } catch {
    if (selection === current) show("Не удалось прочитать файл.", "Could not read the file.");
  }
});
document.addEventListener("workshop:cutout-image", (event) => {
  section.scrollIntoView({ behavior: "smooth" });
  const current = beginSelection();
  selectImage(event.detail.image, event.detail.prompt, current);
});
tolerance.addEventListener("input", () => {
  stopWorker();
  clearResult();
  if (original) {
    preview.src = original.source;
    run.disabled = false;
    show("Нажмите предпросмотр, чтобы применить новый допуск.", "Choose Preview to apply the new tolerance.");
  }
});
run.addEventListener("click", () => {
  if (!original) return;
  stopWorker();
  clearResult();
  run.disabled = true;
  show("Удаляем фон на устройстве…", "Removing the background on your device…");
  let canvas;
  try {
    const factor = Math.min(1, 2048 / Math.max(original.image.naturalWidth, original.image.naturalHeight));
    const width = Math.max(1, Math.round(original.image.naturalWidth * factor));
    const height = Math.max(1, Math.round(original.image.naturalHeight * factor));
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(original.image, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);
    const current = selection;
    const task = new Worker("/tools/cutout-worker.js", { type: "module" });
    worker = task;
    task.onmessage = ({ data }) => {
      if (worker !== task || selection !== current) return;
      try {
        if (data.error === "transparent_corner") {
          show("Верхний левый угол уже прозрачный. Выберите изображение с однотонным фоном.", "The upper-left corner is already transparent. Choose an image with a solid background.");
        } else if (data.error) {
          show("Не удалось удалить фон. Попробуйте другое изображение.", "Could not remove the background. Try another image.");
        } else if (data.removed === width * height) {
          show("Удалено всё изображение. Попробуйте уменьшить допуск или выберите другое изображение.", "The entire image was removed. Try a lower tolerance or another image.");
        } else {
          ctx.putImageData(new ImageData(new Uint8ClampedArray(data.buffer), width, height), 0, 0);
          result = canvas.toDataURL("image/png");
          preview.src = result;
          add.disabled = false;
          save.disabled = false;
          show("Проверьте результат перед сохранением. Оригинал не изменён.", "Check the result before saving. The original is unchanged.");
        }
      } catch {
        show("Не удалось подготовить результат. Проверьте память браузера.", "Could not prepare the result. Check browser memory.");
      } finally {
        canvas.width = canvas.height = 0;
        stopWorker();
        run.disabled = false;
      }
    };
    task.onerror = () => {
      if (worker !== task) return;
      canvas.width = canvas.height = 0;
      stopWorker();
      run.disabled = false;
      show("Не удалось обработать изображение. Проверьте память браузера.", "Could not process the image. Check browser memory.");
    };
    task.postMessage({ buffer: pixels.data.buffer, width, height, tolerance: Number(tolerance.value) }, [pixels.data.buffer]);
  } catch {
    if (canvas) canvas.width = canvas.height = 0;
    stopWorker();
    run.disabled = false;
    show("Не удалось запустить обработку. Проверьте поддержку браузера и память.", "Could not start processing. Check browser support and memory.");
  }
});
add.addEventListener("click", () => {
  if (!result || !original) return;
  document.dispatchEvent(new CustomEvent("workshop:composer-add", { detail: { image: result, prompt: original.name } }));
});
save.addEventListener("click", async () => {
  if (!result || !original) return;
  const image = result;
  const name = original.name;
  const current = selection;
  save.disabled = true;
  try {
    await saveImage({ image, prompt: name, label: "Cutout", model: "gpt-image", style: "photo", world: "world", createdAt: Date.now() });
    document.dispatchEvent(new Event("workshop:gallery-refresh"));
    if (selection === current && result === image) show("Деталь сохранена в галерее; оригинал не изменён.", "Part saved to the gallery; the original is unchanged.");
  } catch {
    if (selection === current && result === image) show("Не удалось сохранить деталь. Проверьте хранилище браузера.", "Could not save the part. Check browser storage.");
  } finally { if (selection === current) save.disabled = !result; }
});
