#!/bin/bash
# Скрипт для настройки Telegram webhook

BOT_TOKEN="${TELEGRAM_BOT_TOKEN}"
WEBHOOK_URL="${WEBHOOK_URL:-https://nutrition-app4.vercel.app/api/telegram/webhook}"

if [ -z "$BOT_TOKEN" ]; then
  echo "❌ Ошибка: TELEGRAM_BOT_TOKEN не установлен"
  echo "   Установите переменную окружения:"
  echo "   export TELEGRAM_BOT_TOKEN=ваш_токен"
  echo ""
  echo "   Или передайте напрямую:"
  echo "   TELEGRAM_BOT_TOKEN=ваш_токен ./setup-webhook.sh"
  exit 1
fi

echo "🔧 Настройка webhook для бота..."
echo "📍 URL: $WEBHOOK_URL"
echo ""

# Устанавливаем webhook
response=$(curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${WEBHOOK_URL}\"}")

echo "📤 Ответ от Telegram API:"
echo "$response" | python3 -m json.tool 2>/dev/null || echo "$response"
echo ""

# Проверяем информацию о webhook
echo "📋 Текущая информация о webhook:"
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo" | python3 -m json.tool 2>/dev/null || \
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo"

echo ""
echo "✅ Готово!"


