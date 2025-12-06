# 🚀 Инструкция по деплою

## ⚠️ ВАЖНО: Выбор проекта

**По умолчанию используется Vercel CLI**, который автоматически определяет проект из текущей директории.

Если у вас несколько проектов в Vercel, убедитесь что:
1. Вы находитесь в правильной директории проекта
2. Или явно укажите проект через `--scope` флаг

## ✅ Рекомендуемый способ (работает на всех платформах)

```bash
npm run deploy
```

Это запустит `npx vercel --prod --yes` и автоматически определит ваш проект.

## 📋 Другие способы

### Через Vercel CLI напрямую:

```bash
npx vercel --prod
```

### Preview деплой (для тестирования):

```bash
npm run deploy:preview
```

Или:
```bash
npx vercel
```

## 🔗 Использование Deploy Hook (опционально)

Если вы хотите использовать Deploy Hook вместо CLI:

1. **Создайте Deploy Hook в Vercel:**
   - Vercel Dashboard → Settings → Git → Deploy Hooks
   - Создайте новый хук для вашего **тестового** проекта
   - Скопируйте URL

2. **Установите переменную окружения:**
   ```bash
   # Windows PowerShell
   $env:VERCEL_DEPLOY_HOOK_URL="ваш_url_хука"
   
   # Windows CMD
   set VERCEL_DEPLOY_HOOK_URL=ваш_url_хука
   
   # Mac/Linux
   export VERCEL_DEPLOY_HOOK_URL=ваш_url_хука
   ```

3. **Используйте скрипт:**
   ```bash
   # Windows
   .\deploy.ps1
   # или
   deploy.bat
   
   # Mac/Linux
   ./deploy.sh
   
   # Или через Node.js скрипт (кроссплатформенно)
   node scripts/deploy-hook.js
   ```

## 🎯 Какой способ выбрать?

- **`npm run deploy`** - самый простой, автоматически определяет проект ✅
- **Deploy Hook** - если нужен автоматический деплой без CLI
- **Vercel CLI** - если нужен контроль над процессом

## ⚠️ Проверка проекта перед деплоем

Перед деплоем убедитесь, что вы деплоите в правильный проект:

```bash
npx vercel whoami
npx vercel ls
```

Это покажет список ваших проектов.


