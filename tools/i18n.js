let language = "en";
try {
  const savedLanguage = localStorage.getItem("ii-bot-language");
  if (savedLanguage === "ru" || savedLanguage === "en") language = savedLanguage;
} catch {}
export function message(ru, en) {
  if (typeof ru === "string" && typeof en === "string") {
    translations.set(ru, en);
    reverseTranslations.set(en, ru);
  }
  return language === "en" ? en : ru;
}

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
  "Главная": "Home", "Модели": "Models", "Создать": "Create", "Сборка": "Build", "Галерея": "Gallery", "Чат": "Chat", "Ещё": "More", "Другие разделы": "More sections", "Сравнить": "Compare", "Коллекция": "Collection", "O.p API · ТВОРЧЕСКАЯ ВСЕЛЕННАЯ": "O.p API · CREATIVE UNIVERSE",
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
  "Студия": "Studio", "Работ": "Creations", "ТВОЙ ТВОРЧЕСКИЙ ПОМОЩНИК": "YOUR CREATIVE COMPANION",
  "Твоя творческая помощница": "Your creative companion",
  "Идеи и палитры": "Ideas and palettes",
  "🎲 Творческая рулетка": "🎲 Creative roulette", "Крутить": "Spin",
  "Использовать идею ↗": "Use this idea ↗",
  "Место для твоей идеи": "A space for your idea",
  "Опиши её — и O.p Muse создаст изображение.": "Describe it and O.p Muse will create an image.",
  "Музыка": "Music", "Открыть музыку": "Open music", "Поиск музыки SoundCloud": "Search SoundCloud music",
  "Музыка и видео с устройства": "Music and video from your device",
  "Файл остаётся на устройстве. Поддерживаемые форматы зависят от браузера.": "The file stays on your device. Supported formats depend on your browser.",
  "Поделиться": "Share", "Отправьте работу с логотипом O.p или скачайте её.": "Share your work with the O.p logo or download it.",
  "Выберите «Поделиться» на работе в студии или галерее.": "Choose Share on a work in the studio or gallery.",
  "Создаётся PNG-копия с логотипом; оригинал не изменяется.": "A PNG copy with the logo is created; the original is unchanged.",
  "Отправить": "Share", "Скачать": "Download",
  "Конструктор 2D": "2D builder", "Конструктор": "Builder",
  "Чат с Muse ✦": "Chat with Muse ✦", "Чат ✦": "Chat ✦", "Твоя творческая спутница для идей и вопросов.": "Your creative companion for ideas and questions.",
  "Последние сообщения отправляются в AI Gateway для ответа и могут расходовать кредиты. Не отправляйте секреты или личные данные. Чат не запускает инструменты автоматически.": "Recent messages are sent to AI Gateway for a response and may use credits. Do not send secrets or personal data. The chat does not run tools automatically.",
  "История хранится в этом браузере и может быть удалена вместе с его данными. Скачанная копия содержит переписку; код доступа в неё не входит.": "History is stored in this browser and may be deleted with its data. A downloaded copy contains the conversation, but not the access code.",
  "Код доступа отправляется только серверу сайта и не сохраняется в истории чата.": "The access code is sent only to the site server and is not saved in chat history.",
  "История чата": "Chat history", "Секретный код доступа": "Secret access code", "Сообщение": "Message", "Поделись идеей с Muse…": "Share an idea with Muse…",
  "Отправить сообщение": "Send message", "Повторить запрос": "Retry request", "Удалить последнее сообщение": "Remove last message",
  "Скачать чат": "Download chat", "Открыть копию": "Open a backup", "Очистить чат": "Clear chat",
  "Вырезать деталь ✦": "Cut out a part ✦", "Деталь ✦": "Cutout ✦", "Вырезать": "Cut out",
  "Освободите предмет от простого однотонного фона.": "Separate an object from a simple solid background.",
  "Выбрать изображение": "Choose an image",
  "Можно также выбрать «Вырезать» в галерее. Обработка выполняется на устройстве; оригинал не изменяется.": "You can also choose Cut out in the gallery. Processing happens on your device; the original is unchanged.",
  "Инструмент удаляет цвет верхнего левого угла с краёв изображения. Лучше всего работает с однотонным фоном; сложные фоны могут потребовать другой программы. Большие изображения уменьшаются до 2048 пикселей по длинной стороне.": "The tool removes the upper-left corner color from the image edges. It works best with solid backgrounds; complex backgrounds may require another program. Large images are reduced to 2048 pixels on their longest side.",
  "Допуск цвета": "Color tolerance", "Предпросмотр": "Preview",
  "Соберите новую работу из изображений и фигур, как из деталей.": "Build a new creation from images and shapes.",
  "Холст конструктора. Перетаскивайте выбранную деталь или используйте стрелки клавиатуры.": "Builder canvas. Drag a selected part or use the arrow keys.",
  "Библиотека деталей": "Parts library",
  "Добавьте изображение с устройства или выберите «В конструктор» в галерее. Прозрачный PNG поможет соединять детали без фона.": "Add an image from your device or choose Add to builder in the gallery. Transparent PNGs help combine parts without backgrounds.",
  "Добавить изображения": "Add images", "Цвет фигуры": "Shape color", "Круг": "Circle", "Квадрат": "Square", "Звезда": "Star",
  "Слои": "Layers", "Выберите слой в списке или на холсте. Верхний слой показан первым.": "Select a layer in the list or on the canvas. The top layer appears first.",
  "Выбранная деталь": "Selected part", "Размер": "Size", "Поворот": "Rotation", "Выше": "Forward", "Ниже": "Backward", "Дублировать": "Duplicate", "Удалить": "Delete",
  "Яркость": "Brightness", "По центру": "Center", "К сетке": "Snap to grid", "Подобрать цвета": "Suggest colors", "Подобранные цвета": "Suggested colors",
  "Яркость недоступна в этом браузере.": "Brightness is not available in this browser.",
  "Передвинуть вверх": "Move up", "Передвинуть вниз": "Move down", "Передвинуть влево": "Move left", "Передвинуть вправо": "Move right",
  "Сохранить проект": "Save project", "Открыть проект": "Open project", "Новый проект": "New project", "В галерею": "Save to gallery",
  "Название проекта": "Project name", "Например: Космический сад": "For example: Space garden", "Сохранённые проекты": "Saved projects", "Выберите проект": "Select a project", "Удалить проект": "Delete project",
  "Проекты сохраняются по названию в этом браузере; автосохранения нет. Скачивание и отправка создают PNG с логотипом O.p.": "Projects are saved by name in this browser; there is no autosave. Downloading and sharing create a PNG with the O.p logo.",
  "Сохранение проекта заменяет предыдущий сохранённый проект; автосохранения нет. Проект и изображения остаются в этом браузере. Скачивание и отправка создают PNG с логотипом O.p.": "Saving a project replaces the previously saved project; there is no autosave. Projects and images stay in this browser. Downloading and sharing create a PNG with the O.p logo.",
  "Исполнитель или название": "Artist or track title", "Найти": "Search",
  "Запрос и воспроизведение используют SoundCloud. Некоторые треки могут быть недоступны.": "Search and playback use SoundCloud. Some tracks may be unavailable.",
  "Остановить музыку": "Stop music", "Музыка от": "Music by",
  "Например: одинокий космический сад на Луне, биолюминесцентные цветы, туман, розовый рассвет…": "For example: a lonely space garden on the moon, bioluminescent flowers, mist, a pink dawn…",
  "Например: милая лисичка на крыше города, крупный план, сюжетная развилка, четвертая панель с сюрпризом": "For example: a cute fox on a city rooftop, close-up, a story twist, and a surprise in the fourth panel",
  "Например: чёрная футболка с неоновым драконом, космический розово-синий принт": "For example: a black T-shirt with a neon dragon and a pink and blue cosmic print",
  "Космический сад на Луне с розовыми биолюминесцентными цветами на рассвете": "A space garden on the moon with pink bioluminescent flowers at dawn",
  "Неоновый город будущего в дождь, отражения в лужах, летающие трамваи": "A futuristic neon city in the rain, reflections in puddles, flying trams",
  "Древний лес, маленький робот-садовник и золотые лучи света сквозь туман": "An ancient forest, a little robot gardener and golden rays of light through the mist",
  "Подводная библиотека, книги-медузы и мягкий бирюзовый свет": "An underwater library, jellyfish books and soft turquoise light",
  "палитра: лавандовый, розовый и жемчужный": "palette: lavender, pink and pearl",
  "палитра: бирюзовый, глубокий синий и серебристый": "palette: turquoise, deep blue and silver",
  "палитра: персиковый, золотой и малиновый": "palette: peach, gold and raspberry",
  "Фантастический мир без обычного неба, гигантская плавающая луна и один маленький охранник": "A fantastical world without an ordinary sky, a giant floating moon and one tiny guardian",
  "Город будущего в 6 утра, когда все экраны погасли и проснулся только один робот": "A futuristic city at 6 a.m., when all the screens are dark and only one robot is awake",
  "Библиотека внутри гигантского дерева, медузообразные книги и мягкий бирюзовый свет": "A library inside a giant tree, jellyfish-like books and soft turquoise light",
  "Одинокий сад на Марсе после дождя, розовые цветы и отражение далёкой Земли": "A lonely garden on Mars after rain, pink flowers and the reflection of distant Earth",
  "Подводный поезд в неоновой глубине, пассажир с акварельным зонтиком": "An underwater train in neon depths, a passenger with a watercolor umbrella",
  "Древняя мастерская роботов на облаках, золотая пыль и закат": "An ancient robot workshop in the clouds, golden dust and sunset",
  "Этот мир уже в избранном": "This creation is already in favorites",
  "Мир сохранён в избранное": "Creation added to favorites",
  "Не удалось сохранить избранное": "Could not save to favorites",
  "Не удалось удалить из избранного": "Could not remove from favorites", "Удалено из избранного": "Removed from favorites",
  "Избранных миров пока нет": "No favorites yet", "Нажмите ★ в мастерской после создания сцены.": "Press ★ in the studio after creating a scene.",
  "Пока нет созданных миров": "No creations yet", "Первый результат появится здесь.": "Your first result will appear here.",
  "Повторить": "Repeat", "Удалить": "Delete", "Удалить из избранного": "Remove from favorites",
  "Полноэкранный режим · Esc для выхода": "Full screen · Esc to exit",
  "Рисуем мир…": "Creating your image…", "F · экран": "F · full screen", "★ · избранное": "★ · favorites",
  "Добавить в избранное": "Add to favorites", "Полноэкранный просмотр": "Full screen", "Скачать": "Download", "Копировать": "Copy", "Скопировать описание": "Copy description", "Поделиться": "Share", "Поделиться сценой": "Share scene",
  "Описание скопировано": "Description copied", "Не удалось скопировать": "Could not copy", "Описание скопировано для отправки": "Description copied for sharing",
  "Сначала опишите свой мир": "Describe your idea first",
  "Не удалось связаться с сервером. Проверьте соединение и попробуйте ещё раз.": "Could not reach the server. Check your connection and try again.",
  "Не удалось создать изображение": "Could not create an image",
  "Изображение готово, но историю сохранить не удалось": "Image ready, but history could not be saved",
  "Изображение готово": "Image ready", "Галерея недоступна — скачайте изображение": "Gallery unavailable — download your image",
  "Идея готова — можно изменить её перед генерацией": "Your idea is ready — you can edit it before generating",
  "Не удалось очистить коллекцию": "Could not clear the collection", "История очищена": "History cleared", "Избранное очищено": "Favorites cleared", "Вызов принят": "Challenge accepted",
  "Некорректный запрос": "Invalid request", "Некорректный запрос.": "Invalid request.",
  "Опишите сцену хотя бы парой слов": "Describe the scene in a few words",
  "Эта модель больше недоступна. Обновите страницу для работы с O.p Muse.": "This model is no longer available. Refresh the page to use O.p Muse.",
  "Не удалось обработать исходное изображение. Обновите страницу и выберите PNG, JPEG или WebP.": "Could not process the source image. Refresh the page and choose a PNG, JPEG, or WebP.",
  "Эта модель требует купленных кредитов AI Gateway. Владельцу сайта нужно пополнить баланс Vercel.": "This model requires purchased AI Gateway credits. The site owner needs to add credits in Vercel.",
  "AI Gateway отклонил запрос. Владельцу сайта следует проверить настройки доступа и оплаты в Vercel.": "AI Gateway rejected the request. The site owner should check access and billing settings in Vercel.",
  "Модель сейчас недоступна. Повторите попытку позже.": "The model is currently unavailable. Try again later.",
  "Укажите текст до 2000 символов и язык перевода.": "Enter up to 2,000 characters and choose a translation language.",
  "Переводчик вернул пустой ответ.": "The translator returned an empty response.",
  "Перевод недоступен. Проверьте подключение AI Gateway и повторите попытку.": "Translation is unavailable. Check the AI Gateway connection and try again.",
  "Персонаж: {1}, в мире {2}, настроение: {3}, выразительный образ": "Character: {1}, in {2}, mood: {3}, expressive design",
  "Манга: {1}, {2}, эмоция: {3}, четыре выразительные панели": "Manga: {1}, {2}, emotion: {3}, four expressive panels",
  "{1}, принт: {2}, палитра: {3}, выразительная композиция": "{1}, print: {2}, palette: {3}, expressive composition",
}));
const reverseTranslations = new Map([...translations].map(([ru, en]) => [en, ru]));
export function localize(text) { return language === "en" ? translations.get(text) || text : text; }

const records = new WeakMap();
const skip = "script,style,[data-i18n-skip],#tool-list,#tool-fields,#tool-run-title";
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
      else if (!saved) {
        const english = root.data.trim();
        const russian = reverseTranslations.get(english);
        if (russian) root.data = root.data.replace(english, russian);
      }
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
  function applyLanguage() {
    document.documentElement.lang = language;
    button.textContent = language === "en" ? "RU" : "EN";
    button.setAttribute("aria-label", language === "en" ? "Switch interface to Russian" : "Switch interface to English");
    visit(document.body);
  }
  applyLanguage();
  button.addEventListener("click", () => {
    language = language === "ru" ? "en" : "ru";
    try { localStorage.setItem("ii-bot-language", language); } catch {}
    applyLanguage();
    document.dispatchEvent(new Event("languagechange:app"));
  });
  const observer = new MutationObserver((changes) => {
    if (language !== "en") return;
    for (const change of changes) {
      if (change.type === "characterData") visit(change.target);
      else if (change.type === "childList") change.addedNodes.forEach(visit);
      else if (change.type === "attributes") visit(change.target);
    }
  });
  observer.observe(document.body, { childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"], subtree: true });
}
