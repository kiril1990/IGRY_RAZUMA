# «Игры разума» — версия для Android (Godot 4)

Это порт веб-версии игры на движок **Godot 4.x** — для сборки устанавливаемого
приложения на телефон (Android APK).

## Что внутри

- `project.godot` — настройки проекта (портретный экран, GL Compatibility).
- `main.tscn` — главная сцена.
- `scripts/main.gd` — мир: 5 зон 2400×5200, камни 1–150 по той же геометрии,
  что и веб-версия, тропа от стартового лагеря, пирамида у старта, кубик,
  ходьба (виртуальный джойстик слева + WASD/стрелки), коллизии, ловушки.
- `scripts/player.gd` — персонаж-спрайт (вырезки из `assets/`), покачивание.
- `scripts/ui.gd` — экран выбора игроков (имена, пол, персонаж с портретом),
  HUD (кубик, подсказки, джойстик) и модалки заданий/выбора/ловушки.
- `assets/` — портреты и вырезки персонажей.
- `export_presets.cfg` — пресет экспорта Android.

## Как запустить у себя

1. Установить **Godot 4.3+** (godotengine.org) — открыть папку `godot/` через
   «Import»/«Open project».
2. Нажать F5 — игра запустится в окне редактора.

## 3D-орк: предпросмотр

В проект добавлен процедурный 3D-орк-варвар на скелете — `scripts/orc_barbarian.gd`
(тело, броня, рёв/клыки, анимация ходьбы на костях `Skeleton3D`).

Как посмотреть: открой сцену **`orc_preview.tscn`** и нажми **F6** («Запустить сцену»).
Орк будет идти на месте, а клавишами **WASD / стрелки** им можно ходить по земле.
В самой игре (2D-мир) орк пока не используется — сцена выше это отдельное демо.

## Готовый APK из GitHub Actions (скачать без установки ничего)

Каждое изменение в папке `godot/` автоматически собирает APK в облаке GitHub:

1. Открой вкладку **Actions** репозитория: https://github.com/kiril1990/IGRY_RAZUMA/actions
2. Выбери последний успешный запуск **Build Android APK** (зелёная галочка).
3. Внизу страницы, в секции **Artifacts**, скачай **`igra-razuma-apk`** — это zip-архив.
4. Распакуй его — внутри файл **`igra-razuma.apk`** (~48 МБ).

Дальше этот APK можно поставить на телефон или эмулятор (см. разделы ниже).
Ручной запуск сборки: на странице Actions кнопка **Run workflow**.

## Сборка APK на Windows (пошагово)

Один раз установить:

1. **Godot 4.3+** — с godotengine.org (zip-архив, распаковать в любое место,
   установка не нужна).
2. **JDK 17** — с adoptium.net (Temurin 17, установщик «msi»).
3. **Android Studio** — с developer.android.com (вместе с ним встанет
   Android SDK). При первом запуске Android Studio согласиться установить
   SDK Platform и Build-Tools.

Настройка в Godot (один раз):

4. Открыть папку `godot/` в Godot (File -> Open Project / Import: указать
   папку, проект подхватится).
5. **Editor -> Editor Settings -> Android**: указать пути:
   - Android SDK Path — обычно `C:\Users\<имя>\AppData\Local\Android\Sdk`
   - Java SDK Path — путь к JDK 17, напр. `C:\Program Files\Eclipse Adoptium\jdk-17...`
6. **Editor -> Manage Templates -> Download and Install** (шаблоны экспорта).

Сборка:

7. Двойной клик по `build-apk.bat` в этой папке — скрипт найдёт Godot и
   соберёт APK в `godot/builds/igra-razuma.apk`.
   (Или вручную: Project -> Export -> Android -> Export Project.)

## Эмулятор (Android Virtual Device)

1. В Android Studio: **Tools -> Device Manager -> Create device** —
   любой телефон (Pixel), образ с API 33/34, Google APIs.
2. Запустить эмулятор кнопкой Play.
3. В Godot кнопка **Remote Deploy** (иконка телефона вверху) или
   `adb install builds\igra-razuma.apk` — игра встанет на эмулятор.

## Телефон без эмулятора (быстрее)

Включить на телефоне «Отладку по USB» (Настройки -> Для разработчиков),
подключить к компьютеру. Godot сам увидит устройство: кнопка та же —
Remote Deploy наведёт игру прямо на телефон по Wi-Fi/USB. Приложение
«Godot Remote Debug» из Google Play для этого не обязателен, если собран
полный APK через build-apk.bat.

## Отладка на телефоне

Editor → Editor Settings → Network → Remote Deploy: на телефоне запустить
Godot Remote Debug (из Google Play), тогда F6/F5 в редакторе покажет игру
прямо на устройстве по Wi-Fi.
