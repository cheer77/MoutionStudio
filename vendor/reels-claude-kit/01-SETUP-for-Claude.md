# Установка монтажной студии для Reels — инструкция для Claude

> **Человеку:** открой Claude Code, перетащи этот файл в окно и напиши:
> **«Установи всё по инструкции из этого файла»**.
> Дальше Claude всё сделает сам и будет спрашивать тебя только тогда, когда нужен пароль от Mac или клик в окне системы.

Версия набора: 1.0 · ноябрь 2026 · проверено на macOS (Apple Silicon)

---

## Для Claude: как вести установку

1. **Где ты работаешь.** Эта инструкция рассчитана на **Claude Code на Mac пользователя** (в терминале или во вкладке Code приложения Claude). Если ты в обычном чате и команды выполняются в облаке, а не на Mac, остановись. Объясни, что так на компьютер ничего не установится, и дай ссылку на установку Claude Code: https://code.claude.com/docs/en/setup
2. **Язык.** Говори по-русски, просто и коротко. Пользователь может не разбираться в программировании. Не вываливай логи: после каждого шага одна строка вида «✓ ffmpeg установлен (версия 8.0)».
3. **Сначала проверь, что уже есть** (шаг 0). Не переустанавливай то, что работает и подходит по версии.
4. **Пароль и системные окна — только человек.** Команды с `sudo` и установщик Homebrew просят пароль от Mac. Ты не можешь его ввести. Дай человеку готовую команду, попроси открыть приложение «Терминал», вставить её, ввести пароль (символы не видны — это нормально) и написать тебе «готово». То же с окнами macOS («Установить», «Разрешить»).
5. **Не делай лишнего.** Ничего не удаляй, не меняй системные настройки, не ставь программы сверх этого списка. Никогда не используй `sudo npm` и `sudo pip`.
6. **Если шаг не получился.** Попробуй одно подходящее решение из раздела «Если что-то пошло не так». Не помогло — честно опиши ошибку человеку простыми словами и переходи к шагам, которые от этого не зависят.
7. **Веди список задач** по шагам ниже, чтобы человек видел прогресс.
8. **В конце** обязательно запусти проверку (шаг 11) и покажи итоговую таблицу.

Пути для Mac на Apple Silicon (M1–M4): Homebrew живёт в `/opt/homebrew`. На Mac с Intel — в `/usr/local`. Подставляй нужное.

---

## Что будет установлено

| Инструмент | Зачем в монтаже | Ссылка |
|---|---|---|
| Xcode Command Line Tools | компилятор и `swift`; нужен Homebrew и скрипту вырезания человека из кадра (Apple Vision) | https://developer.apple.com/xcode/resources/ |
| Homebrew | установщик программ для Mac | https://brew.sh |
| FFmpeg (+ ffprobe) | резка, склейка, звук, громкость −14 LUFS, экспорт H.264 для Reels | https://ffmpeg.org |
| Node.js 22+ | движок для HyperFrames, Remotion, Playwright | https://nodejs.org |
| Python 3.12 + numpy, Pillow, fontTools | скрипты графики, пиксель-арта, звуковых эффектов, проверки шрифтов | https://www.python.org |
| Whisper (OpenAI) | расшифровка речи с таймкодами каждого слова → субтитры | https://github.com/openai/whisper |
| HyperFrames | рендер анимаций из HTML в MP4 (основа библиотеки анимаций) | https://github.com/heygen-com/hyperframes · https://hyperframes.heygen.com |
| GSAP | анимации внутри сцен | https://gsap.com |
| Playwright + Chromium | покадровый рендер сцен библиотеки | https://playwright.dev |
| Remotion | второй движок видео из кода (React) | https://www.remotion.dev |
| Skills CLI | установка навыков (skills) для Claude Code | https://github.com/vercel-labs/skills · https://skills.sh |
| Навыки HyperFrames, GSAP, Remotion | учат Claude правильно писать сцены под эти движки | https://github.com/heygen-com/hyperframes · https://github.com/greensock/gsap-skills · https://www.remotion.dev/docs/ai/skills |
| Шрифты Inter и Pixelify Sans | бесплатные, с кириллицей | https://rsms.me/inter · https://fonts.google.com/specimen/Pixelify+Sans |

Нужно примерно **10–15 ГБ** свободного места (модель Whisper ≈ 1,5 ГБ, Chromium, Node-пакеты) и **30–60 минут**, в основном на скачивание.

---

## Шаг 0. Разведка

Выполни и коротко расскажи человеку, что уже стоит, а что поставишь:

```bash
sw_vers; uname -m
df -h ~ | tail -1
for c in xcode-select swift brew ffmpeg ffprobe node npm python3.12 whisper git; do
  printf '%-12s ' "$c"; command -v "$c" >/dev/null && echo "есть" || echo "нет"
done
node -v 2>/dev/null
```

Если свободно меньше 10 ГБ, предупреди и спроси, продолжать ли.

## Шаг 1. Xcode Command Line Tools

```bash
xcode-select -p || xcode-select --install
```

Если появилось окно, попроси человека нажать «Установить» и дождаться конца (5–15 минут). Проверка:

```bash
swift --version
```

## Шаг 2. Homebrew

Если `brew` не найден, попроси человека вставить в Терминал (нужен пароль):

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

После установки подключи `brew` к оболочке (если строки ещё нет):

```bash
BREW=/opt/homebrew/bin/brew; [ -x "$BREW" ] || BREW=/usr/local/bin/brew
grep -q 'brew shellenv' ~/.zprofile 2>/dev/null || echo "eval \"\$($BREW shellenv)\"" >> ~/.zprofile
eval "$($BREW shellenv)"
brew --version
```

## Шаг 3. Базовые программы

```bash
brew install ffmpeg python@3.12 git
```

Node.js: если `node -v` показывает версию **22 или выше**, оставь как есть. Иначе:

```bash
brew install node
```

Проверка:

```bash
ffmpeg -hide_banner -version | head -1
ffmpeg -hide_banner -encoders | grep -q libx264 && echo "libx264 есть"
node -v; npm -v; python3.12 --version
```

## Шаг 4. Рабочая папка

Вся студия лежит в одной папке `~/ReelsStudio`:

```bash
mkdir -p ~/ReelsStudio/{projects,tools,fonts,remotion,brand,assets/sfx,assets/music,assets/footage}
```

| Папка | Что там |
|---|---|
| `projects/` | ролики: один ролик — одна папка (исходники, субтитры, рендеры) |
| `tools/` | общие инструменты: Playwright, GSAP, рендер-скрипты |
| `fonts/` | шрифты для сцен |
| `remotion/` | проекты Remotion |
| `brand/` | брендбук (создаётся по `03-BRANDBOOK-for-Claude.md`) |
| `assets/` | звуковые эффекты, музыка, футажи |
| `.venv/` | Python-окружение студии (создаётся на шаге 5) |

## Шаг 5. Python-библиотеки

Ставим в отдельное окружение, чтобы не трогать системный Python:

```bash
python3.12 -m venv ~/ReelsStudio/.venv
~/ReelsStudio/.venv/bin/pip install -U pip numpy pillow fonttools
~/ReelsStudio/.venv/bin/python -c "import numpy, PIL, fontTools; print('python-библиотеки ок')"
```

Дальше все Python-скрипты студии запускай через `~/ReelsStudio/.venv/bin/python`.

## Шаг 6. Whisper (расшифровка речи)

```bash
brew install openai-whisper
whisper --help | head -3
```

Тест на русском. Первый запуск скачает модель `turbo` (≈ 1,5 ГБ в `~/.cache/whisper`), предупреди человека, что это займёт время:

```bash
cd ~/ReelsStudio/tools
say -v Milena "Привет! Это проверка расшифровки речи." -o test-ru.aiff 2>/dev/null \
  || say "Hello, this is a speech test." -o test-ru.aiff
whisper test-ru.aiff --model turbo --language ru --word_timestamps True \
  --output_format json --output_dir . 
python3.12 -c "import json; print(json.load(open('test-ru.json'))['text'])"
```

Если голоса Milena нет, тест пройдёт на английском — это нормально. Для монтажа нужен именно JSON с таймкодами слов (`--word_timestamps True`): из него строятся субтитры, которые появляются на каждом слове.

Если `brew install openai-whisper` не сработал, запасной путь:

```bash
brew install pipx && pipx ensurepath
pipx install openai-whisper --python python3.12
```

## Шаг 7. HyperFrames, GSAP и Playwright

**7.1. HyperFrames.** Сцены библиотеки сделаны на версии 0.9.9, поэтому сначала пробуем её:

```bash
npx --yes hyperframes@0.9.9 --version || npx --yes hyperframes@latest --version
```

Если 0.9.9 недоступна, используй последнюю и запомни это для итога.

**7.2. Инструменты рендера:**

```bash
cd ~/ReelsStudio/tools
[ -f package.json ] || npm init -y >/dev/null
npm install playwright gsap
npx playwright install chromium
ls node_modules/gsap/dist/gsap.min.js
```

**7.3. Тестовый рендер.** Создай файл `~/ReelsStudio/tools/hf-test/index.html`:

```html
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
  body { margin: 0; background: #f5f5f7; font-family: Inter, "Helvetica Neue", sans-serif; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; }
  .dot { position: absolute; left: 50%; top: 50%; width: 420px; height: 420px; margin: -210px;
         border-radius: 50%; background: #0a84ff; }
  .t { position: absolute; left: 0; right: 0; top: 1240px; text-align: center;
       font-size: 110px; font-weight: 700; color: #1d1d1f; letter-spacing: -3px; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="2" data-width="1080" data-height="1920">
  <div class="dot" id="dot"></div>
  <div class="t" id="t">студия готова</div>
</div>
<script>
  const tl = gsap.timeline({ paused: true });
  tl.fromTo('#dot', { scale: 0 }, { scale: 1, duration: .5, ease: 'back.out(1.7)' }, 0)
    .fromTo('#t', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'power3.out' }, .25)
    .set({}, {}, 2);
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
</script>
</body>
</html>
```

Рендер и проверка:

```bash
cd ~/ReelsStudio/tools/hf-test
npx --yes hyperframes@0.9.9 render -o test.mp4 . || npx --yes hyperframes@latest render -o test.mp4 .
ffprobe -v error -show_entries stream=width,height -show_entries format=duration -of csv=p=0 test.mp4
```

Ожидаемо: 1080×1920, около 2 секунд. Предложи человеку открыть видео: `open test.mp4`.

Если рендер ругается на структуру проекта, создай проект штатно (`npx --yes hyperframes@latest init hf-test2`), выбери пустой шаблон и замени его `index.html` на файл выше.

## Шаг 8. Remotion

Remotion ставится внутрь проекта. Создай песочницу, чтобы всё скачалось и проверилось:

```bash
cd ~/ReelsStudio/remotion
[ -d sandbox ] || npx --yes create-video@latest --yes --blank sandbox
cd sandbox && npm install && npx remotion --version
```

Скажи человеку про лицензию: Remotion бесплатен для частных лиц и компаний до 3 человек, бо́льшим компаниям нужна платная лицензия (https://www.remotion.dev/license).

## Шаг 9. Навыки (skills) для Claude Code

Ставим глобально, чтобы они работали в любой папке:

```bash
npx --yes skills add heygen-com/hyperframes --full-depth -g -a claude-code -y \
  || npx --yes skills add heygen-com/hyperframes -g -a claude-code -y
npx --yes skills add greensock/gsap-skills -g -a claude-code -y
npx --yes skills add remotion-dev/skills -g -a claude-code -y
npx --yes skills ls -g
```

Навыки появятся в `~/.claude/skills`. Скажи человеку, что Claude Code увидит их **после перезапуска** (выйти `/exit` и снова запустить `claude`).

## Шаг 10. Шрифты

```bash
brew install --cask font-inter font-pixelify-sans
```

Если какой-то из пакетов не найден, скачай шрифт с Google Fonts (https://fonts.google.com/specimen/Inter, https://fonts.google.com/specimen/Pixelify+Sans) и установи в `~/Library/Fonts`. Копии файлов `.ttf` положи в `~/ReelsStudio/fonts`, чтобы подключать их в сценах через `@font-face`.

**SF Pro** (шрифт Apple) сам не скачивай. Спроси человека, нужен ли он. Он бесплатно скачивается на https://developer.apple.com/fonts/, но по лицензии Apple его можно использовать только для макетов под платформы Apple. Для роликов на продажу или для клиентов безопаснее Inter.

## Шаг 11. Итоговая проверка

Создай файл `~/ReelsStudio/check-setup.sh` с содержимым ниже, сделай исполняемым и запусти:

```bash
chmod +x ~/ReelsStudio/check-setup.sh && ~/ReelsStudio/check-setup.sh
```

```bash
#!/bin/bash
# Проверка монтажной студии Reels. Запуск: ~/ReelsStudio/check-setup.sh
S="$HOME/ReelsStudio"; OK=0; BAD=0
for p in /opt/homebrew/bin /usr/local/bin "$HOME/.local/bin"; do
  case ":$PATH:" in *":$p:"*) ;; *) [ -d "$p" ] && PATH="$p:$PATH";; esac
done
row() { # $1 — название, $2 — команда проверки, $3 — что показать
  if out=$(eval "$2" 2>/dev/null) && [ -n "$out" ]; then
    printf '  ✓ %s — %s\n' "$1" "$(echo "$out" | head -1 | cut -c1-60)"; OK=$((OK+1))
  else
    printf '  ✗ %s — нужно: %s\n' "$1" "$3"; BAD=$((BAD+1))
  fi
}
echo; echo "Проверка студии Reels — $(date '+%d.%m.%Y %H:%M')"; echo
row "macOS"                "sw_vers -productVersion"                          "Mac с macOS 13+"
row "Command Line Tools"   "xcode-select -p"                                  "xcode-select --install"
row "swift"                "swift --version 2>&1 | grep -o 'Swift version [0-9.]*'" "ставится с Command Line Tools"
row "Homebrew"             "brew --version"                                   "https://brew.sh"
row "ffmpeg"               "ffmpeg -hide_banner -version | head -1 | cut -d' ' -f1-3" "brew install ffmpeg"
row "ffmpeg: libx264"      "ffmpeg -hide_banner -encoders | grep -o libx264 | head -1" "brew reinstall ffmpeg"
row "ffprobe"              "ffprobe -version | head -1 | cut -d' ' -f1-3"     "ставится вместе с ffmpeg"
row "Node.js ≥ 22"         "v=\$(node -v); [ \"\${v#v}\" ] && [ \"\$(echo \${v#v} | cut -d. -f1)\" -ge 22 ] && echo \$v" "brew install node"
row "npm"                  "npm -v"                                           "ставится с Node.js"
row "Python 3.12"          "python3.12 --version"                             "brew install python@3.12"
row "Python-библиотеки"    "$S/.venv/bin/python -c 'import numpy,PIL,fontTools; print(\"numpy, Pillow, fontTools\")'" "шаг 5"
row "Whisper"              "command -v whisper"                               "brew install openai-whisper"
row "Модель Whisper turbo" "ls $HOME/.cache/whisper/large-v3-turbo.pt"        "скачается при первой расшифровке"
row "HyperFrames"          "cd /tmp && npx --yes hyperframes@0.9.9 --version || npx --yes hyperframes@latest --version" "npx hyperframes"
row "Тестовый рендер"      "ls $S/tools/hf-test/test.mp4"                     "шаг 7.3"
row "Playwright"           "cd $S/tools && node -e \"console.log('playwright', require('playwright/package.json').version)\"" "шаг 7.2"
row "Chromium (Playwright)" "ls -d $HOME/Library/Caches/ms-playwright/chromium* | head -1 | xargs basename" "npx playwright install chromium"
row "GSAP"                 "cd $S/tools && node -e \"console.log('gsap', require('gsap/package.json').version)\"" "шаг 7.2"
row "Remotion"             "cd $S/remotion/sandbox && npx --no-install remotion --version" "шаг 8"
row "Навыки HyperFrames"   "ls -L $HOME/.claude/skills | grep -i hyperframes | head -1" "шаг 9"
row "Навыки GSAP"          "ls -L $HOME/.claude/skills | grep -i gsap | head -1"        "шаг 9"
row "Навыки Remotion"      "ls -L $HOME/.claude/skills | grep -i remotion | head -1"    "шаг 9"
row "Шрифт Inter"          "ls $HOME/Library/Fonts /Library/Fonts 2>/dev/null | grep -i '^inter' | head -1" "шаг 10"
row "Шрифт Pixelify Sans"  "ls $HOME/Library/Fonts /Library/Fonts 2>/dev/null | grep -i pixelify | head -1" "шаг 10"
row "Свободно на диске"    "df -h $HOME | tail -1 | awk '{print \$4}'"        "?"
echo; echo "Готово: $OK · Нужно доделать: $BAD"; echo
[ "$BAD" -eq 0 ]
```

## Шаг 12. Итог для человека

Покажи короткую таблицу: что установлено, какие версии, что не получилось и почему. Затем скажи:

- Студия лежит в папке `~/ReelsStudio`. Проверить её в любой момент: `~/ReelsStudio/check-setup.sh`.
- Перезапусти Claude Code, чтобы подхватились новые навыки.
- **Дальше:** установить навыки (файл `02-SKILLS-for-Claude.md`), сделать брендбук (`03-BRANDBOOK-for-Claude.md`), смонтировать первый ролик (запросы в `04-PROMPTS.md`).
- Первый ролик можно начать так: положи видео в `~/ReelsStudio/projects/первый-ролик/` и напиши Claude: «Смонтируй Reels из этого видео: расшифруй речь, вырежи паузы, добавь субтитры по словам».

---

## Если что-то пошло не так

| Проблема | Что делать |
|---|---|
| `command not found: brew` сразу после установки | выполнить `eval "$(/opt/homebrew/bin/brew shellenv)"` или открыть новое окно Терминала (шаг 2) |
| `xcode-select: error` / Homebrew просит Command Line Tools | сначала шаг 1, дождаться окна и конца установки |
| `EACCES` / `permission denied` при `npm install -g` | не использовать `sudo`. В этой инструкции глобальные пакеты не нужны: всё ставится через `npx` или в `~/ReelsStudio/tools` |
| `npx playwright install chromium` обрывается | повторить команду; проверить интернет и свободное место |
| HyperFrames не рендерит, ошибка про Chrome | повторить рендер: HyperFrames докачивает свой Chrome в `~/.cache/hyperframes` |
| Whisper долго думает | это нормально на первом запуске (качается модель). Для пробы можно `--model small`, но для субтитров лучше `turbo` |
| Whisper путает слова | указать язык `--language ru`; опечатки в именах и терминах поправить руками в JSON |
| `externally-managed-environment` при `pip install` | ставить только в окружение студии: `~/ReelsStudio/.venv/bin/pip install …` |
| Mac с Intel | всё то же самое, но Homebrew лежит в `/usr/local`. Рендер будет медленнее |
| Windows | инструкция написана под Mac. На Windows те же программы ставятся через `winget` (`OpenJS.NodeJS.LTS`, `Gyan.FFmpeg`, `Python.Python.3.12`), Whisper — через `pip`. Шаги со `swift` и Apple Vision пропустить: они только для Mac |
