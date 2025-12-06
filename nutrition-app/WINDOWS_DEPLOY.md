# 🪟 Деплой на Windows

## Проблема

На Windows PowerShell не может выполнить `.sh` скрипты напрямую. Используйте один из вариантов ниже.

## ✅ Решение 1: Через npm скрипты (Рекомендуется)

Команды в `package.json` теперь работают на всех платформах:

```bash
npm run deploy
```

Или через Vercel CLI:
```bash
npm run deploy:cli
```

## ✅ Решение 2: Через PowerShell скрипт

```powershell
.\deploy.ps1
```

Если получаете ошибку о политике выполнения, разрешите скрипты:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## ✅ Решение 3: Через Batch файл

```cmd
deploy.bat
```

## ✅ Решение 4: Напрямую через Vercel CLI

```bash
npx vercel --prod
```

## ✅ Решение 5: Через curl (если установлен)

```bash
curl -X POST https://api.vercel.com/v1/integrations/deploy/prj_HgqvxqZKHrcr7rnn2O8S14JzTlGN/X9YdI7jr6Z
```

Или используйте npm скрипт:
```bash
npm run deploy:hook
```

## 🎯 Самый простой способ для Windows

Просто используйте:
```bash
npm run deploy:cli
```

Это запустит `npx vercel --prod --yes` напрямую, без скриптов.

## Автоматический деплой через GitHub

Если репозиторий подключен к Vercel, просто сделайте:
```bash
git push origin main
```

Vercel автоматически задеплоит изменения.


