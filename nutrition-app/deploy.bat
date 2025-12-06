@echo off
REM Batch скрипт для деплоя на Vercel через Deploy Hook
REM Используйте переменную окружения VERCEL_DEPLOY_HOOK_URL

if "%VERCEL_DEPLOY_HOOK_URL%"=="" (
    echo ❌ Ошибка: VERCEL_DEPLOY_HOOK_URL не установлен
    echo.
    echo Используйте один из вариантов:
    echo 1. Установите переменную: set VERCEL_DEPLOY_HOOK_URL=ваш_url
    echo 2. Или используйте: npm run deploy (использует Vercel CLI)
    echo 3. Или используйте: npx vercel --prod
    exit /b 1
)

set DEPLOY_HOOK_URL=%VERCEL_DEPLOY_HOOK_URL%

echo 🚀 Запуск деплоя на Vercel...
echo.

curl -X POST "%DEPLOY_HOOK_URL%" -s

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Деплой запущен успешно!
    echo.
    echo ⏳ Проверьте статус деплоя в Vercel Dashboard → Deployments
) else (
    echo.
    echo ❌ Ошибка при запуске деплоя
    exit /b 1
)

