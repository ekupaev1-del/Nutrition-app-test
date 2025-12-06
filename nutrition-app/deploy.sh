#!/bin/bash
# Скрипт для деплоя на Vercel через Deploy Hook
# Используйте переменную окружения VERCEL_DEPLOY_HOOK_URL

if [ -z "$VERCEL_DEPLOY_HOOK_URL" ]; then
  echo "❌ Ошибка: VERCEL_DEPLOY_HOOK_URL не установлен"
  echo ""
  echo "Используйте один из вариантов:"
  echo "1. Установите переменную: export VERCEL_DEPLOY_HOOK_URL=ваш_url"
  echo "2. Или используйте: npm run deploy (использует Vercel CLI)"
  echo "3. Или используйте: npx vercel --prod"
  exit 1
fi

DEPLOY_HOOK_URL="$VERCEL_DEPLOY_HOOK_URL"

echo "🚀 Запуск деплоя на Vercel..."
echo ""

response=$(curl -X POST "$DEPLOY_HOOK_URL" -s)

if [ $? -eq 0 ]; then
    echo "✅ Деплой запущен успешно!"
    echo ""
    echo "📊 Ответ от Vercel:"
    echo "$response" | python3 -m json.tool 2>/dev/null || echo "$response"
    echo ""
    echo "⏳ Проверьте статус деплоя в Vercel Dashboard → Deployments"
else
    echo "❌ Ошибка при запуске деплоя"
    exit 1
fi

