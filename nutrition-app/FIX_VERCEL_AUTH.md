# 🔐 Исправление ошибки авторизации Vercel

## Ошибка: "The specified token is not valid"

Эта ошибка означает, что вы не авторизованы в Vercel CLI или токен устарел.

## ✅ Решение

### Шаг 1: Авторизуйтесь в Vercel

```bash
npx vercel login
```

Это:
1. Откроет браузер
2. Попросит авторизоваться в Vercel (если не авторизованы)
3. Сохранит токен локально

### Шаг 2: Проверьте авторизацию

```bash
npx vercel whoami
```

Должно показать ваш email/username в Vercel.

### Шаг 3: Задеплойте

```bash
npm run deploy
```

Или:

```bash
npx vercel --prod
```

## 🔄 Если токен устарел

Если `vercel login` не помогает, попробуйте:

1. **Удалить старый токен:**
   ```bash
   # Windows
   del %USERPROFILE%\.vercel\auth.json
   
   # Mac/Linux
   rm ~/.vercel/auth.json
   ```

2. **Авторизоваться заново:**
   ```bash
   npx vercel login
   ```

## 📋 Альтернатива: Использовать Deploy Hook

Если не хотите использовать CLI, можно использовать Deploy Hook:

1. Vercel Dashboard → Settings → Git → Deploy Hooks
2. Создайте хук для вашего проекта
3. Используйте URL хука (но лучше просто авторизоваться через CLI)

## ✅ После авторизации

После `npx vercel login` команда `npm run deploy` будет работать автоматически.


