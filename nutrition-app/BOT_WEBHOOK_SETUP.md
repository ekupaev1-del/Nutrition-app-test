# 🤖 Настройка Telegram Webhook для бота на Vercel

## Проблема

Бот использует `bot.launch()` (long polling), который требует постоянно работающий процесс. Vercel - это serverless платформа, поэтому нужно использовать **webhook** вместо long polling.

## Решение

Создан API endpoint `/api/telegram/webhook` для обработки обновлений от Telegram.

## Шаги настройки

### 1. Задеплойте приложение на Vercel

```bash
cd nutrition-app
npm run deploy
```

Или через CLI:
```bash
npm run deploy:cli
```

### 2. Получите URL вашего webhook endpoint

После деплоя ваш webhook URL будет:
```
https://nutrition-app4.vercel.app/api/telegram/webhook
```

(Замените на ваш реальный домен Vercel)

### 3. Настройте webhook в Telegram

Отправьте запрос к Telegram API для установки webhook:

```bash
curl -X POST "https://api.telegram.org/bot<ВАШ_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://nutrition-app4.vercel.app/api/telegram/webhook"
  }'
```

Или через браузер откройте:
```
https://api.telegram.org/bot<ВАШ_BOT_TOKEN>/setWebhook?url=https://nutrition-app4.vercel.app/api/telegram/webhook
```

### 4. Проверьте, что webhook установлен

```bash
curl "https://api.telegram.org/bot<ВАШ_BOT_TOKEN>/getWebhookInfo"
```

Должен вернуть информацию о webhook, включая URL.

### 5. Отключите long polling (если бот запущен локально)

Если бот запущен где-то локально с `bot.launch()`, остановите его. Webhook работает независимо.

## Автоматическая настройка через скрипт

Создайте файл `setup-webhook.sh`:

```bash
#!/bin/bash

BOT_TOKEN="ваш_telegram_bot_token"
WEBHOOK_URL="https://nutrition-app4.vercel.app/api/telegram/webhook"

echo "🔧 Настройка webhook для бота..."
echo ""

response=$(curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${WEBHOOK_URL}\"}")

echo "Ответ от Telegram:"
echo "$response" | python3 -m json.tool 2>/dev/null || echo "$response"
echo ""

echo "✅ Webhook настроен!"
echo "📋 Проверка:"
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo" | python3 -m json.tool 2>/dev/null
```

Запустите:
```bash
chmod +x setup-webhook.sh
./setup-webhook.sh
```

## Проверка работы

1. Отправьте боту команду `/start` в Telegram
2. Проверьте логи в Vercel Dashboard → Logs
3. Бот должен ответить

## Устранение проблем

### Webhook не работает

1. **Проверьте Environment Variables в Vercel:**
   - `TELEGRAM_BOT_TOKEN`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`

2. **Проверьте логи в Vercel Dashboard → Logs**

3. **Проверьте, что webhook установлен:**
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
   ```

4. **Проверьте, что endpoint доступен:**
   ```bash
   curl "https://nutrition-app4.vercel.app/api/telegram/webhook"
   ```
   Должен вернуть `{"message":"Telegram webhook endpoint","status":"ready"}`

### Бот не отвечает

1. Проверьте логи в Vercel Dashboard
2. Убедитесь, что все переменные окружения установлены
3. Проверьте, что webhook URL правильный и доступен

## Важно

⚠️ **Текущая реализация webhook содержит только базовую обработку `/start` команды.**

Для полной функциональности нужно:
- Перенести всю логику из `bot/bot.ts` в webhook endpoint
- Или создать отдельные API routes для разных типов обновлений
- Или использовать библиотеку для разделения логики

**Для тестового бота текущая реализация достаточна для проверки работы webhook.**


