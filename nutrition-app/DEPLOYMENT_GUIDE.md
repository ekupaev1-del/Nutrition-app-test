# Инструкция по деплою на Vercel

## 📋 Содержание

1. [Переменные окружения](#переменные-окружения)
2. [Деплой Next.js приложения на Vercel](#деплой-nextjs-приложения-на-vercel)
3. [Проверка работоспособности](#проверка-работоспособности)

---

## 🔐 Переменные окружения

### Для Next.js приложения на Vercel

В Vercel Dashboard → Settings → Environment Variables добавьте:

```env
SUPABASE_URL=https://ваш-проект.supabase.co
SUPABASE_SERVICE_ROLE_KEY=ваш_service_role_key
TELEGRAM_BOT_TOKEN=ваш_telegram_bot_token
OPENAI_API_KEY=sk-ваш_openai_api_key
```

**Важно:** Для локальной разработки создайте файл `.env.local` в корне проекта `nutrition-app/` с теми же переменными.

---

## 🚀 Деплой Next.js приложения на Vercel

### Вариант 1: Deploy Hook (рекомендуется)

1. **Создайте Deploy Hook в Vercel:**
   - Откройте Vercel Dashboard → Settings → Git → Deploy Hooks
   - Создайте новый хук:
     - Name: `Manual Deploy`
     - Branch: `main`
   - Скопируйте URL хука

2. **Используйте скрипт деплоя:**
   ```bash
   cd nutrition-app
   ./deploy.sh
   ```

   Или вручную:
   ```bash
   curl -X POST https://api.vercel.com/v1/integrations/deploy/prj_.../...
   ```

### Вариант 2: Vercel CLI

1. **Установите Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Авторизуйтесь:**
   ```bash
   npx vercel login
   ```

3. **Задеплойте:**
   ```bash
   cd nutrition-app
   npx vercel --prod
   ```

   Или используйте скрипт:
   ```bash
   ./deploy-cli.sh
   ```

### Вариант 3: Автоматический деплой через GitHub

1. **Подключите репозиторий в Vercel:**
   - Vercel Dashboard → Add New Project
   - Выберите ваш GitHub репозиторий
   - Настройте:
     - Framework Preset: Next.js
     - Root Directory: `nutrition-app`
     - Build Command: `npm run build`
     - Output Directory: `.next`

2. **Добавьте Environment Variables:**
   - Settings → Environment Variables
   - Добавьте все переменные для Production, Preview и Development

3. **Автодеплой будет работать при каждом push в `main`**

---

## ✅ Проверка работоспособности

### Проверка Next.js приложения:

1. **Откройте ваш сайт на Vercel:**
   ```
   https://nutrition-app4.vercel.app
   ```

2. **Проверьте API endpoints:**
   - `/api/user/create` - создание пользователя
   - `/api/save` - сохранение анкеты
   - `/api/meals` - получение приёмов пищи

3. **Проверьте интеграцию с ботом:**
   - Заполните анкету через Mini App в боте
   - Проверьте, что данные сохраняются в Supabase

---

## 🔧 Устранение проблем

### Next.js приложение не деплоится:

1. **Проверьте Environment Variables в Vercel Dashboard**

2. **Проверьте логи билда в Vercel Dashboard → Deployments**

3. **Проверьте, что все переменные окружения добавлены для Production**

---

## 📝 Чеклист перед деплоем

- [ ] Все переменные окружения настроены
- [ ] Environment Variables добавлены в Vercel (Production, Preview, Development)
- [ ] Next.js приложение задеплоено на Vercel
- [ ] Сайт открывается и работает корректно
- [ ] API endpoints отвечают правильно
- [ ] Интеграция с ботом работает (если используется)

---

## 🔗 Полезные ссылки

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Supabase Dashboard](https://app.supabase.com)
- [OpenAI API Keys](https://platform.openai.com/api-keys)
- [Vercel CLI Documentation](https://vercel.com/docs/cli)

