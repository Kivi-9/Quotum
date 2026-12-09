# Quotum — Project Handoff

## Что это за проект

**Quotum** — веб-приложение для сбора и хранения цитат. Пользователь регистрируется,
добавляет цитаты с автором, источником, тегами и настроением, листает их в виде
карточек-«колоды» (deck), ищет в коллекции, делится публичными цитатами в разделе
«Открыть».

---

## Стек

| Слой | Технологии |
|---|---|
| **Frontend** | React 18 + TypeScript, Vite, Tailwind CSS, framer-motion, React Query, Zustand, Axios |
| **Backend** | Node.js 20 + TypeScript, Express, Prisma 5 ORM, PostgreSQL 15, JWT (access 15 min / refresh 7 days), Zod-валидация |
| **Инфра** | Docker Compose (postgres + backend + frontend), Debian-based image (`node:20-slim`) |
| **Тесты** | Python 3.10, pytest, Selenium 4, ChromeDriver (webdriver-manager) |

---

## Структура репозитория

```
D:\Quotum\
├── backend/
│   ├── src/
│   │   ├── app.ts                   # Express, CORS, rate-limit, роутеры
│   │   ├── index.ts                 # Запуск сервера
│   │   ├── config/env.ts            # Zod-валидация env-переменных
│   │   ├── lib/{prisma,jwt}.ts      # Prisma-клиент и JWT-хелперы
│   │   ├── middleware/              # auth, validate, errorHandler
│   │   └── modules/
│   │       ├── auth/                # register / login / refresh / logout
│   │       ├── quotes/              # CRUD + поиск + публичные + deck
│   │       ├── tags/                # список тегов
│   │       └── users/               # профиль
│   ├── prisma/schema.prisma
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                     # auth.api.ts, quotes.api.ts, tags.api.ts
│   │   ├── hooks/                   # useAuth, useQuotes, useTags
│   │   ├── pages/                   # Login, Register, Deck, Collection, Profile, Discover
│   │   ├── components/
│   │   │   ├── quotes/              # QuoteCard, QuoteForm, QuoteDeck, QuoteGrid, QuoteFilters
│   │   │   └── ui/                  # Modal, Button, EmptyState и др.
│   │   ├── store/authStore.ts       # Zustand: user + token
│   │   └── types/index.ts
│   └── Dockerfile
├── tests/
│   ├── test_quotum.py               # 13 E2E Selenium-тестов
│   └── conftest.py                  # порядок запуска TC-01 → TC-13
├── docker-compose.yml
└── handoff.md                       # этот файл
```

---

## Запуск проекта

### Предусловия
- Docker Desktop запущен
- Python 3.10+, `pip install pytest selenium webdriver-manager`
- Chrome установлен

### Старт

```bash
# Поднять всё
docker compose up -d

# Убедиться что бэкенд готов (возвращает 200)
curl http://localhost:3001/api/health

# Запустить тесты с видимым браузером
cd D:\Quotum
py -m pytest tests/test_quotum.py -v
```

### Важно при перезапуске бэкенда

```bash
# После изменений backend/src/* — пересобрать образ:
docker compose build backend
docker compose up -d --force-recreate --renew-anon-volumes backend
```

`--renew-anon-volumes` обязателен, иначе старый `node_modules` из предыдущего
анонимного тома сохраняется.

---

## Принятые архитектурные решения

### Backend / Docker

| Решение | Причина |
|---|---|
| `FROM node:20-slim` (Debian) вместо Alpine | Prisma 5 binary engine требует OpenSSL 3.x (`libssl.so.3`). Alpine не совместим — `libssl.so.1.1` отсутствует. |
| `engineType = "binary"` + `binaryTargets = ["native", "debian-openssl-3.0.x"]` в schema.prisma | Library engine (`.so.node`) имеет проблемы с OpenSSL-версиями в контейнерах. Binary engine стабильнее. |
| `CMD ["sh", "-c", "npm run build && npm start"]` в Dockerfile | `docker-compose.yml` монтирует `./backend:/app`, что перекрывает скомпилированный `dist/` из образа хостовой версией. Компиляция при каждом старте гарантирует, что контейнер всегда запускает код из актуальных исходников. |
| `RATE_LIMIT_MAX` env-переменная, default 500 | Исходный `max: 100` за 15 минут выбирался за ~2 запуска тестов (каждый прогон ~80-100 запросов). 500 даёт запас на 5+ прогонов подряд. |
| `anon volume /app/node_modules` | Изолирует node_modules контейнера от хостовых. Без него Prisma engine с host'а (32-bit Visual Studio node) попадал в контейнер. |

### Frontend

| Решение | Причина |
|---|---|
| framer-motion + `createPortal` для модалей | Стандартный выбор. Но это создаёт сложности для Selenium: `is_displayed()` может возвращать `false` на элементах в порталах. |
| React Query (TanStack Query) | Кэш + инвалидация. После мутации (create/update/delete) React Query рефетчит данные автоматически. |
| Zustand для auth-состояния | Лёгкий глобальный стор для `user` и JWT-токенов. |
| Tailwind CSS | Utility-first, все стили инлайн. |

### Тесты

| Решение | Причина |
|---|---|
| `session`-scoped Chrome driver | Один браузер на весь прогон, состояние сохраняется между тестами (auth, cookies). |
| JS-fill через `HTMLInputElement.prototype` setter + dispatchEvent | Selenium `send_keys` не триггерит React `onChange` у controlled-компонентов. Нативный сеттер + synthetic events обходит это. |
| JS-клик вместо `element.click()` для кнопок в порталах | `EC.element_to_be_clickable` / `.click()` нестабилен для элементов в framer-motion порталах — `is_displayed()` может вернуть `false`. |
| Кнопка тега «Добавить» вместо Enter | `send_keys(Keys.RETURN)` в `<input>` внутри формы вызывает нативный сабмит браузера, обходя React `e.preventDefault()`. |
| Form-scoped XPath для submit: `//form[.//textarea[...]]//button[@type='submit']` | На странице «Колода» при пустой колоде есть две кнопки: EmptyState «Добавить цитату» (тоже `type="submit"` по умолчанию) и кнопка формы. Без скоупа XPath выбирает неверную. |
| `normalize-space()` вместо `text()` для счётчика колоды | React рендерит `{index+1} / {quotes.length}` как несколько text-нод. `text()` в XPath возвращает только первую (`"1"`), `normalize-space()` — конкатенацию всех (`"1 / 2"`). |
| `p.w.until(lambda d: fragment not in body.text)` для TC-09 | Фиксированный `time.sleep(1.0)` недостаточен: React Query делает рефетч после мутации, что занимает переменное время. |

---

## Текущие ограничения

1. **Компиляция при старте**: `npm run build` при каждом старте контейнера добавляет ~5-10 сек. В production следует убрать bind-mount `./backend:/app` и использовать только собранный образ.

2. **Нет refresh token rotation**: JWT access-токен живёт 15 минут. Если тест-прогон займёт >15 минут (e.g. при отладке с паузами), API-вызовы начнут возвращать 401. Решение: увеличить `JWT_EXPIRES_IN` в `docker-compose.yml` для тестового окружения.

3. **Rate limit 500/15 мин**: Достаточно для разработки. Для нагрузочного тестирования или CI-матриц (параллельные прогоны) может быть мало. Установить `RATE_LIMIT_MAX=0` чтобы отключить полностью.

4. **Тесты зависимы по состоянию**: TC-01..TC-13 выполняются в одном браузере последовательно. Если упал TC-05, все последующие упадут тоже (нет главной цитаты). При отладке отдельных тестов нужно запускать с самого начала.

5. **Нет CI/CD**: Тесты запускаются только вручную. GitHub Actions / GitLab CI не настроены.

6. **Нет тестов безопасности**: Отсутствуют тесты на XSS, SQL-injection, rate-limit bypass.

7. **Avatars не реализованы**: Поле `avatarUrl` в схеме есть, но загрузка аватара в UI отсутствует.

8. **`confirm()` диалог для удаления**: В `CollectionPage.tsx` и `DeckPage.tsx` используется нативный `window.confirm()`. При потере фокуса Chrome (например, пользователь кликнул в другое окно во время теста) диалог может автоматически dismiss'иться. Решение: заменить на кастомный modal-диалог подтверждения.

---

## Что нужно сделать дальше

### Приоритет: высокий

- [ ] **Заменить `confirm()` на кастомный диалог** (`CollectionPage.tsx:69`, `DeckPage.tsx:45`) — нативный `confirm` нестабилен при автоматизации и блокирует JS-поток.
- [ ] **Настроить CI** (GitHub Actions): `docker compose up -d`, `pip install`, `HEADLESS=1 pytest tests/test_quotum.py`.
- [ ] **Увеличить `JWT_EXPIRES_IN`** для тестового окружения (например, `2h`) чтобы убрать риск 401 при долгом прогоне.

### Приоритет: средний

- [ ] **Убрать bind-mount `./backend:/app` в production**-конфигурации (отдельный `docker-compose.prod.yml`). Сейчас каждый старт перекомпилирует TypeScript — приемлемо для dev, но не для prod.
- [ ] **Реализовать загрузку аватара** (поле `avatarUrl` уже в схеме, нужен endpoint и UI).
- [ ] **Добавить тест TC-14: сохранение чужой цитаты** (кнопка Save в Discover — UI есть, тест отсутствует).
- [ ] **Pagination в тестах**: сейчас тесты неявно полагаются на то, что все цитаты в первой странице (лимит 20). Добавить проверку пагинации явно.

### Приоритет: низкий

- [ ] **Параметризовать BASE_URL в docker-compose** через `.env`-файл вместо хардкода.
- [ ] **Логирование**: добавить structured logging (winston/pino) в бэкенд.
- [ ] **Тесты производительности**: проверить поведение при >100 цитат у одного пользователя (пагинация, бесконечная прокрутка в Deck).

---

## Быстрые команды

```bash
# Запустить все тесты (видимый браузер)
cd D:\Quotum && py -m pytest tests/test_quotum.py -v

# Запустить в headless-режиме (CI)
set HEADLESS=1 && py -m pytest tests/test_quotum.py -v

# Запустить один тест
py -m pytest tests/test_quotum.py::TestQuotum::test_09_delete_quote -v

# Пересобрать и перезапустить бэкенд после изменений src/
docker compose build backend && docker compose up -d --force-recreate --renew-anon-volumes backend

# Посмотреть логи бэкенда
docker compose logs backend --tail=50

# Сбросить базу данных (осторожно: удаляет все данные)
docker compose down -v && docker compose up -d

# Проверить health бэкенда
curl http://localhost:3001/api/health
```

---

## Текущий статус тестов

**13/13 зелёных**, два последовательных прогона подряд. Время прогона: ~47 секунд.

```
TC-01  register_success              ✅ PASS
TC-02  register_duplicate_email      ✅ PASS
TC-03  login_success                 ✅ PASS
TC-04  login_wrong_password          ✅ PASS
TC-05  add_quote                     ✅ PASS
TC-06  deck_navigation               ✅ PASS
TC-07  collection_search             ✅ PASS
TC-08  edit_quote                    ✅ PASS
TC-09  delete_quote                  ✅ PASS
TC-10  public_quote_in_discover      ✅ PASS
TC-11  profile_page                  ✅ PASS
TC-12  logout                        ✅ PASS
TC-13  protected_routes              ✅ PASS
```
