---
name: reels-animation-library
description: "Library of 32 Apple-style motion-graphics scenes (HyperFrames, 1080x1920) and 3 whole-video styles for Instagram Reels / Shorts / TikTok: pick, customise, render and combine animations; edit a talking-head Reel with subtitles on every word, zooms, inserts and sound; apply the user's brand book; add new scenes or styles to the library. Use for any vertical-video editing or motion-graphics request."
---

# Reels animation library

Talk to the user in their language (Russian by default) and keep it simple: the user may not be a programmer.

This skill holds a library of motion-graphics scenes restyled in Apple style (white / `#f5f5f7` backgrounds, system font, Apple system colours, soft shadows) and three recipes for whole talking-head Reels. Every scene is a self-contained HyperFrames composition, 1080x1920, 30 fps, driven by one paused GSAP timeline registered as `window.__timelines["main"]`.

## Where things are

`SKILL_DIR` is the folder this SKILL.md is in (in Claude Code usually `~/.claude/skills/reels-animation-library`). If unsure, find it: `find ~ /mnt -path '*reels-animation-library/library/catalog.json' 2>/dev/null | head -1`.

```
SKILL_DIR/
  library/
    index.html               gallery: open in a browser to see every scene playing
    catalog.json             machine-readable catalog (id, title, type, tags, dur, what, params, use) — source of truth
    INDEX.md                 the same as a table
    shared/apple.css         design tokens (CSS variables) used by every scene
    shared/icons.js          original SVG glyphs + fillIcons()
    NN-name/index.html       the scene (links ../shared/apple.css and ../shared/icons.js)
    NN-name/spec.md          measured timings
    NN-name/notes.md         what it is, what is parameterised, where to use it
    NN-name/preview.mp4      render of the default version (13 and 32 are rendered on install)
  styles/
    styles.json              list of whole-video styles
    <id>/STYLE.md            full recipe with exact numbers — read before using a style
    <id>/code/*.txt          working scripts of the source Reel (drop .txt when copying)
  tools/render.mjs           deterministic frame-by-frame renderer (Playwright + GSAP + ffmpeg)
  tools/sheet.sh             contact sheet of a video for a visual check
```

The user's studio (set up by `01-SETUP-for-Claude.md`) is `~/ReelsStudio`:
`projects/<reel>/` one folder per Reel · `tools/` Playwright + GSAP (`node_modules`) · `fonts/` · `assets/sfx`, `assets/music`, `assets/footage` · `brand/` the brand book · `.venv/` Python with numpy, Pillow, fontTools. Whisper (`whisper` CLI) and ffmpeg are installed system-wide.

If something is missing (no `~/ReelsStudio`, no ffmpeg, no Playwright), say what is missing and offer to run the setup from `01-SETUP-for-Claude.md`. If you run in a cloud chat rather than on the user's Mac, work in the workspace and send files back; tools may need installing there.

## Brand book first

Before building anything, look for the user's brand book: `~/ReelsStudio/brand/BRAND.md` and `~/ReelsStudio/brand/brand.css` (or a `my-brand` skill). If it exists, read it and apply it: colours, fonts, subtitle look, handle, CTA, sound, rules like "lowercase text" or "max 3 words on screen". The brand book wins over scene defaults. When a style from `styles/` is chosen, keep the style's structure (shot types, timings, animations) but take colours, fonts and handle from the brand book unless the user says "exactly like the style".

To apply the brand to a scene: copy the scene into the project, then add `<link rel="stylesheet" href="brand.css">` right after the `apple.css` link and copy `brand.css` next to it. `brand.css` overrides the same variables as `shared/apple.css` (`--font`, `--bg`, `--ink`, `--blue`, …). Some scenes also hard-code colours (glows and shadows such as `rgba(0,113,227,…)`, `#2997ff`, `#0a84ff`): after linking `brand.css`, grep the copied scene for these and replace them with the brand colours, then check a rendered frame.

If there is no brand book, work with the defaults and, once, suggest creating one with `03-BRANDBOOK-for-Claude.md`.

## Catalog

| № | Folder | Title | Type | Length | Good for | What to change |
|---|---|---|---|---|---|---|
| 01 | `01-icon-row-pop` | Ряд иконок с пружинкой | иконки / соцсети | 4 с | блок «мы в соцсетях», перечисление сервисов, финальный экран | фон (--bg), цвета и глифы иконок (data-icon), --size |
| 02 | `02-glow-button-hover` | Кнопка со свечением (hover) | кнопка / CTA | 6.15 с | призыв к действию, «нажми сюда» | label, --blue |
| 03 | `03-handle-pill` | Плашка с ником | ник / подпись | 4 с | подпись автора, ссылка на аккаунт | handle, --pill, иконка |
| 04 | `04-imessage-chat` | Переписка iMessage | чат / диалог | 14 с | сторителлинг через переписку, отзывы | MESSAGES (сторона, текст, время набора и раскрытия) |
| 05 | `05-cover-carousel` | Карусель карточек | карусель / выбор | 6 с | инструменты, продукты, тарифы | ITEMS |
| 06 | `06-orbit-cluster` | Аватар с орбитой приложений | кластер / экосистема | 10.5 с | «всё в одном месте», команда | APPS, раскладки L, .face, .cap |
| 07 | `07-slide-titles` | Слайды с заголовками (параллакс) | слайдшоу / меню | 7.6 с | меню, услуги, «топ-5» | SLIDES, END, .info |
| 08 | `08-subscribe-click` | Нажатие «Подписаться» | кнопка / CTA | 4 с | призыв подписаться, конец ролика | cta, done, --blue |
| 09 | `09-stats-bubble` | Облачко статистики | уведомление / цифры | 2.05 с | лайки, комментарии, подписчики | цифры и иконки, --pink |
| 10 | `10-ai-prompt-flow` | Запрос к ассистенту | интерфейс / сценарий | 13 с | демо продукта, AI-сценарии | prompt, brand, CPS |
| 11 | `11-story-carousel` | Лента сторис | карусель / сторис | 4.7 с | подборки, портфолио | CARDS, ник |
| 12 | `12-cta-line-reveal` | Призыв: строки из-под маски | текст / CTA | 6 с | «ссылка в шапке», «сохрани» | kicker, l1, l2 |
| 13 | `13-hire-cards-orbit` | Нанять → отзывы → орбита | промо-история | 13 с | проблема → решение, промо студии | b1/b2, REVIEWS, #r1–#r3 |
| 14 | `14-widgets-dock-photo` | Дата → виджет → док → фото | интерфейс / виджеты | 9.2 с | демо приложения, «мой день» | тексты виджета, .photo → img |
| 15 | `15-post-card` | Карточка поста | карточка / цитата | 5 с | отзывы, цитаты, посты | name, handle, post, .av |
| 16 | `16-folder-open` | Папка → окно → фото | интерфейс / галерея | 15 с | фотоальбом, портфолио | name, .p/.full → фото |
| 17 | `17-gallery-generate` | Сайт: картинки → генерация сетки | интерфейс / генерация | 8 с | демо AI-сервиса, «было → стало» | h, G |
| 18 | `18-destination-carousel` | Карусель направлений | карусель / фото | 12 с | путешествия, каталог | CITIES, BIG |
| 19 | `19-checklist-toggle` | Чек-лист задач | интерфейс / чек-лист | 5.5 с | планы, «что сделать» | ITEMS, STEPS |
| 20 | `20-notification-cloud` | Облако уведомлений → календарь → фраза | промо / настроение | 10 с | интро, анонс сервиса | line, N, даты |
| 21 | `21-calendar-flip` | Перекидной календарь 1 → 31 | иконка / счётчик | 9.3 с | дата события, обратный отсчёт | day, to |
| 22 | `22-continue-done` | Кнопка «Продолжить» → «Готово» | кнопка / состояние | 4 с | онбординг, завершение шага | a, b |
| 23 | `23-five-stars` | Пять звёзд | рейтинг | 3 с | отзывы, «5 из 5» | star, caption |
| 24 | `24-notification-stack` | Стопка уведомлений на iPhone | телефон / уведомления | 3 с | «мне пишут», отклики | NOTES |
| 25 | `25-message-banner` | Баннер сообщения | уведомление | 3 с | анонс, цитата | from, msg |
| 26 | `26-live-avatar` | Аватар LIVE | аватар / эфир | 4 с | анонс эфира, представление автора | label, ring, .av → фото |
| 27 | `27-transactions-feed` | Лента операций | список / финансы | 4 с | расходы, заказы, лента событий | ROWS |
| 28 | `28-line-chart` | Линейный график | график | 4 с | рост метрик | title, line, DATA/PRED |
| 29 | `29-donut-chart` | Кольцевая диаграмма | график | 4 с | подписчики, KPI | title, value, pct |
| 30 | `30-bar-chart` | Столбчатая диаграмма | график | 4 с | просмотры, продажи по дням | title, A/B |
| 31 | `31-phone-chat` | Переписка в iPhone | чат / телефон | 10 с | сторителлинг, отзывы в чате | contact, MSGS |
| 32 | `32-icon-pop` | Кнопка Play в круге | иконка | 3 с | переход к видео, заставка | disc (цвет круга) |

`catalog.json` is the source of truth; scenes the user added later (numbers above 32) are only there.

## Ready-made video styles

Whole-video recipes for a talking head: shot structure, colours, fonts, subtitle look and animation, zooms, inserts, sound and checks.

| id | Title | Good for |
|---|---|---|
| `gastro-pixel-teal` | Пиксель + бирюза: «пополам» ↔ спикер | expert talking head 30–90 s: teal panel with pixel-art icons on top half alternating with full-frame speaker |
| `painting-teal-gold` | Бирюза и золото: Apple-минимализм со светлыми вставками | speaker ↔ full-screen light inserts (big number, iPhone, chat, before/after, button) |
| `editor-notes-lime-pixel` | Заметки монтажёра: салатовый пиксель на тёмном | rubric / explainer series: dark pixel background, title card, film examples with timer, split screen |

How to use a style:
- When the user names a style or asks for a talking-head Reel with graphics, read `styles/styles.json`, then that style's `STYLE.md` before planning. Offer the three styles if the user has no preference.
- `code/` scripts are working examples from the source Reel: timings, texts and icons must be rebuilt for the new video. Read them for technique (pixel icons, subtitle fitting, person cutout, SFX mixing), don't run them blindly.
- Fonts in the recipes: **SF Pro** — on a Mac use the system font (`-apple-system`), don't bundle the font files. **NeutralFace** (accent caps) is a third-party font not included: use the accent font from the brand book; if none, Inter 800–900 with tight letter-spacing. **Pixelify Sans** is free (Google Fonts).
- Sound names in the recipes (AppleClick, Pop4, Short2, Riser5, a music track…) are files from the author's own sound pack and are not included. Treat them as roles: click on small words, louder click on key words, pop on cards/pills, whoosh on zooms and cuts, riser before a transition, camera flash, notification. Use the user's files from `~/ReelsStudio/assets/sfx` (and `brand/BRAND.md` → sound section if it maps roles to files). If there are none, build the Reel without SFX and say so. Never download sounds or music from the internet without the user's say-so; recommend adding licensed music inside Instagram.
- GSAP rule for all new code: only `set` / `fromTo` with explicit values (no `to` / `from`) — this avoids jitter in multi-threaded HyperFrames renders.

## Editing a talking-head Reel (the usual job)

1. **Project.** `mkdir -p ~/ReelsStudio/projects/<name>/{src,work,render}`; put the user's video in `src/`. Probe it: `ffprobe` (resolution, fps, duration, audio). Vertical 1080x1920 is the target; if the source is 4K or horizontal, scale/crop at assembly.
2. **Transcribe.** `ffmpeg -i src/video.mp4 -vn -ac 1 -ar 16000 work/voice16k.wav`, then `whisper work/voice16k.wav --model turbo --language ru --word_timestamps True --output_format json --output_dir work`. You get every word with start/end. Show the user the text and fix obvious recognition errors (names, terms) before using it.
3. **Cut (if asked).** Find pauses with `silencedetect=n=-40dB:d=0.25`, remove pauses longer than ~0.25–0.35 s, keep 0.05–0.1 s of air around words, remove repeated takes the user points out. Re-time the words to the cut timeline. If the user already cut the video, don't cut.
4. **Plan.** Write a short plan in the chat: hook (0–2 s), sections, where inserts/scenes go, key words for accents, ending/CTA. Max 3–4 words on screen at once. Let the user approve or change it — a one-click choice page (HTML with buttons) is fine for picking between options.
5. **Build graphics.** One HyperFrames composition for the overlay (subtitles on every word + accents + inserts), 1080x1920, timed to the words; or scenes from the library rendered separately. Keep text inside the safe zone: x 50–1030, y 200–1720; nothing important in the bottom ~20 % and right ~15 % (Instagram UI).
6. **Render.** HyperFrames (`npx --yes hyperframes@0.9.9 render -o out.mp4 --quality delivery .` from the composition folder; `--start/--end` for a preview piece) or `node SKILL_DIR/tools/render.mjs <scene-dir> out.mp4`.
7. **Assemble with ffmpeg.** Speaker video (zooms via `scale/crop` or `zoompan`) + overlay (ProRes 4444 / PNG sequence with alpha, or render on transparent background) + inserts; then audio: voice to about −14 LUFS (`loudnorm`) unless the user processed it already, SFX under the voice, music −28…−30 LUFS ducked under the voice.
8. **Check before sending.** Run `SKILL_DIR/tools/sheet.sh render/final.mp4` and look at the sheet; check a few full-size frames at key moments (hook, every insert, ending): text not cut, not under the face, inside the safe zone, spelled right. `ffprobe` the result: 1080x1920, 30 fps, H.264, AAC, duration as expected.
9. **Export.** `-c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart`, file `render/<name>_vN.mp4`. Tell the user where it is; open it with `open` on a Mac.

## Picking animations

- The user may name a number ("№23"), a title, or describe a need ("нужен график роста", "концовка с подпиской"). Match by the Good-for and Type columns and propose 1–3 options with numbers before building, unless the choice is obvious. Remind them they can see all scenes playing in `SKILL_DIR/library/index.html` (`open` it).
- For a whole Reel made of scenes: hook (0–2 s), body scenes, ending (08, 12, 22 or 32 work as endings). Typical length 15–30 s.

## Customising a scene

- Copy the scene folder into the project and copy `library/shared/` next to it (scenes link `../shared/`), so the library stays untouched.
- Texts: elements with `data-var-text="id"` and the `data-composition-variables` list on `<html>`; edit the default text in the HTML.
- Arrays at the top of each `<script>` (MESSAGES, ITEMS, SLIDES, ROWS, NOTES, CITIES, DATA, …) hold content and per-item timings.
- Colours and fonts: the brand's `brand.css` (see above) or a local `:root` override.
- Placeholders (gradients in `.p`, `.photo`, `.full`, `.av`, `.img`) are meant for the user's photos: `<img src="assets/…" style="width:100%;height:100%;object-fit:cover">` with the asset next to the scene.
- Timings: the timeline is built in the last `<script>`; comments record the measured timings. Keep easing families (back.out for pops, power3 for moves, sine for idle drift).
- Check Cyrillic glyph coverage when changing fonts.
- Never add other brands' logos, characters or footage; the library uses original glyphs from `icons.js` on purpose.

## Rendering a scene

- **HyperFrames:** `cd <scene> && npx --yes hyperframes@0.9.9 render -o out.mp4` (preview in the browser: `npx hyperframes preview`). Use the latest version if 0.9.9 is unavailable.
- **Bundled renderer:** `node SKILL_DIR/tools/render.mjs <scene-dir> out.mp4 [fps=30] [scale=1] [from] [to]`. It finds Playwright and GSAP in `~/ReelsStudio/tools` (or `REELS_TOOLS`), seeks the timeline frame by frame, so output is identical on every run.
- Combine scenes: ffmpeg concat, or `xfade` for crossfades; add voice-over or footage; export as above.

## Adding new animations to the library

When the user sends a reference video of an animation to save, use the `reanimate` skill if it is installed (motion-faithful clone, Apple restyle, same scene format: links `../shared/apple.css` and `../shared/icons.js`, paused GSAP timeline in `window.__timelines["main"]`, `data-duration` on `#root`). Reference videos are for studying motion only: never copy other creators' footage, logos or music into the scene.

Save into `SKILL_DIR/library/NN-name/` (next number after the highest id) with `index.html`, `spec.md`, `notes.md`, `preview.mp4`; append an entry to `catalog.json` (id, title, type, tags, dur, what, params, use), replace the `const CAT=[…]` line in `library/index.html` with the new array, add a row to `INDEX.md` and to the Catalog table in this SKILL.md. If the skill folder is read-only (skill uploaded to claude.ai), save to `~/ReelsStudio/library-extra/` instead and tell the user how to re-pack and re-upload the skill.

## Saving a new style

When the user says a finished Reel's look should be kept ("сохрани стиль"), create `styles/<new-id>/` with `STYLE.md` (structure, exact colours, fonts and sizes, outline/shadow, subtitle positions and animations, zoom values and easings, inserts, transitions, sound roles and levels, checks) and the build scripts as `code/*.txt`; add an entry to `styles/styles.json` and a row to the styles table above. Ask before saving frames with real people in them.
