# 🚀 Команды для деплоя на Vercel

## ⚠️ ВАЖНО: Выбор проекта

**По умолчанию используется Vercel CLI**, который автоматически определяет проект. Убедитесь, что вы деплоите в правильный проект!

## Вариант 1: Через npm скрипт - Самый простой (РЕКОМЕНДУЕТСЯ)

```bash
cd nutrition-app
npm run deploy
```

Это работает на всех платформах (Windows, Mac, Linux) и использует Vercel CLI, который автоматически определит ваш проект.

---

## Вариант 2: Через Vercel CLI напрямую

### ⚠️ Первый раз (ОБЯЗАТЕЛЬНО нужна авторизация):

```bash
cd nutrition-app
npx vercel login
```

Это откроет браузер для авторизации в Vercel. После авторизации токен сохранится.

### Затем деплой:

```bash
cd nutrition-app
npx vercel --prod
```

Или с автоматическим подтверждением:

```bash
cd nutrition-app
npx vercel --prod --yes
```

### Если видите ошибку "The specified token is not valid":

Выполните:
```bash
npx vercel login
```

Это обновит токен авторизации.

---

## Вариант 3: Автоматический деплой через GitHub

Если репозиторий подключен к Vercel, просто сделайте:

```bash
git add .
git commit -m "Update"
git push origin main
```

Vercel автоматически задеплоит изменения.

---

## Быстрая справка

| Команда | Описание |
|---------|----------|
| `npm run deploy` | Деплой в production через Vercel CLI (автоматически определяет проект) ✅ |
| `npm run deploy:preview` | Деплой в preview окружение |
| `npx vercel --prod` | Прямой деплой в production через CLI |
| `npx vercel` | Деплой в preview окружение |

---

## 🪟 Для Windows пользователей

Если `npm run deploy` не работает, используйте:
```bash
npm run deploy:cli
```

Или напрямую:
```bash
npx vercel --prod
```

Подробнее: [WINDOWS_DEPLOY.md](./WINDOWS_DEPLOY.md)

---

## ⚠️ Важно перед деплоем

Убедитесь, что в Vercel Dashboard → Settings → Environment Variables добавлены все переменные:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `OPENAI_API_KEY`

---

## Проверка после деплоя

Откройте ваш сайт:
```
https://nutrition-app4.vercel.app
```

Или проверьте статус в Vercel Dashboard → Deployments

