<header>

<!--
  <<< Author notes: Course header >>>
  Include a 1280×640 image, course title in sentence case, and a concise description in emphasis.
  In your repository settings: enable template repository, add your 1280×640 social image, auto delete head branches.
  Add your open source license, GitHub uses MIT license.
-->

# Introduction to GitHub

_Get started using GitHub in less than an hour._

</header>

## Творческие инструменты и переводчик

Нижнее меню показывает один раздел за раз: основные функции доступны сразу, остальные — через «Ещё». Ссылки на разделы и кнопки назад и вперёд браузера сохраняют навигацию; переключение раздела не удаляет текущие данные.

В разделе «Мастерская инструментов» можно выбрать готовый шаблон или создать свой: укажите название, мастерскую, от одного до четырёх полей через запятую и шаблон с `{1}`, `{2}` и т. д. Каждое поле должно использоваться в шаблоне. Инструменты сохраняются только в браузере; очистка данных браузера их удалит. Применение готовит описание, но не запускает генерацию. Описание ограничено 400 символами.

На главной странице можно выбрать цветовое настроение сайта; оно сохраняется в текущем браузере. Творческая рулетка предлагает случайное описание и стиль: сначала их можно посмотреть, затем применить в студии. Она не запускает генерацию и спрашивает подтверждение перед заменой существующего описания. В разделе «Идеи и палитры» доступны готовые идеи и палитры.

Кнопка музыки открывает поиск SoundCloud и встроенный плеер. Поиск передаёт запрос SoundCloud; доступность отдельных треков зависит от сервиса. Для поиска владелец сайта должен установить серверные переменные `SOUNDCLOUD_CLIENT_ID` и `SOUNDCLOUD_CLIENT_SECRET` из приложения SoundCloud в настройках Vercel. Секрет нельзя размещать в клиентском коде. API-токен переиспользуется в пределах серверного процесса; при множестве холодных запусков возможно достижение лимитов SoundCloud. Для изменения кода API локальный сервер нужно перезапустить.

В том же меню можно выбрать локальный аудио- или видеофайл. Он воспроизводится средствами браузера и не загружается на сервер; поддержка форматов зависит от браузера. Одновременное воспроизведение фоновой мелодии, SoundCloud и выбранного файла отключается.

Логотип O.p отображается поверх работ; оригиналы в галерее и изображения для редактирования не изменяются. Кнопка скачивания создаёт PNG-копию с логотипом (для очень маленьких изображений или при нехватке памяти экспорт может не получиться). Раздел «Поделиться» принимает работу из студии или галереи и позволяет скачать копию или передать файл через системное меню, если браузер поддерживает отправку файлов. Публичная ссылка не создаётся.

Конструктор 2D собирает композицию на прозрачном квадратном холсте 1024×1024 из PNG, JPEG, WebP и простых фигур выбранного цвета. Детали можно добавлять с устройства или из галереи, перетаскивать, перемещать стрелками, масштабировать, поворачивать, менять яркость, дублировать и менять порядок слоёв. Кнопки помогают выровнять деталь или предложить цвета для новых фигур; яркость зависит от поддержки canvas-фильтров браузером. Выбор на холсте использует прямоугольные границы детали, поэтому перекрытые детали можно выбрать в списке слоёв. Именованные редактируемые проекты сохраняются в IndexedDB этого браузера; при совпадении названия потребуется подтверждение замены. Прежний единственный проект доступен в списке как «Ранее сохранённый проект». Автосохранения нет; «Открыть проект» заменяет текущие несохранённые изменения после подтверждения. Сохранение в галерею создаёт плоское изображение, а не редактируемые слои; экспорт и отправка добавляют логотип к копии. Очистка данных браузера удаляет сохранённые проекты и галерею. Это 2D-конструктор, а не редактор 3D-моделей.

«Вырезать деталь» обрабатывает изображение на устройстве, без передачи на сервер: цвет верхнего левого угла удаляется из связанных с краями областей. Это простой инструмент для однотонного фона, а не AI-сегментация; проверьте предпросмотр, особенно если предмет касается края или имеет похожий цвет. Длинная сторона обрабатываемой копии ограничена 2048 пикселями; исходный файл и сохранённый в галерее оригинал не меняются. Результат можно добавить в конструктор или отдельно сохранить в галерею.

Чат Muse использует `openai/gpt-4.1-mini` через AI Gateway, может расходовать кредиты и не запускает инструменты сайта. Для ответа провайдеру отправляются последние сообщения (не более 16 и 32 000 символов); не отправляйте секреты или личные данные. История (до 200 сообщений) хранится в localStorage этого браузера, может быть очищена вместе с его данными и экспортируется/импортируется через JSON-файл. Экспорт содержит переписку; храните его приватно. Код доступа не включается в историю и отправляется только серверу сайта.

Для включения чата владелец сайта должен установить серверную переменную `MUSE_CHAT_ACCESS_CODE` в Vercel и выполнить новое развёртывание. Используйте уникальный криптографически случайный код длиной не менее 32 символов, например созданный локально командой `openssl rand -base64 32`; не добавляйте код в репозиторий и не отправляйте его в чат. Посетитель вводит код в поле доступа на странице через HTTPS; приложение не сохраняет его в истории или хранилище браузера. Без настроенного кода API чата отключён. Этот код защищает только чат: существующие API генерации изображений и перевода остаются публичными и могут расходовать кредиты. Настройте ограничения расходов и защиту доступа отдельно для них.

Знак SoundCloud получен из [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/soundcloud.svg); товарный знак принадлежит SoundCloud и используется для обозначения источника музыки.

Из интерфейса убраны персонажи-помощники с заранее написанными ответами: они не были подключёнными ИИ-агентами. Реальные AI-запросы выполняют генерация изображений и переводчик через AI Gateway.

O.p Muse работает на GPT Image 2 от OpenAI. Генерация требует настроенного AI Gateway и может быть платной. Если запрос не удался, мастерская показывает ошибку вместо демо-изображения; предыдущий результат сохраняется, а запрос можно повторить. Старые работы сохраняют указание исходной модели, а повтор запускается через O.p Muse.

Новые изображения сохраняются в галерее браузера (IndexedDB); при очистке данных сайта они удаляются. Если места недостаточно или хранилище недоступно, появится предупреждение — скачайте изображение отдельно. Старые записи истории и избранного содержат только описания и настройки; при повторе новых записей восстанавливается выбранная мастерская.

Сравнение вариантов отправляет два отдельных текстовых запроса к O.p Muse с выбранными в мастерской стилем и режимом, без исходного изображения; каждый запрос может оплачиваться независимо, включая случаи, когда второй не удался.

В галерею можно загрузить своё изображение PNG, JPEG или WebP. Из галереи изображение можно выбрать для редактирования, как образец персонажа или как принт для ИИ-макета футболки, худи или кружки. Перед отправкой большая копия автоматически уменьшается с возможной потерей качества; оригинал остаётся в галерее. Размер файлов также ограничен памятью и хранилищем браузера. После выбора введите инструкцию и нажмите создание: изображение и текст будут отправлены через AI Gateway в GPT Image 2; запрос может быть платным. Точность персонажа и принта не гарантируется. Если нужно хранить работу, скачайте её: браузерное хранилище ограничено и может быть очищено.

Переводчик отправляет текст (до 2000 символов) через сервер в Vercel AI Gateway, используя `openai/gpt-4.1-mini`. Для него необходим настроенный Gateway и запросы могут оплачиваться; не отправляйте секреты и личные данные. Перевод можно перенести в мастерскую, если он не превышает 400 символов. Интерфейс по умолчанию английский; кнопка RU/EN переключает язык, выбор сохраняется в браузере. Пользовательские тексты не переводятся автоматически.

Разработчикам: `tools/core.js` экспортирует `validateTool`, `renderTool` и `BUILT_IN_TOOLS`. Определение содержит `name`, `mode` (`world`, `manga`, `merch`), массив подписей `fields` и текстовый `template`. Подстановка текстовая и не исполняет код. Клиентский интерфейс — `tools/ui.js`, перевод — `api/translate.js`. Проверки: `node --test test/tools.test.js`.

<!--
  <<< Author notes: Step 1 >>>
  Choose 3-5 steps for your course.
  The first step is always the hardest, so pick something easy!
  Link to docs.github.com for further explanations.
  Encourage users to open new tabs for steps!
-->

## Step 1: Create a branch

_Welcome to "Introduction to GitHub"! :wave:_

**What is GitHub?**: GitHub is a collaboration platform that uses _[Git](https://docs.github.com/get-started/quickstart/github-glossary#git)_ for versioning. GitHub is a popular place to share and contribute to [open-source](https://docs.github.com/get-started/quickstart/github-glossary#open-source) software.
<br>:tv: [Video: What is GitHub?](https://www.youtube.com/watch?v=pBy1zgt0XPc)

**What is a repository?**: A _[repository](https://docs.github.com/get-started/quickstart/github-glossary#repository)_ is a project containing files and folders. A repository tracks versions of files and folders. For more information, see "[About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)" from GitHub Docs.

**What is a branch?**: A _[branch](https://docs.github.com/en/get-started/quickstart/github-glossary#branch)_ is a parallel version of your repository. By default, your repository has one branch named `main` and it is considered to be the definitive branch. Creating additional branches allows you to copy the `main` branch of your repository and safely make any changes without disrupting the main project. Many people use branches to work on specific features without affecting any other parts of the project.

Branches allow you to separate your work from the `main` branch. In other words, everyone's work is safe while you contribute. For more information, see "[About branches](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches)".

**What is a profile README?**: A _[profile README](https://docs.github.com/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme)_ is essentially an "About me" section on your GitHub profile where you can share information about yourself with the community on GitHub.com. GitHub shows your profile README at the top of your profile page. For more information, see "[Managing your profile README](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme)".

![profile-readme-example](/images/profile-readme-example.png)

### :keyboard: Activity: Your first branch

1. Open a new browser tab and navigate to your newly made repository. Then, work on the steps in your second tab while you read the instructions in this tab.
2. Navigate to the **< > Code** tab in the header menu of your repository.

   ![code-tab](/images/code-tab.png)

3. Click on the **main** branch drop-down.

   ![main-branch-dropdown](/images/main-branch-dropdown.png)

4. In the field, name your branch `my-first-branch`. In this case, the name must be `my-first-branch` to trigger the course workflow.
5. Click **Create branch: my-first-branch** to create your branch.

   ![create-branch-button](/images/create-branch-button.png)

   The branch will automatically switch to the one you have just created.
   The **main** branch drop-down bar will reflect your new branch and display the new branch name.

6. Wait about 20 seconds then refresh this page (the one you're following instructions from). [GitHub Actions](https://docs.github.com/en/actions) will automatically update to the next step.

<footer>

<!--
  <<< Author notes: Footer >>>
  Add a link to get support, GitHub status page, code of conduct, license link.
-->

---

Get help: [Post in our discussion board](https://github.com/orgs/skills/discussions/categories/introduction-to-github) &bull; [Review the GitHub status page](https://www.githubstatus.com/)

&copy; 2024 GitHub &bull; [Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/code_of_conduct.md) &bull; [MIT License](https://gh.io/mit)

</footer>
