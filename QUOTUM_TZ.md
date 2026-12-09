# QUOTUM — Техническое задание
> Веб-приложение для хранения и коллекционирования цитат
> Версия ТЗ: 1.0 | Готово к использованию с Claude Code

---

## 1. Обзор проекта

**Quotum** — минималистичное веб-приложение для хранения личной коллекции цитат. Решает проблему разрозненного хранения цитат (заметки, скриншоты, соцсети) — даёт единое место с удобной структурой, быстрым доступом и возможностью листать цитаты в формате карточек.

### Ключевые возможности
- Регистрация и авторизация пользователей
- Личная коллекция цитат с карточным интерфейсом
- Добавление, редактирование и удаление цитат
- Листание карточек (swipe/click)
- Поиск и фильтрация по автору, теме, настроению
- Публичные и приватные цитаты

---

## 2. Стек технологий

### Backend
| Компонент | Технология | Обоснование |
|-----------|-----------|-------------|
| Runtime | **Node.js 20+** | Широкая экосистема, хорошая поддержка |
| Framework | **Express.js** | Простой, минималистичный, без лишней магии |
| БД | **PostgreSQL 15+** | Реляционная, надёжная, хорошо для фильтраций |
| ORM | **Prisma** | Типобезопасность, простые миграции, читаемые запросы |
| Аутентификация | **JWT + bcrypt** | Stateless, без сессий на сервере |
| Валидация | **Zod** | Схемы совместимы с TypeScript |
| Язык | **TypeScript** | Типобезопасность на всём бэкенде |

### Frontend
| Компонент | Технология | Обоснование |
|-----------|-----------|-------------|
| Framework | **React 18 + Vite** | Быстрая сборка, компонентный подход |
| Язык | **TypeScript** | Единый язык с бэкендом |
| Стили | **Tailwind CSS v3** | Утилитарный CSS, быстрая вёрстка |
| State | **Zustand** | Простой глобальный стейт без бойлерплейта |
| Запросы | **TanStack Query (React Query)** | Кэширование, синхронизация с сервером |
| Роутинг | **React Router v6** | Стандарт для SPA |
| Жесты | **Framer Motion** | Анимации листания карточек |
| Иконки | **Lucide React** | Минималистичный набор SVG-иконок |
| HTTP | **Axios** | Удобные interceptors для JWT |

### Инфраструктура
| Компонент | Технология |
|-----------|-----------|
| Контейнеризация | **Docker + docker-compose** |
| Переменные окружения | **.env (dotenv)** |
| Линтер/форматтер | **ESLint + Prettier** |

---

## 3. Структура базы данных

### Таблица `users`
```sql
id          UUID PRIMARY KEY DEFAULT gen_random_uuid()
email       VARCHAR(255) UNIQUE NOT NULL
username    VARCHAR(50) UNIQUE NOT NULL
password    VARCHAR(255) NOT NULL          -- bcrypt hash
avatar_url  VARCHAR(500)
created_at  TIMESTAMP DEFAULT NOW()
updated_at  TIMESTAMP DEFAULT NOW()
```

### Таблица `quotes`
```sql
id          UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
text        TEXT NOT NULL                  -- текст цитаты
author      VARCHAR(255)                   -- автор (может быть пустым)
source      VARCHAR(500)                   -- книга, фильм, и т.д.
mood        mood_enum                      -- настроение цитаты
is_public   BOOLEAN DEFAULT FALSE          -- видна другим?
created_at  TIMESTAMP DEFAULT NOW()
updated_at  TIMESTAMP DEFAULT NOW()

-- Индексы
INDEX idx_quotes_user_id ON quotes(user_id)
INDEX idx_quotes_author ON quotes(author)
INDEX idx_quotes_mood ON quotes(mood)
INDEX idx_quotes_is_public ON quotes(is_public)
```

### Таблица `tags`
```sql
id    UUID PRIMARY KEY DEFAULT gen_random_uuid()
name  VARCHAR(100) UNIQUE NOT NULL        -- 'философия', 'мотивация', и т.д.
```

### Таблица `quote_tags` (связь M:M)
```sql
quote_id  UUID REFERENCES quotes(id) ON DELETE CASCADE
tag_id    UUID REFERENCES tags(id) ON DELETE CASCADE
PRIMARY KEY (quote_id, tag_id)
```

### Таблица `saved_quotes` (чужие сохранённые цитаты)
```sql
user_id   UUID REFERENCES users(id) ON DELETE CASCADE
quote_id  UUID REFERENCES quotes(id) ON DELETE CASCADE
saved_at  TIMESTAMP DEFAULT NOW()
PRIMARY KEY (user_id, quote_id)
```

### Enum `mood_enum`
```sql
CREATE TYPE mood_enum AS ENUM (
  'вдохновляющее',
  'философское',
  'грустное',
  'мотивирующее',
  'юмористическое',
  'романтическое',
  'мудрое'
);
```

### Prisma Schema (файл `schema.prisma`)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id         String   @id @default(uuid())
  email      String   @unique
  username   String   @unique
  password   String
  avatarUrl  String?  @map("avatar_url")
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  quotes     Quote[]
  saved      SavedQuote[]

  @@map("users")
}

model Quote {
  id        String    @id @default(uuid())
  userId    String    @map("user_id")
  text      String
  author    String?
  source    String?
  mood      Mood?
  isPublic  Boolean   @default(false) @map("is_public")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  tags      QuoteTag[]
  savedBy   SavedQuote[]

  @@index([userId])
  @@index([author])
  @@index([mood])
  @@map("quotes")
}

model Tag {
  id     String     @id @default(uuid())
  name   String     @unique
  quotes QuoteTag[]

  @@map("tags")
}

model QuoteTag {
  quoteId String @map("quote_id")
  tagId   String @map("tag_id")
  quote   Quote  @relation(fields: [quoteId], references: [id], onDelete: Cascade)
  tag     Tag    @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([quoteId, tagId])
  @@map("quote_tags")
}

model SavedQuote {
  userId   String   @map("user_id")
  quoteId  String   @map("quote_id")
  savedAt  DateTime @default(now()) @map("saved_at")
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  quote    Quote    @relation(fields: [quoteId], references: [id], onDelete: Cascade)

  @@id([userId, quoteId])
  @@map("saved_quotes")
}

enum Mood {
  INSPIRING    @map("вдохновляющее")
  PHILOSOPHICAL @map("философское")
  SAD          @map("грустное")
  MOTIVATING   @map("мотивирующее")
  HUMOROUS     @map("юмористическое")
  ROMANTIC     @map("романтическое")
  WISE         @map("мудрое")
}
```

---

## 4. Структура проекта

```
quotum/
├── docker-compose.yml
├── .env.example
├── README.md
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── index.ts                  # Точка входа, запуск сервера
│       ├── app.ts                    # Express app, middleware
│       ├── config/
│       │   └── env.ts                # Валидация переменных окружения
│       ├── middleware/
│       │   ├── auth.ts               # JWT верификация
│       │   ├── validate.ts           # Zod middleware
│       │   └── errorHandler.ts       # Централизованная обработка ошибок
│       ├── modules/
│       │   ├── auth/
│       │   │   ├── auth.router.ts
│       │   │   ├── auth.controller.ts
│       │   │   ├── auth.service.ts
│       │   │   └── auth.schema.ts    # Zod схемы
│       │   ├── quotes/
│       │   │   ├── quotes.router.ts
│       │   │   ├── quotes.controller.ts
│       │   │   ├── quotes.service.ts
│       │   │   └── quotes.schema.ts
│       │   ├── tags/
│       │   │   ├── tags.router.ts
│       │   │   ├── tags.controller.ts
│       │   │   └── tags.service.ts
│       │   └── users/
│       │       ├── users.router.ts
│       │       ├── users.controller.ts
│       │       └── users.service.ts
│       └── lib/
│           ├── prisma.ts             # Prisma Client singleton
│           └── jwt.ts                # JWT утилиты
│
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api/
        │   ├── client.ts             # Axios с interceptors
        │   ├── auth.api.ts
        │   ├── quotes.api.ts
        │   └── tags.api.ts
        ├── store/
        │   └── authStore.ts          # Zustand: пользователь, токен
        ├── hooks/
        │   ├── useQuotes.ts          # React Query хуки
        │   ├── useAuth.ts
        │   └── useTags.ts
        ├── pages/
        │   ├── LoginPage.tsx
        │   ├── RegisterPage.tsx
        │   ├── DeckPage.tsx          # Главная: листание карточек
        │   ├── CollectionPage.tsx    # Вся коллекция списком/сеткой
        │   ├── DiscoverPage.tsx      # Публичные цитаты других
        │   └── ProfilePage.tsx
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.tsx
        │   │   └── Layout.tsx
        │   ├── quotes/
        │   │   ├── QuoteCard.tsx     # Одна карточка цитаты
        │   │   ├── QuoteDeck.tsx     # Стопка карточек с анимацией
        │   │   ├── QuoteForm.tsx     # Форма добавления/редактирования
        │   │   ├── QuoteGrid.tsx     # Сетка для коллекции
        │   │   └── QuoteFilters.tsx  # Фильтры: автор, тег, настроение
        │   └── ui/
        │       ├── Button.tsx
        │       ├── Input.tsx
        │       ├── Badge.tsx
        │       ├── Modal.tsx
        │       └── EmptyState.tsx
        └── types/
            └── index.ts              # TypeScript типы
```

---

## 5. API Endpoints

### Аутентификация
```
POST   /api/auth/register     Регистрация
POST   /api/auth/login        Вход
POST   /api/auth/refresh      Обновление токена
POST   /api/auth/logout       Выход
```

### Цитаты (требуют JWT)
```
GET    /api/quotes                 Мои цитаты (с пагинацией и фильтрами)
GET    /api/quotes/:id             Одна цитата
POST   /api/quotes                 Создать цитату
PATCH  /api/quotes/:id             Обновить цитату
DELETE /api/quotes/:id             Удалить цитату

GET    /api/quotes/deck            Следующие N карточек для листания
POST   /api/quotes/:id/save        Сохранить чужую цитату
DELETE /api/quotes/:id/save        Убрать из сохранённых
GET    /api/quotes/saved           Мои сохранённые цитаты
```

### Публичное
```
GET    /api/discover               Публичные цитаты (с фильтрами)
GET    /api/discover/random        Случайная публичная цитата
```

### Теги и авторы
```
GET    /api/tags                   Все теги (популярные первыми)
GET    /api/quotes/authors         Авторы из моей коллекции
```

### Query параметры для GET /api/quotes
```
?author=Толстой
?mood=INSPIRING
?tags=философия,жизнь
?search=текст для полнотекстового поиска
?isPublic=true
?page=1&limit=20
?sort=createdAt|author   (по умолчанию: createdAt DESC)
```

---

## 6. Аутентификация и безопасность

- Пароли хешируются через **bcrypt** (cost factor 12)
- **Access token**: JWT, срок жизни 15 минут
- **Refresh token**: JWT, срок жизни 7 дней, хранится в httpOnly cookie
- Middleware `auth.ts` проверяет Bearer токен на каждом защищённом маршруте
- На фронте Axios interceptor автоматически обновляет access token при 401
- Все запросы к чужим ресурсам проверяются на владение (`userId === quote.userId`)
- Rate limiting: 100 запросов / 15 минут на IP (пакет `express-rate-limit`)
- CORS настроен только на домен фронтенда

---

## 7. Описание страниц и UX

### DeckPage — главная страница (листание карточек)
- Центральная карточка с цитатой: текст, автор, теги, настроение
- Стрелки влево/вправо для переключения (и жест свайпа на мобиле)
- Кнопки: «Сохранить», «Поделиться», «Удалить» (если своя)
- FAB-кнопка «+» для добавления новой цитаты
- При достижении конца — загрузка следующего батча (infinite)

### CollectionPage — вся коллекция
- Переключение: сетка / список
- Фильтры вверху: автор (dropdown), теги (мультивыбор), настроение (иконки)
- Строка поиска по тексту
- Карточки с превью; клик — открытие в модале

### DiscoverPage — публичные цитаты
- Лента публичных цитат других пользователей
- Можно сохранить себе

### ProfilePage
- Аватар, имя, статистика (цитат добавлено, сохранено)
- Смена пароля

---

## 8. Дизайн-система

### Цветовая палитра (CSS переменные)
```css
--color-bg:        #FAFAF8;    /* тёплый белый фон */
--color-surface:   #FFFFFF;    /* карточки */
--color-border:    #E8E6E0;    /* разделители */
--color-text-primary:   #1A1916;
--color-text-secondary: #6B6860;
--color-text-muted:     #9B9890;
--color-accent:    #4A6741;    /* шалфейный зелёный — акцент */
--color-accent-light: #EBF0E9; /* фон акцентных элементов */
```

### Типографика
- Заголовки: **Playfair Display** (serif, Google Fonts)
- Текст интерфейса: **Inter** (sans-serif)
- Размеры: 14px / 16px / 20px / 28px / 36px

### Принципы
- Максимально чистый интерфейс, никаких лишних элементов
- Карточка цитаты: белая, мягкая тень, скруглённые углы (12px)
- Анимации: плавные, 200-300ms, без агрессивности
- Мобильная адаптация — полностью отзывчивый дизайн

---

## 9. Переменные окружения

### Backend `.env`
```env
# База данных
DATABASE_URL="postgresql://quotum:password@localhost:5432/quotum"

# JWT
JWT_SECRET="your-very-secret-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Сервер
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

### Frontend `.env`
```env
VITE_API_URL="http://localhost:3001/api"
```

---

## 10. Docker Compose

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: quotum
      POSTGRES_PASSWORD: password
      POSTGRES_DB: quotum
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://quotum:password@postgres:5432/quotum
    depends_on:
      - postgres
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
```

---

## 11. Команды для запуска с Claude Code

Вставьте этот промпт в Claude Code:

```
Реализуй веб-приложение Quotum согласно техническому заданию.

Начни с backend:
1. Инициализируй Node.js + TypeScript + Express проект в папке backend/
2. Установи зависимости: express, prisma, @prisma/client, zod, bcrypt, jsonwebtoken, cors, express-rate-limit, cookie-parser
3. Создай prisma/schema.prisma согласно ТЗ (раздел 3)
4. Реализуй модули auth, quotes, tags, users (раздел 4)
5. Запусти миграции: npx prisma migrate dev

Затем frontend:
1. Создай Vite + React + TypeScript проект в папке frontend/
2. Установи: tailwindcss, @tanstack/react-query, zustand, axios, react-router-dom, framer-motion, lucide-react
3. Реализуй страницы: DeckPage, CollectionPage, LoginPage, RegisterPage (раздел 7)
4. Реализуй компоненты QuoteCard, QuoteDeck, QuoteForm, QuoteFilters (раздел 4)
5. Настрой Axios interceptors для JWT refresh

Используй TypeScript везде. Придерживайся структуры из раздела 4.
Дизайн — минималистичный, цвета из раздела 8.
```

---

## 12. Порядок разработки (рекомендуемый)

1. **Docker Compose** — поднять PostgreSQL локально
2. **Prisma schema** + миграции
3. **Auth модуль** (register, login, refresh, middleware)
4. **Quotes CRUD** (create, read, update, delete + фильтрация)
5. **Tags API**
6. **Frontend auth** (страницы входа/регистрации, Zustand store, axios interceptors)
7. **DeckPage** (листание карточек с Framer Motion)
8. **CollectionPage** (сетка + фильтры)
9. **QuoteForm** (добавление/редактирование)
10. **DiscoverPage** (публичные цитаты)
11. **Полировка** (адаптив, анимации, пустые состояния)

---

*Quotum v1.0 — ТЗ готово к реализации с Claude Code*
