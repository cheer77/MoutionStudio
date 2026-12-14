# MotionStudio

[Готовые промпты для запуска видеопроектов и создания новых стилей](PROMPTS.md)

[Premium Beauty v1.0](library/styles/premium-beauty-v1/STYLE.md) · `$premium-beauty-motion` · Новый проект через `npm run beauty -- init projects/my-beauty`.

Локальная студия для вертикальной графики. Все команды выполняются из этой папки в Terminal. [Отчёт запуска](reports/READY.md) · [Каталог сцен](library/animations/INDEX.md) · [Эффекты](library/sounds/catalog.json).

## Ежедневная работа

- `npm run gallery` запускает [галерею](http://127.0.0.1:8765/) на этом Mac. Остановка через Ctrl+C. Повторный запуск нужен только после остановки. Страница читает catalog.json по HTTP.
- `npm run smoke` сохраняет очередной тест в `results/`. Все MP4, созданные локальным рендерером, всегда попадают в эту папку. Для собственного проекта скопируй сцену вместе с shared. Пример для новой папки приведён ниже.

```sh
mkdir -p projects/demo/{src,work,render}
cp -R library/animations/32-icon-pop projects/demo/work/play
npm run hf -- lint projects/demo/work/play
npm run render -- projects/demo/work/play play-v1.mp4
bash tools/sheet.sh results/play-v1.mp4
```

Аргументы render после каталога и нового пути MP4 — FPS, масштаб, начало и конец в секундах. Например, `30 0.5 0 2` даёт 540×960 на две секунды. По умолчанию рендерится вся сцена при 30 FPS в 1080×1920. Playwright открывает локальный HTML без сети, GSAP перемещается по времени кадра, Chromium отдаёт PNG, FFmpeg кодирует H.264. Для рендера используй только проверенный HTML.

Для звука добавь рядом с index.html файл [sfx.json](projects/smoke/sfx.json). Поля file, at, db задают путь внутри library/sounds, секунды от начала сцены и изменение громкости в дБ. Без файла дорожки нет. Этот рендерер захватывает графику и сводит SFX, исходное видео и голос монтируются отдельно через FFmpeg. Для прозрачной графики используй `npm run hf -- render <папка> --format mov -o <новый.mov>`. HyperFrames не читает sfx.json.

## Речь и бренд

```sh
ffmpeg -n -i reference.mp4 -vn -ac 1 -ar 16000 projects/001-reference/work/voice.wav
.venv/bin/whisper projects/001-reference/work/voice.wav --model_dir models --model tiny --language ru --fp16 False --word_timestamps True --output_format json --output_dir projects/001-reference/work
```

Модель tiny установлена для проверки и черновой разметки. Проверяй распознавание и границы слов по записи. Шаблон library/brand-template копируй в проект, настрой BRAND.md и brand.css, затем `node tools/brand.mjs <папка-бренда> <новый.png>`. Оригинал reference.mp4 остаётся в корне.

## Проверки и восстановление

- `npm run check` проверяет композиции в Chromium, таймлайн, наличие превью и HyperFrames lint. `python3 tools/media.py` полностью декодирует звук и превью, обновляет индексы. `node tools/gallery-check.mjs` проверяет запущенную галерею. `shasum -a 256 -c reports/originals.sha256` проверяет оригиналы.
- Меняй общие ресурсы в library/animations/shared и обновляй копии командой `python3 tools/sync.py`. Она заменяет одноимённые файлы в shared каждой библиотечной сцены. Индивидуальные правки храни в проектах.
- Зависимости зафиксированы в package-lock.json и requirements.lock. Только для восстановления в чистой копии — `npm ci --ignore-scripts`, `UV_CACHE_DIR=.cache/uv uv venv --python 3.12 .venv`, `UV_CACHE_DIR=.cache/uv uv pip install -r requirements.lock`. Требуются Node 24, FFmpeg с libx264 и ffprobe. Не удаляй .cache/browser и models при офлайн-работе. При переносе задай MOTION_CHROMIUM путём к совместимому браузеру либо используй Chromium Playwright. В .cache/chromium.zip хранится дистрибутив для macOS arm64. Модель models/tiny.pt имеет SHA-256 65147644a518d12f04e32d6f3b26facc3f8dd46e5390956a9424a650c0ce22b9.
