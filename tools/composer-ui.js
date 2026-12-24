import { fitPart, containsPoint, moveLayer, drawLayers } from "./composer-core.js";
import { deleteProject, listProjects, loadProject, saveProject } from "./composer-store.js";
import { saveImage } from "./gallery.js";
import { downloadArtwork, watermarkedImage } from "./artwork.js";
import { message } from "./i18n.js";

const section = document.querySelector("#composer");
const canvas = document.querySelector("#composer-canvas");
const ctx = canvas.getContext("2d");
const list = document.querySelector("#composer-layers");
const status = document.querySelector("#composer-status");
const edit = document.querySelector("#composer-edit");
const scaleInput = document.querySelector("#composer-scale");
const rotationInput = document.querySelector("#composer-rotation");
const brightnessInput = document.querySelector("#composer-brightness");
const swatches = document.querySelector("#composer-swatches");
const supportsBrightness = "filter" in ctx;
const upload = document.querySelector("#composer-upload");
const saveButton = document.querySelector("#composer-save-project");
const loadButton = document.querySelector("#composer-load-project");
const deleteButton = document.querySelector("#composer-delete-project");
const projectName = document.querySelector("#composer-project-name");
const projectList = document.querySelector("#composer-project-list");
let layers = [];
let selected = null;
let nextId = 1;
let revision = 0;
let savedRevision = 0;
let currentProjectKey = null;
let importEpoch = 0;
let drag = null;

function show(ru, en) { status.textContent = message(ru, en); }
function selectedLayer() { return layers.find((layer) => layer.id === selected); }
function changed() { revision++; }
function projectBusy(value) { saveButton.disabled = loadButton.disabled = deleteButton.disabled = value; }
async function refreshProjects(selectedKey = projectList.value) {
  const keys = await listProjects();
  projectList.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = message("Выберите проект", "Select a project");
  projectList.append(placeholder);
  for (const key of keys.sort()) {
    const option = document.createElement("option");
    option.value = key;
    option.dataset.i18nSkip = "";
    option.textContent = key === "current" ? message("Ранее сохранённый проект", "Previously saved project") : key.slice("project:".length);
    projectList.append(option);
  }
  projectList.value = keys.includes(selectedKey) ? selectedKey : "";
}
projectList.addEventListener("change", () => {
  if (projectList.value.startsWith("project:")) projectName.value = projectList.value.slice("project:".length);
});

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawLayers(ctx, layers);
  const layer = selectedLayer();
  if (!layer) return;
  ctx.save();
  ctx.translate(layer.x, layer.y);
  ctx.rotate(layer.rotation * Math.PI / 180);
  ctx.strokeStyle = "#79ead7";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(-layer.width * layer.scale / 2, -layer.height * layer.scale / 2,
    layer.width * layer.scale, layer.height * layer.scale);
  ctx.restore();
}

function refresh() {
  const active = selectedLayer();
  swatches.replaceChildren();
  document.querySelector("#composer-mark").hidden = !layers.length;
  edit.disabled = !active;
  if (active) {
    scaleInput.value = String(Math.round(active.scale * 100));
    rotationInput.value = String(active.rotation);
    brightnessInput.value = String(active.brightness ?? 100);
  }
  brightnessInput.disabled = !supportsBrightness;
  document.querySelector("#composer-brightness-unavailable").hidden = supportsBrightness;
  list.replaceChildren();
  for (const layer of [...layers].reverse()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "composer-layer";
    button.dataset.i18nSkip = "";
    button.textContent = layer.name;
    button.setAttribute("aria-pressed", String(layer.id === selected));
    button.addEventListener("click", () => { selected = layer.id; refresh(); });
    list.append(button);
  }
  draw();
}

function decode(source) {
  if (typeof source !== "string" || !/^data:image\/(?:png|jpeg|webp);base64,/i.test(source)) {
    return Promise.reject(new Error("Unsupported image"));
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Cannot decode image"));
    image.src = source;
  });
}

async function addPart(source, name, epoch = importEpoch) {
  const image = await decode(source);
  if (epoch !== importEpoch) throw new Error("Import cancelled");
  const dimensions = fitPart(image.naturalWidth, image.naturalHeight);
  const offset = (layers.length % 5) * 24;
  const layer = { id: nextId++, name, source, image, ...dimensions, x: 512 + offset, y: 512 + offset, scale: 1, rotation: 0, brightness: 100 };
  layers.push(layer);
  selected = layer.id;
  changed();
  refresh();
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Cannot read file"));
    reader.onabort = () => reject(new Error("File read cancelled"));
    reader.readAsDataURL(file);
  });
}

upload.addEventListener("change", async () => {
  const files = [...upload.files];
  upload.value = "";
  const epoch = importEpoch;
  let added = 0;
  for (const file of files) {
    if (epoch !== importEpoch) {
      show("Добавление отменено из-за смены проекта.", "Adding parts was cancelled because the project changed.");
      return;
    }
    if (!file.size || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      show("Добавлены не все файлы. Выберите непустые PNG, JPEG или WebP.", "Not all files were added. Choose non-empty PNG, JPEG, or WebP images.");
      return;
    }
    try {
      await addPart(await readFile(file), file.name, epoch);
      added++;
    } catch {
      show("Добавлены не все файлы. Проверьте файл и память браузера.", "Not all files were added. Check the file and browser memory.");
      return;
    }
  }
  if (added) show("Детали добавлены.", "Parts added.");
});

document.addEventListener("workshop:composer-add", async (event) => {
  section.scrollIntoView({ behavior: "smooth" });
  show("Добавляем деталь…", "Adding part…");
  try {
    await addPart(event.detail.image, event.detail.prompt);
    show("Деталь добавлена.", "Part added.");
  } catch {
    show("Не удалось добавить деталь. Проверьте изображение и память браузера.", "Could not add the part. Check the image and browser memory.");
  }
});

for (const button of document.querySelectorAll("[data-shape]")) {
  button.addEventListener("click", async () => {
    const shape = button.dataset.shape;
    const picture = document.createElement("canvas");
    picture.width = picture.height = 256;
    const pen = picture.getContext("2d");
    pen.fillStyle = document.querySelector("#composer-color").value;
    pen.beginPath();
    if (shape === "circle") pen.arc(128, 128, 112, 0, Math.PI * 2);
    if (shape === "square") pen.rect(16, 16, 224, 224);
    if (shape === "star") {
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        const radius = i % 2 ? 48 : 112;
        const x = 128 + radius * Math.cos(angle), y = 128 + radius * Math.sin(angle);
        if (i === 0) pen.moveTo(x, y); else pen.lineTo(x, y);
      }
      pen.closePath();
    }
    pen.fill();
    try {
      const names = { circle: ["Круг", "Circle"], square: ["Квадрат", "Square"], star: ["Звезда", "Star"] };
      await addPart(picture.toDataURL("image/png"), message(...names[shape]));
      show("Деталь добавлена.", "Part added.");
    } catch {
      show("Не удалось добавить фигуру.", "Could not add the shape.");
    }
  });
}

function point(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
}
function positionLayer(layer, x, y) {
  layer.x = Math.max(0, Math.min(canvas.width, x));
  layer.y = Math.max(0, Math.min(canvas.height, y));
}
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  const position = point(event);
  const hit = [...layers].reverse().find((layer) => containsPoint(layer, position.x, position.y));
  selected = hit?.id ?? null;
  refresh();
  if (!hit) return;
  drag = { id: hit.id, pointer: event.pointerId, x: position.x - hit.x, y: position.y - hit.y };
  canvas.setPointerCapture(event.pointerId);
  canvas.focus();
});
canvas.addEventListener("pointermove", (event) => {
  if (!drag || drag.pointer !== event.pointerId) return;
  const layer = layers.find((item) => item.id === drag.id);
  if (!layer) return;
  const position = point(event);
  positionLayer(layer, position.x - drag.x, position.y - drag.y);
  changed();
  draw();
});
function endDrag(event) { if (drag?.pointer === event.pointerId) drag = null; }
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);
canvas.addEventListener("lostpointercapture", endDrag);

function move(dx, dy) {
  const layer = selectedLayer();
  if (!layer) return;
  positionLayer(layer, layer.x + dx, layer.y + dy);
  changed();
  draw();
}
const moves = { up: [0, -10], down: [0, 10], left: [-10, 0], right: [10, 0] };
for (const button of document.querySelectorAll("[data-move]")) {
  button.addEventListener("click", () => move(...moves[button.dataset.move]));
}
canvas.addEventListener("keydown", (event) => {
  const key = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[event.key];
  if (!key || !selectedLayer()) return;
  event.preventDefault();
  move(...moves[key]);
});
scaleInput.addEventListener("input", () => {
  const layer = selectedLayer();
  if (!layer) return;
  layer.scale = Number(scaleInput.value) / 100;
  changed();
  draw();
});
rotationInput.addEventListener("input", () => {
  const layer = selectedLayer();
  if (!layer) return;
  layer.rotation = Number(rotationInput.value);
  changed();
  draw();
});
brightnessInput.addEventListener("input", () => {
  const layer = selectedLayer();
  if (!layer || !supportsBrightness) return;
  layer.brightness = Number(brightnessInput.value);
  changed();
  draw();
});
document.querySelector("#composer-center").addEventListener("click", () => {
  const layer = selectedLayer();
  if (!layer) return;
  positionLayer(layer, canvas.width / 2, canvas.height / 2);
  changed();
  draw();
});
document.querySelector("#composer-snap").addEventListener("click", () => {
  const layer = selectedLayer();
  if (!layer) return;
  positionLayer(layer, Math.round(layer.x / 64) * 64, Math.round(layer.y / 64) * 64);
  changed();
  draw();
});
document.querySelector("#composer-palette").addEventListener("click", () => {
  const layer = selectedLayer();
  if (!layer) return;
  try {
    const sample = document.createElement("canvas");
    sample.width = sample.height = 32;
    const sampleContext = sample.getContext("2d", { willReadFrequently: true });
    if (!sampleContext) throw new Error("Canvas unavailable");
    sampleContext.drawImage(layer.image, 0, 0, 32, 32);
    const data = sampleContext.getImageData(0, 0, 32, 32).data;
    const counts = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const color = [data[i], data[i + 1], data[i + 2]].map((value) => Math.min(255, Math.round(value / 32) * 32));
      const hex = `#${color.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
      counts.set(hex, (counts.get(hex) || 0) + 1);
    }
    swatches.replaceChildren();
    for (const [hex] of [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "composer-swatch";
      button.style.background = hex;
      button.setAttribute("aria-label", message("Выбрать цвет ", "Choose color ") + hex);
      button.title = hex;
      button.addEventListener("click", () => {
        document.querySelector("#composer-color").value = hex;
        show("Цвет выбран для новых фигур.", "Color selected for new shapes.");
      });
      swatches.append(button);
    }
    if (swatches.children.length) show("Выберите цвет для новых фигур.", "Choose a color for new shapes.");
    else show("Не удалось подобрать цвета из прозрачной детали.", "Could not suggest colors from a transparent part.");
  } catch {
    show("Не удалось подобрать цвета детали.", "Could not suggest colors for this part.");
  }
});
for (const [id, direction] of [["#composer-up", 1], ["#composer-down", -1]]) {
  document.querySelector(id).addEventListener("click", () => {
    if (moveLayer(layers, layers.findIndex((layer) => layer.id === selected), direction)) changed();
    refresh();
  });
}
document.querySelector("#composer-duplicate").addEventListener("click", () => {
  const layer = selectedLayer();
  if (!layer) return;
  const copy = { ...layer, id: nextId++ };
  positionLayer(copy, layer.x + 24, layer.y + 24);
  layers.splice(layers.indexOf(layer) + 1, 0, copy);
  selected = copy.id;
  changed();
  refresh();
});
document.querySelector("#composer-remove").addEventListener("click", () => {
  const index = layers.findIndex((layer) => layer.id === selected);
  if (index < 0) return;
  layers.splice(index, 1);
  selected = layers[Math.min(index, layers.length - 1)]?.id ?? null;
  changed();
  refresh();
});
document.querySelector("#composer-clear").addEventListener("click", () => {
  if (layers.length && !confirm(message("Начать новый проект? Несохранённые изменения будут потеряны.", "Start a new project? Unsaved changes will be lost."))) return;
  importEpoch++;
  layers = [];
  selected = null;
  drag = null;
  currentProjectKey = null;
  projectName.value = "";
  projectList.value = "";
  changed();
  refresh();
  show("Начат новый проект. Сохранённый проект не удалён.", "New project started. Your saved project was not deleted.");
});

saveButton.addEventListener("click", async () => {
  if (!layers.length) { show("Сначала добавьте детали.", "Add some parts first."); return; }
  const name = projectName.value.trim();
  if (!name || name.length > 60) { show("Укажите название проекта до 60 символов.", "Enter a project name of up to 60 characters."); return; }
  const key = `project:${name}`;
  projectBusy(true);
  try {
    const existing = await listProjects();
    if (existing.includes(key) && !confirm(message("Заменить сохранённый проект с таким названием?", "Replace the saved project with this name?"))) return;
    const savedRevisionAtStart = revision;
    const snapshot = layers.map(({ name, source, x, y, width, height, scale, rotation, brightness }) => ({ name, source, x, y, width, height, scale, rotation, brightness }));
    await saveProject({ version: 1, layers: snapshot }, key, existing.includes(key));
    currentProjectKey = key;
    savedRevision = savedRevisionAtStart;
    try {
      await refreshProjects(key);
      if (revision === savedRevisionAtStart) show("Проект сохранён в этом браузере.", "Project saved in this browser.");
      else show("Проект сохранён, но после сохранения появились новые изменения.", "Project saved, but there are newer unsaved changes.");
    } catch { show("Проект сохранён, но не удалось обновить список проектов.", "The project was saved, but the project list could not be refreshed."); }
  } catch {
    show("Не удалось сохранить проект. Проверьте доступ и место в хранилище браузера.", "Could not save the project. Check browser storage access and space.");
  } finally { projectBusy(false); }
});

function validPart(part) {
  return part && typeof part.name === "string" && typeof part.source === "string" &&
    ["x", "y", "width", "height", "scale", "rotation"].every((key) => Number.isFinite(part[key])) &&
    part.width > 0 && part.height > 0 && part.scale >= 0.1 && part.scale <= 3 && part.rotation >= -180 && part.rotation <= 180 &&
    (part.brightness === undefined || (Number.isFinite(part.brightness) && part.brightness >= 50 && part.brightness <= 150));
}
loadButton.addEventListener("click", async () => {
  const key = projectList.value;
  if (!key) { show("Сначала выберите сохранённый проект.", "Choose a saved project first."); return; }
  if (layers.length && !confirm(message("Открыть сохранённый проект? Несохранённые изменения будут потеряны.", "Open the saved project? Unsaved changes will be lost."))) return;
  importEpoch++;
  const started = revision;
  projectBusy(true);
  try {
    const saved = await loadProject(key);
    if (!saved) { show("Сохранённого проекта пока нет.", "There is no saved project yet."); return; }
    if (saved.version !== 1 || !Array.isArray(saved.layers) || !saved.layers.every(validPart)) throw new Error("Invalid project");
    if (!supportsBrightness && saved.layers.some((part) => (part.brightness ?? 100) !== 100)) throw new Error("Brightness unsupported");
    const restored = [];
    for (const part of saved.layers) restored.push({ ...part, image: await decode(part.source), id: nextId++ });
    if (revision !== started) {
      show("Проект изменился во время загрузки. Попробуйте снова.", "The project changed while loading. Try again.");
      return;
    }
    layers = restored;
    selected = layers.at(-1)?.id ?? null;
    drag = null;
    changed();
    savedRevision = revision;
    currentProjectKey = key;
    refresh();
    show("Проект открыт.", "Project opened.");
  } catch (error) {
    if (error.message === "Brightness unsupported") show("Этот проект использует яркость, которую не поддерживает браузер.", "This project uses brightness that this browser does not support.");
    else show("Не удалось открыть проект. Проверьте данные и хранилище браузера.", "Could not open the project. Check the data and browser storage.");
  } finally { projectBusy(false); }
});
deleteButton.addEventListener("click", async () => {
  const key = projectList.value;
  if (!key) { show("Сначала выберите сохранённый проект.", "Choose a saved project first."); return; }
  if (!confirm(message("Удалить выбранный сохранённый проект? Текущая работа на холсте останется.", "Delete the selected saved project? The current canvas will remain."))) return;
  projectBusy(true);
  try {
    await deleteProject(key);
    if (currentProjectKey === key) { currentProjectKey = null; savedRevision = -1; }
    try {
      await refreshProjects("");
      show("Сохранённый проект удалён. Работа на холсте не изменена.", "Saved project deleted. The canvas is unchanged.");
    } catch { show("Проект удалён, но не удалось обновить список проектов.", "The project was deleted, but the project list could not be refreshed."); }
  } catch {
    show("Не удалось удалить сохранённый проект.", "Could not delete the saved project.");
  } finally { projectBusy(false); }
});

function composition() {
  if (!layers.length) throw new Error("Empty composition");
  const output = document.createElement("canvas");
  output.width = canvas.width;
  output.height = canvas.height;
  try {
    const outputContext = output.getContext("2d");
    if (!outputContext) throw new Error("Canvas unavailable");
    drawLayers(outputContext, layers);
    return output.toDataURL("image/png");
  } finally {
    output.width = output.height = 0;
  }
}
document.querySelector("#composer-save-image").addEventListener("click", async (event) => {
  if (!layers.length) { show("Сначала добавьте детали.", "Add some parts first."); return; }
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const image = composition();
    await saveImage({ image, prompt: message("Композиция 2D", "2D composition"), label: "2D Builder", model: "gpt-image", style: "photo", world: "world", createdAt: Date.now() });
    document.dispatchEvent(new Event("workshop:gallery-refresh"));
    show("Композиция сохранена в галерее. Слои сохраняются отдельно как проект.", "Composition saved to the gallery. Save layers separately as a project.");
  } catch {
    show("Не удалось сохранить композицию. Проверьте память и хранилище браузера.", "Could not save the composition. Check browser memory and storage.");
  } finally { button.disabled = false; }
});
document.querySelector("#composer-download").addEventListener("click", async (event) => {
  if (!layers.length) { show("Сначала добавьте детали.", "Add some parts first."); return; }
  const button = event.currentTarget;
  button.disabled = true;
  try {
    downloadArtwork(await watermarkedImage(composition()));
    show("Скачивание началось.", "Download started.");
  } catch {
    show("Не удалось скачать композицию с логотипом.", "Could not download the composition with the logo.");
  } finally { button.disabled = false; }
});
document.querySelector("#composer-share").addEventListener("click", () => {
  if (!layers.length) { show("Сначала добавьте детали.", "Add some parts first."); return; }
  try {
    document.dispatchEvent(new CustomEvent("workshop:share-image", { detail: { image: composition(), prompt: message("Композиция 2D", "2D composition") } }));
  } catch {
    show("Не удалось подготовить композицию.", "Could not prepare the composition.");
  }
});
document.addEventListener("languagechange:app", () => {
  refresh();
  refreshProjects().catch(() => show("Не удалось открыть список проектов.", "Could not open the project list."));
});
window.addEventListener("beforeunload", (event) => {
  if (layers.length && revision !== savedRevision) event.preventDefault();
});
refresh();
refreshProjects().catch(() => show("Не удалось открыть список проектов. Проверьте хранилище браузера.", "Could not open the project list. Check browser storage."));
