---
name: reels-animation-library
description: Подбор, адаптация и локальный рендер вертикальных сцен, титров, графиков и Reels в MotionStudio.
---

Работай из корня. Проверь project brief и BRAND.md проекта. Найди сцену по id, tags, use в library/animations/catalog.json, прочти её notes.md и spec.md. Рецепты целых роликов находятся в library/styles/styles.json и соответствующем STYLE.md. Фрагменты code/*.txt зависят от чужих путей и таймингов, используй только как справочник.

1. Для монтажа проверь исходник через ffprobe. Извлеки mono WAV 16 kHz и используй локальный Whisper по README. Проверь вручную имена и границы слов. После склеек пересчитай таймкоды. Согласуй план до производства, если запрошено.
2. Копируй папку сцены со shared в projects/<id>/work/<scene>. Меняй data-var-text, массивы контента, цвета и параметры. Замени заглушки разрешёнными материалами. Проверяй кириллицу, переносы, лицо и поля интерфейса. Для вертикального ролика основные надписи держи в x=60…915, y=200…1535.
3. Одна композиция main, data-duration в секундах, 1080×1920. Зарегистрируй paused GSAP timeline в window.__timelines.main. Задавай начальное состояние в CSS или gsap.set, переходы через fromTo, без случайности и времени системы. Не подключай CDN.
4. Для эффектов создай sfx.json по образцу projects/smoke. Используй относительный file из library/sounds/catalog.json, at в секундах и db для усиления. Не перекрывай речь. Речь и музыку своди отдельно в FFmpeg, проверяй разборчивость и уровень.
5. npm run hf -- lint <scene>, npm run render -- <scene> <new.mp4>. Рендерер сохраняет MP4 только в корень results/, даже если передан другой путь. Это непрозрачный MP4. Для слоёв с альфа-каналом нужен отдельный экспорт. Проверь результат по AGENTS.md.
6. Для пополнения библиотеки создай NN-name с index.html, notes.md, spec.md и preview.mp4. Обнови catalog.json и INDEX.md, выполни python3 tools/sync.py, npm run check и python3 tools/media.py. Галерея читает каталог автоматически.
