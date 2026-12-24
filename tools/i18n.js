let language = "ru";
export function message(ru, en) { return language === "en" ? en : ru; }

const translations = new Map(Object.entries({
  "Проверка ядра…": "Checking engine…", "Студия готова": "Studio ready", "ИИ-ядро онлайн": "AI engine online", "Ошибка генерации": "Generation failed",
  "Миров": "Worlds", "Избранное": "Favorites", "Лучший стиль": "Top style", "Кино": "Cinema",
  "Создай": "Create", "свой мир": "your world", "Опишите идею, выберите модель и создайте свой мир, мангу или дизайн для мерча.": "Describe an idea, choose a model, and create your world, manga, or merchandise design.",
  "Войти в мастерскую": "Enter studio", "Выбрать модель": "Choose a model", "Визуальные идеи": "Visual ideas", "Сторителлинг": "Storytelling", "Генеративные миры": "Generative worlds", "Креативный движок": "Creative engine",
  "Мир ИИ": "AI world", "Манга студия": "Manga studio", "Мастерская мерча": "Merch studio", "Вызов дня": "Daily challenge", "Принять вызов": "Accept challenge",
  "Выбери": "Choose", "модель": "a model", "Каждая модель видит мир по-своему. Выберите ту, которая подходит вашей идее.": "Each model sees the world differently. Choose one that suits your idea.",
  "Генерация может быть платной. Доступность моделей зависит от настроек AI Gateway.": "Generation may incur charges. Model availability depends on AI Gateway settings.",
  "Галерея изображений": "Image gallery", "История описаний": "Prompt history", "Показать ещё": "Show more",
  "Загрузить изображение": "Upload image",
  "PNG, JPEG или WebP до 2,5 МБ. Файл остаётся в браузере до отправки на генерацию.": "PNG, JPEG, or WebP up to 2.5 MB. The file stays in your browser until you submit a generation request.",
  "Сравнить модели": "Compare models", "Одна идея — два разных взгляда.": "One idea, two different perspectives.",
  "Описание": "Description", "Взять описание из мастерской": "Use the studio description",
  "Первая модель": "First model", "Вторая модель": "Second model",
  "Два отдельных запроса, каждый может быть платным. Используются стиль и мастерская, выбранные выше; исходное изображение не используется.": "Two separate requests, each potentially billable, using the style and workshop selected above; the source image is not used.",
  "Создать два варианта": "Create two versions",
  "Изображение и описание будут отправлены в AI Gateway. Результат может отличаться от оригинала.": "The image and description will be sent to AI Gateway. The result may differ from the original.",
  "Предмет для макета": "Mockup product", "Футболка": "T-shirt", "Худи": "Hoodie", "Кружка": "Mug", "Убрать исходное изображение": "Remove source image",
  "Редактирование изображения": "Image editing", "Персонаж как образец": "Character reference", "ИИ-макет мерча": "AI merchandise mockup",
  "Опишите правку: замените фон, удалите объект или улучшите изображение.": "Describe an edit: replace the background, remove an object, or improve the image.",
  "Опишите новую сцену для героя с этого изображения.": "Describe a new scene for the character in this image.",
  "Выберите предмет и опишите желаемый макет.": "Choose a product and describe the desired mockup.",
  "Для работы с исходным изображением выберите GPT Image 2.": "Select GPT Image 2 to use a source image.",
  "Исходное изображение слишком большое: выберите изображение до 2,5 МБ.": "The source image is too large: choose an image up to 2.5 MB.",
  "Добавлено исходное изображение. Опишите, что создать.": "Source image added. Describe what to create.",
  "Новые изображения хранятся в этом браузере. Очистка данных браузера удалит их; скачивайте важные работы отдельно.": "New images are stored in this browser. Clearing browser data deletes them; download important work separately.",
  "Старые записи содержат только описания, а не изображения.": "Older entries contain prompts only, not images.",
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
  "Твоя": "Your", "коллекция": "collection", "Недавние": "Recent", "Очистить": "Clear",
  "Главная": "Home", "Модели": "Models", "Создать": "Create", "Коллекция": "Collection", "O.p API · ТВОРЧЕСКАЯ ВСЕЛЕННАЯ": "O.p API · CREATIVE UNIVERSE",
  "Герой, место, настроение": "Character, place, mood", "Герой {1} в месте {2}, настроение {3}": "Character {1} in {2}, mood {3}",
  "O.p API, на главную": "O.p API, home", "Творческая сессия": "Creative session", "Мастерские вселенной": "Creative studios", "Модели генерации": "Image models", "Готовые идеи": "Ready-made ideas", "Состав идеи": "Idea ingredients", "Коллекция": "Collection", "Разделы": "Sections",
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
  "Опишите идею, а O.p Muse поможет создать мир, мангу или дизайн для мерча.": "Describe an idea and O.p Muse will help create a world, manga, or merchandise design.",
  "Знакомьтесь, Muse": "Meet Muse", "муза": "muse",
  "Одна творческая мастерская для миров, персонажей и идей.": "One creative studio for worlds, characters, and ideas.",
  "На базе GPT Image 2 от OpenAI": "Powered by GPT Image 2 by OpenAI",
  "Генерация может быть платной. Доступность зависит от настроек AI Gateway.": "Generation may incur charges. Availability depends on AI Gateway settings.",
  "Сравнить варианты": "Compare versions", "Два варианта": "Two versions",
  "O.p Muse создаст два варианта одной идеи.": "O.p Muse will create two versions of one idea.",
  "PNG, JPEG или WebP. Оригинал остаётся в браузере; перед отправкой большой файл будет уменьшен.": "PNG, JPEG, or WebP. The original stays in your browser; large files are reduced before sending.",
  "Для отправки изображение уменьшено. Оригинал сохранён в галерее.": "The image was reduced for sending. The original remains in the gallery.",
  "Не удалось подготовить изображение. Проверьте файл и доступную память браузера.": "Could not prepare the image. Check the file and available browser memory.",
  "Не удалось подготовить изображение": "Could not prepare the image",
  "При повторе используется O.p Muse": "Repeating uses O.p Muse",
  "Генерация не удалась. Попробуйте ещё раз.": "Generation failed. Please try again.",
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
