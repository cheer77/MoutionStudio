# Premium Beauty Motion · дополнительные компоненты

Опциональная сборка поверх [v1.0](../premium-beauty-v1/STYLE.md). Обычная команда npm run beauty остаётся прежней. Для проекта в projects/<id> используйте из корня

```sh
npm run beauty -- init projects/demo
# Заполните project.json и style.json, добавьте локальные файлы
node library/styles/premium-beauty-components/run.mjs prepare projects/demo
node library/styles/premium-beauty-components/run.mjs check projects/demo
node library/styles/premium-beauty-components/run.mjs render projects/demo
```

Укажите в project.json поле beauty. Все вложенные блоки необязательны. Используйте музыкальную запись с правами на публикацию и длительностью не меньше монтажа. Нулевая доля задаёт начало музыкальной сетки, origin задаётся в кадрах.

```json
{"beauty":{"grid":{"bpm":100,"origin":0},"music":{"file":"src/bed.wav","gain":0.72},"grade":{"lift":0.012,"gamma":1.09,"contrast":1.04,"saturation":1.03,"warmth":0.01}}}
```

| Компонент | Параметры |
|---|---|
| Product Reveal | В portrait добавьте `"reveal":{"key":"item","subtitle":"КАТЕГОРИЯ"}`. Нужны products.item с прозрачным PNG и title. Время сцены от 2 с. |
| Luxury Kinetic Typography | В reveal задайте собственный title или используйте название проекта. Две маски с интервалом 0,24 с. Проверьте длинные строки. |
| Luxury Light Effects | `"light":[130,730]` задаёт начало дорожки бликов. Для PNG в reveal и hero используется блик по альфе. |
| Cinematic Transitions | `"silk":true` во входящей сцене, уберите transition=false. Длительность в style.motion.transitionFrames. |
| Macro Zoom | `"macro":{"frame":30,"x":360,"bottom":1280,"scale":2,"push":0.1,"top":1060,"height":864}`. Дополнительный видеоплан с того же источника, кадры после приведения к 30 fps. x и bottom на плоскости 720×1280, top и height в выходных пикселях. |
| Beauty Color Grading | beauty.grade задаёт мягкий подъём света, гамму, контраст, насыщенность и баланс средних тонов. Без ретуши. |
| Beat Sync Editing | endBeat задаёт абсолютную долю конца сцены с допуском 6 кадров. Укорочение возможно только в пределах заданной тишины, при удлинении речь не растягивается. `"beat":[[1,"Bells4",0.105,-26]]` ставит пик на первую долю после нулевой. Проверяйте пересчитанные смещения в resolved.json. |
| Professional Audio Mixing | beauty.music добавляет WAV к слою эффектов до sidechain. Управление голосом, duck, лимитером и уровнями остаётся в style.audio. |
| Animated Captions | `"animated":true` вместе с lines включает увеличенное движение и прорисовку линии под выделенным словом. |
| Product End Card | `"endCard":"КАТЕГОРИЯ"` в hero вместе с layout или items. Подпись lines выводится на подиуме. |

Каждый запуск создаёт независимую .beauty-* внутри проекта, валидирует места подключения и синтаксис. При изменении базового кода несовместимая сборка останавливается. Медиа и данные клиента не входят в библиотеку. Контрольные листы, громкость и синхронизация лежат в work/premium-*. После render дополнительно запускайте проверку из .agents/skills/video-qa/scripts/probe.py и смотрите весь монтаж, включая области рук, края масок, буквы и финальные блики.
