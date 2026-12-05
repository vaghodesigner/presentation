# Ваго Погосян — сайт-презентация

Статический сайт (HTML + CSS + JS, без сборки). Слайды 1440×768 из Figma масштабируются под любой экран, а на телефоне в портретной ориентации выстраиваются в ленту.

**Анимации работают только при наведении или клике.** Пока вы показываете слайд, на экране ничего не двигается.

## Управление
- `→` / `←`, `PageDown` / `PageUp`, пробел — следующий / предыдущий слайд
- `Home` / `End` — первый / последний слайд
- `F` — полноэкранный режим
- точки внизу — переход к любому слайду; `#3` в адресе открывает слайд 3
- клик по скриншоту — увеличенный просмотр, `Esc` — закрыть

## Картинки из Figma (положить в `assets/`)
В Figma выделите слой → Export → PNG 2x → сохраните под таким именем:

| Файл | Слой в Figma (node id) | Слайд |
|---|---|---|
| `avatar.jpg` | BF1D518C-… 2 (1:419) | 1 · Привет |
| `gfn-faq-list.png` | F.A.Q-list-down-question 2 (1:620) | GFN · Проблема |
| `gfn-metrics.png` | Metrics GFN (1:647) | GFN · Как я работал |
| `gfn-guides-phone.png` | XS 3 (1:692) | GFN · Видеогайды |
| `gfn-guides-tablet.png` | F.A.Q 2 (1:667) | GFN · Видеогайды |
| `gfn-faq-7.png` | F.A.Q 7 (1:735) | GFN · Результат |
| `gfn-faq-2.png` | F.A.Q. 2 (1:736) | GFN · Результат |
| `logo-novus.png`, `logo-regmedia.png`, `logo-cnrg.png` | логотипы в группе WORK | Достижения (по желанию) |

Пока файла нет, на его месте серая заглушка с нужным именем. Для аватара есть запасной вариант — фото с `vaghodesigner.github.io/portfolio`.

## Публикация на GitHub Pages
1. Создайте репозиторий (например, `presentation`) и загрузите в него **содержимое** этой папки: `index.html`, `style.css`, `app.js`, `.nojekyll`, `assets/`.
2. Откройте Settings → Pages → Source: **Deploy from a branch** → Branch `main`, папка `/ (root)` → Save.
3. Через 1–2 минуты сайт откроется по адресу `https://<ваш-логин>.github.io/presentation/`.

Через терминал:
```bash
cd site
git init && git add . && git commit -m "Presentation site"
git branch -M main
git remote add origin https://github.com/<ваш-логин>/presentation.git
git push -u origin main
```
