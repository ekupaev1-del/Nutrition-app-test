# 🚀 Быстрый старт - Деплой на Vercel

## Для деплоя Next.js приложения на Vercel

### 1. Настройте Environment Variables в Vercel

Vercel Dashboard → Settings → Environment Variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `OPENAI_API_KEY`

### 2. Задеплойте

**Вариант A: Через npm (Deploy Hook) - Самый простой**
```bash
cd nutrition-app
npm run deploy
```

**Вариант B: Через Vercel CLI**
```bash
cd nutrition-app
npm run deploy:cli
```

**Вариант C: Автоматически через GitHub**
```bash
git push origin main
```
(Если репозиторий подключен к Vercel, деплой произойдет автоматически)

---

## Проверка

1. **Веб-приложение:** Откройте https://nutrition-app4.vercel.app
2. **API endpoints:** Проверьте работу API через браузер или Postman
3. **Интеграция:** Если используется бот, проверьте работу Mini App

---

📖 **Подробная инструкция:** [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

