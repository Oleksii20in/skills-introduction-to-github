let language = "ru";
export function message(ru, en) { return language === "en" ? en : ru; }

const translations = new Map(Object.entries({
  "Проверка ядра…": "Checking engine…", "Студия готова": "Studio ready", "ИИ-ядро онлайн": "AI engine online", "Демо-режим": "Demo mode",
  "Миров": "Worlds", "Избранное": "Favorites", "Лучший стиль": "Top style", "Кино": "Cinema",
  "Создай": "Create", "свой мир": "your world", "Опишите сцену словами — шесть лучших моделей генерации превратят её в изображение за несколько секунд.": "Describe a scene and six image models can bring it to life in seconds.",
  "Войти в мастерскую": "Enter studio", "Выбрать модель": "Choose a model", "Визуальные идеи": "Visual ideas", "Сторителлинг": "Storytelling", "Генеративные миры": "Generative worlds", "Креативный движок": "Creative engine",
  "Мир ИИ": "AI world", "Манга студия": "Manga studio", "Мастерская мерча": "Merch studio", "Вызов дня": "Daily challenge", "Принять вызов": "Accept challenge",
  "Выбери": "Choose", "модель": "a model", "Каждая модель видит мир по-своему. Нажмите на карточку — и она станет вашим кистью.": "Each model sees the world differently. Select a card to make it your brush.",
  "Точное следование описанию": "Precise prompt following", "Фотореализм и детали": "Photorealism and detail", "Кинематографичные кадры": "Cinematic scenes", "Яркие сцены и цвет": "Vivid scenes and color", "Иллюстрация и стиль": "Illustration and style", "Смелые образы": "Bold imagery",
  "Мастерская": "Studio", "Мастерская мира": "World studio", "Опишите мир одним абзацем: кто, где, какой свет и настроение.": "Describe your world: who, where, lighting and mood.",
  "Опишите героев, действие и эмоции кадра — полученная страница разложится на панели.": "Describe characters, action and emotion to create a page of panels.",
  "Опишите принт, цвет и предмет: футболка, худи, плакат или сумка.": "Describe the print, colors and product: T-shirt, hoodie, poster or bag.",
  "Ваше описание": "Your description", "Космический сад": "Space garden", "Неоновый город": "Neon city", "Робот в лесу": "Robot in the forest", "Подводная библиотека": "Underwater library",
  "Пустая голова? Пусть случай решит.": "Out of ideas? Leave it to chance.", "🎲 Подбросить идею": "🎲 Suggest an idea",
  "Герой": "Character", "Место": "Place", "Свет": "Light", "Настроение": "Mood", "Рецепт сильной сцены": "Recipe for a strong scene", "Добавь детали, чтобы оживить идею": "Add details to bring your idea to life",
  "Добавь героя, место, свет или настроение": "Add a character, place, light or mood", "Уже есть зацепка — добавь пару деталей": "A good start — add a few details", "Отличный набросок, уточни свет или атмосферу": "Great start — refine the light or atmosphere", "Сцена почти готова — добавь настроение": "Almost ready — add a mood", "Отличный рецепт сцены ✨": "A great scene recipe ✨",
  "Стиль": "Style", "Фото": "Photo", "Аниме": "Anime", "Акварель": "Watercolor", "Неон": "Neon", "Пластилин": "Clay",
  "Модель:": "Model:", "Ctrl + Enter — создать": "Ctrl + Enter — create", "Создать сцену": "Create scene", "Создать страницу манги": "Create manga page", "Создать макет мерча": "Create merch mockup",
  "Здесь появится": "Your new world", "ваш новый мир": "will appear here",
  "Мастерская инструментов": "Tool workshop", "Создавайте шаблоны, переводите идеи и переносите их в мастерскую без автоматической генерации.": "Create templates, translate ideas and send them to the studio without starting generation.",
  "Инструменты": "Tools", "Выберите готовый инструмент или создайте свой. Ваши инструменты хранятся только в этом браузере.": "Choose a ready-made tool or create your own. Your tools are stored only in this browser.",
  "Подготовить описание": "Prepare description", "Создать свой инструмент": "Create your own tool", "Название": "Name", "Поля через запятую": "Fields separated by commas", "Шаблон": "Template",
  "Номера в фигурных скобках соответствуют полям по порядку. Используйте каждое поле.": "Numbers in braces correspond to the fields in order. Use every field.",
  "Сохранить инструмент": "Save tool", "Манга": "Manga", "Мерч": "Merch",
  "Переводчик": "Translator", "Текст отправляется в AI Gateway для перевода; запрос может быть платным. Не отправляйте секреты или личные данные.": "Text is sent to AI Gateway for translation; requests may incur charges. Do not send secrets or personal data.",
  "Текст": "Text", "Перевести на": "Translate into", "Перевести": "Translate", "Взять описание": "Use description", "Перевод": "Translation", "В мастерскую": "Send to studio",
  "Город ИИ": "AI city", "Жители вселенной подскажут, как сделать описание сильнее. Совет можно сразу добавить в промпт.": "The city's residents can help improve your description. Add their advice directly to your prompt.",
  "Луна": "Luna", "Атмосфера": "Atmosphere", "Мечтательная художница настроения.": "A dreamy artist of mood.", "Макс": "Max", "Концепт-дизайн": "Concept design", "Превращает фантазию в план.": "Turns fantasy into a plan.",
  "Пиксель": "Pixel", "Визуальный стиль": "Visual style", "Смотрит на мир цветом.": "Sees the world in color.", "Байт": "Byte", "Техно-мудрец": "Tech sage", "Объясняет магию интернета.": "Explains the magic of the internet.",
  "Кира": "Kira", "Манга-директор": "Manga director", "Раскладывает сцену по панелям.": "Breaks the scene into panels.", "Вектор": "Vector", "Дизайнер мерча": "Merch designer", "Адаптирует арт под товар.": "Adapts art for products.",
  "Выбери жителя вселенной, чтобы услышать совет.": "Choose a resident to hear their advice.", "Добавить в описание": "Add to description", "Твоя": "Your", "коллекция": "collection", "Недавние": "Recent", "Очистить": "Clear",
  "Главная": "Home", "Модели": "Models", "Создать": "Create", "Город": "City", "O.p · ИИ БОТ №1 · ТВОРЧЕСКАЯ ВСЕЛЕННАЯ": "O.p · AI BOT №1 · CREATIVE UNIVERSE",
  "Герой, место, настроение": "Character, place, mood", "Герой {1} в месте {2}, настроение {3}": "Character {1} in {2}, mood {3}",
  "O.p — ИИ БОТ №1, на главную": "O.p — AI BOT №1, home", "Творческая сессия": "Creative session", "Мастерские вселенной": "Creative studios", "Модели генерации": "Image models", "Готовые идеи": "Ready-made ideas", "Состав идеи": "Idea ingredients", "Коллекция": "Collection", "Разделы": "Sections",
  "Включить фоновую мелодию": "Turn on background music", "Выключить фоновую мелодию": "Turn off background music", "Фоновая мелодия": "Background music",
  "Цвет настроения": "Color mood", "Космос": "Cosmic", "Розовый закат": "Pink sunset", "Океан": "Ocean", "Добавить палитру к описанию": "Add a palette to the description",
  "Добавить цвет к идее": "Add color to your idea", "Сон": "Dream", "Закат": "Sunset",
  "Не удалось загрузить цвет настроения": "Could not load the color mood",
  "Цвет выбран, но не удалось сохранить его в браузере": "Color selected, but could not be saved in this browser",
  "Не хватает места: сократите описание перед добавлением палитры": "Not enough space: shorten the description before adding a palette",
  "Палитра добавлена в описание": "Palette added to the description",
  "Персонаж": "Character", "Страница манги": "Manga page", "Принт для мерча": "Merch print", "Мир": "World", "Событие": "Event", "Эмоция": "Emotion", "Предмет": "Product", "Принт": "Print", "Цвета": "Colors",
  "Укажите название до 60 символов.": "Enter a name of up to 60 characters.",
  "Выберите мастерскую.": "Choose a studio.",
  "Добавьте от 1 до 4 названий полей (до 40 символов каждое).": "Add 1 to 4 field names (up to 40 characters each).",
  "Названия полей должны отличаться.": "Field names must be distinct.",
  "Шаблон должен содержать от 1 до 400 символов.": "The template must contain 1 to 400 characters.",
  "Используйте каждое поле в шаблоне: {1}, {2} и так далее; лишние скобки недопустимы.": "Use each field in the template: {1}, {2} and so on; extra braces are not allowed.",
  "Заполните все поля инструмента.": "Fill in all tool fields.",
  "Описание длиннее 400 символов. Сократите текст полей или шаблон.": "The description exceeds 400 characters. Shorten the fields or template.",
  "Описание должно содержать хотя бы 3 символа.": "The description must contain at least 3 characters.",
}));
export function localize(text) { return language === "en" ? translations.get(text) || text : text; }

const records = new WeakMap();
const skip = "script,style,#history-list,#favorite-list,#canvas,#tool-list,#tool-fields,#tool-run-title";
function translated(text) {
  const trimmed = text.trim();
  const replacement = translations.get(trimmed);
  return replacement ? text.replace(trimmed, replacement) : null;
}
function visit(root) {
  if (root.nodeType === Node.ELEMENT_NODE && root.matches(skip)) return;
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement?.closest(skip)) return;
    const saved = records.get(root);
    if (language === "ru") {
      if (saved && root.data === saved.english) root.data = saved.original;
      records.delete(root);
    } else {
      if (saved && root.data === saved.english) return;
      const english = translated(root.data);
      if (english) { records.set(root, { original: root.data, english }); root.data = english; }
    }
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  for (const attr of ["placeholder", "aria-label", "title"]) {
    const current = root.getAttribute(attr);
    if (!current) continue;
    const key = `${attr.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())}Original`;
    if (language === "en") {
      const english = translated(current);
      if (english) { root.dataset[key] = current; root.setAttribute(attr, english); }
    } else if (root.dataset[key]) {
      root.setAttribute(attr, root.dataset[key]);
      delete root.dataset[key];
    }
  }
  root.childNodes.forEach(visit);
}

export function initLanguage() {
  const button = document.querySelector("#language-toggle");
  button.addEventListener("click", () => {
    language = language === "ru" ? "en" : "ru";
    document.documentElement.lang = language;
    button.textContent = language === "en" ? "RU" : "EN";
    button.setAttribute("aria-label", language === "en" ? "Switch interface to Russian" : "Switch interface to English");
    visit(document.body);
    document.dispatchEvent(new Event("languagechange:app"));
  });
  const observer = new MutationObserver((changes) => {
    if (language !== "en") return;
    for (const change of changes) {
      if (change.type === "characterData") visit(change.target);
      else if (change.type === "childList") change.addedNodes.forEach(visit);
    }
  });
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
}
