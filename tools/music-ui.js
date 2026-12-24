import { message } from "./i18n.js";

const toggle = document.querySelector("#sound-toggle");
const panel = document.querySelector("#music-panel");
const form = document.querySelector("#music-search");
const query = document.querySelector("#music-query");
const status = document.querySelector("#music-status");
const results = document.querySelector("#music-results");
const player = document.querySelector("#music-player");
const stop = document.querySelector("#music-stop");
const localFile = document.querySelector("#local-media-file");
const localStatus = document.querySelector("#local-media-status");
const audio = document.querySelector("#local-audio");
const video = document.querySelector("#local-video");
let localUrl;
let controller;

function stopMusic() {
  player.replaceChildren();
  for (const media of [audio, video]) {
    media.pause();
    media.removeAttribute("src");
    media.load();
    media.hidden = true;
  }
  if (localUrl) URL.revokeObjectURL(localUrl);
  localUrl = undefined;
  localFile.value = "";
  localStatus.textContent = "";
  stop.hidden = true;
}

localFile.addEventListener("change", () => {
  const file = localFile.files[0];
  if (!file) return;
  if (!file.size || (!file.type.startsWith("audio/") && !file.type.startsWith("video/"))) {
    localFile.value = "";
    localStatus.textContent = message("Выберите непустой аудио- или видеофайл.", "Choose a non-empty audio or video file.");
    return;
  }
  stopMusic();
  try {
    localUrl = URL.createObjectURL(file);
    const media = file.type.startsWith("video/") ? video : audio;
    media.src = localUrl;
    media.hidden = false;
    stop.hidden = false;
    localStatus.textContent = message("Файл готов. Нажмите воспроизведение.", "File ready. Press play.");
  } catch {
    stopMusic();
    localStatus.textContent = message("Не удалось открыть файл на устройстве.", "Could not open the file on this device.");
  }
});
for (const media of [audio, video]) {
  media.addEventListener("play", () => {
    player.replaceChildren();
    (media === audio ? video : audio).pause();
    document.dispatchEvent(new Event("music:play"));
  });
  media.addEventListener("error", () => {
    if (media.getAttribute("src")) localStatus.textContent = message("Браузер не смог воспроизвести этот файл или формат.", "The browser could not play this file or format.");
  });
}
window.addEventListener("pagehide", stopMusic);

toggle.addEventListener("click", () => {
  panel.hidden = !panel.hidden;
  toggle.setAttribute("aria-expanded", String(!panel.hidden));
  if (!panel.hidden) query.focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !panel.hidden) {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
});
stop.addEventListener("click", stopMusic);
document.querySelector("#ambient-toggle").addEventListener("click", (event) => {
  if (event.currentTarget.getAttribute("aria-pressed") === "true") stopMusic();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const search = query.value.trim();
  if (search.length < 2 || search.length > 100) {
    status.textContent = message("Введите от 2 до 100 символов.", "Enter 2 to 100 characters.");
    return;
  }
  controller?.abort();
  const current = new AbortController();
  controller = current;
  results.replaceChildren();
  status.textContent = message("Ищем музыку…", "Searching for music…");
  try {
    const response = await fetch(`/api/music?q=${encodeURIComponent(search)}`, { signal: current.signal });
    const data = await response.json();
    if (controller !== current) return;
    if (!response.ok) {
      status.textContent = data.error === "not_configured"
        ? message("Поиск SoundCloud ещё не настроен владельцем сайта.", "SoundCloud search has not been configured by the site owner.")
        : message("Поиск SoundCloud временно недоступен. Попробуйте позже.", "SoundCloud search is temporarily unavailable. Try again later.");
      return;
    }
    if (!Array.isArray(data.tracks)) throw new Error("Invalid search response");
    if (!data.tracks.length) {
      status.textContent = message("Ничего не найдено.", "No tracks found.");
      return;
    }
    status.textContent = message("Выберите трек для прослушивания.", "Select a track to listen.");
    for (const track of data.tracks) {
      if (typeof track.title !== "string" || typeof track.artist !== "string" || typeof track.url !== "string") continue;
      let url;
      try { url = new URL(track.url); } catch { continue; }
      if (url.protocol !== "https:" || url.hostname !== "soundcloud.com" || url.port || url.username || url.password) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "music-result";
      const title = document.createElement("strong");
      title.dataset.i18nSkip = "";
      title.textContent = track.title;
      const artist = document.createElement("small");
      artist.dataset.i18nSkip = "";
      artist.textContent = track.artist;
      button.append(title, artist);
      button.addEventListener("click", () => {
        stopMusic();
        document.dispatchEvent(new Event("music:play"));
        const embed = new URL("https://w.soundcloud.com/player/");
        embed.searchParams.set("url", url.href);
        embed.searchParams.set("auto_play", "true");
        const frame = document.createElement("iframe");
        frame.title = message("Плеер SoundCloud", "SoundCloud player");
        frame.allow = "autoplay";
        frame.src = embed.href;
        player.replaceChildren(frame);
        stop.hidden = false;
      });
      const link = document.createElement("a");
      link.className = "music-track-link";
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const logo = document.createElement("span");
      logo.className = "soundcloud-logo";
      const icon = document.createElement("img");
      icon.src = "/images/soundcloud.svg";
      icon.alt = "";
      logo.append(icon);
      const label = document.createElement("span");
      label.textContent = message("Открыть в SoundCloud", "Open on SoundCloud");
      link.append(logo, label);
      results.append(button, link);
    }
    if (!results.children.length) status.textContent = message("Нет доступных треков.", "No playable tracks found.");
  } catch (error) {
    if (error.name !== "AbortError" && controller === current) {
      status.textContent = message("Поиск SoundCloud временно недоступен. Попробуйте позже.", "SoundCloud search is temporarily unavailable. Try again later.");
    }
  }
});
