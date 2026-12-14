# Навыки для монтажа Reels — инструкция для Claude

> **Человеку:** сначала пройди `01-SETUP-for-Claude.md`. Потом открой Claude Code в папке набора (там, где лежит этот файл и папка `skills`), перетащи этот файл в окно и напиши:
> **«Установи навыки по этой инструкции»**.

Версия набора: 1.0 · ноябрь 2026

---

## Для Claude: как вести установку

- Говори по-русски, просто, после каждого шага одна строка «✓ …».
- Работай в Claude Code на Mac человека. Если ты в облачном чате, остановись и объясни, что нужен Claude Code.
- Ничего не удаляй. Если навык с таким именем уже есть, сначала сделай резервную копию (шаг 2).
- Веди список задач по шагам ниже.

## Что ставим

| Навык | Что умеет |
|---|---|
| `reels-animation-library` | 32 анимации в стиле Apple (графики, чаты, карусели, кнопки, уведомления…), 3 готовых стиля роликов с «говорящей головой», порядок монтажа, рендер и проверка |
| `reanimate` | повторяет анимацию из чужого ролика по кадрам (движение, тайминги) и сохраняет её в библиотеку как новую сцену |

Оба лежат в папке `skills/` рядом с этим файлом.

## Шаг 0. Проверка

```bash
ls skills/reels-animation-library/SKILL.md skills/reanimate/SKILL.md
[ -d ~/ReelsStudio/tools/node_modules/playwright ] && echo "студия есть" || echo "нет студии"
```

Если файлов нет — попроси человека запустить Claude Code из распакованной папки набора. Если нет студии — сначала `01-SETUP-for-Claude.md`.

## Шаг 1. Папка для навыков

```bash
mkdir -p ~/.claude/skills
```

## Шаг 2. Резервная копия старых версий (если есть)

```bash
B=~/.claude/skills-backup-$(date +%Y%m%d-%H%M)
for s in reels-animation-library reanimate; do
  [ -e ~/.claude/skills/$s ] && mkdir -p "$B" && mv ~/.claude/skills/$s "$B/" && echo "старая $s → $B"
done
```

## Шаг 3. Копируем навыки

```bash
cp -R skills/reels-animation-library skills/reanimate ~/.claude/skills/
chmod +x ~/.claude/skills/reels-animation-library/tools/sheet.sh
ls ~/.claude/skills
```

## Шаг 4. Bun для `reanimate`

`reanimate` скачивает свои скрипты при первом запуске, им нужен Bun:

```bash
command -v bun || brew install oven-sh/bun/bun
bun --version
```

## Шаг 5. Тест: дорендерить два превью

Превью сцен 13 и 32 в набор не входят — их нужно отрендерить. Это заодно проверка, что рендер работает:

```bash
L=~/.claude/skills/reels-animation-library
node $L/tools/render.mjs $L/library/32-icon-pop $L/library/32-icon-pop/preview.mp4 30 0.5
node $L/tools/render.mjs $L/library/13-hire-cards-orbit $L/library/13-hire-cards-orbit/preview.mp4 30 0.5
$L/tools/sheet.sh $L/library/32-icon-pop/preview.mp4 /tmp/sheet-32.png
```

Посмотри на `/tmp/sheet-32.png`: синий круг с белой кнопкой Play появляется и исчезает. Если `render.mjs` пишет, что не находит Playwright или GSAP, выполни шаг 7.2 из `01-SETUP-for-Claude.md`.

## Шаг 6. Показать галерею

```bash
open ~/.claude/skills/reels-animation-library/library/index.html
```

Скажи человеку: здесь все анимации проигрываются, у каждой есть номер; чтобы использовать, достаточно написать «возьми анимацию №23».

## Шаг 7 (по желанию). Навык для приложения Claude

Для Claude Code шагов 1–6 достаточно. Если человек хочет пользоваться библиотекой ещё и в обычном чате приложения Claude, собери облегчённый архив без видео-превью:

```bash
cd ~/.claude/skills && zip -qr ~/ReelsStudio/reels-animation-library.zip reels-animation-library -x '*/preview.mp4' '*.DS_Store'
ls -lh ~/ReelsStudio/reels-animation-library.zip
```

И объясни: приложение Claude → Settings (Настройки) → Capabilities → Skills → «Upload skill» → выбрать этот архив. Должно быть включено «Code execution and file creation». Подробно: https://support.claude.com/en/articles/12512180

Предупреди: в облачном чате рендер идёт не на Mac, а в облаке, и навыки, загруженные в приложение, появятся и в Claude Code. Если человек работает только в Claude Code, архив не нужен.

## Шаг 8. Итог

Скажи человеку:
- ✓ навыки установлены в `~/.claude/skills`;
- перезапусти Claude Code (`/exit`, затем `claude`), чтобы он их увидел;
- проверка после перезапуска: «Какие анимации есть в библиотеке?» и «Какие стили роликов ты знаешь?»;
- дальше — брендбук: файл `03-BRANDBOOK-for-Claude.md`.
