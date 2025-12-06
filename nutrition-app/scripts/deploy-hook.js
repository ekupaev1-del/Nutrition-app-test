#!/usr/bin/env node
// Кроссплатформенный скрипт для деплоя на Vercel через Deploy Hook
// Используйте переменную окружения VERCEL_DEPLOY_HOOK_URL для указания URL

const https = require('https');

const DEPLOY_HOOK_URL = process.env.VERCEL_DEPLOY_HOOK_URL;

if (!DEPLOY_HOOK_URL) {
  console.error('❌ Ошибка: VERCEL_DEPLOY_HOOK_URL не установлен');
  console.error('');
  console.error('Используйте один из вариантов:');
  console.error('1. Установите переменную: export VERCEL_DEPLOY_HOOK_URL=ваш_url');
  console.error('2. Или используйте: npm run deploy (использует Vercel CLI)');
  console.error('3. Или используйте: npx vercel --prod');
  process.exit(1);
}

console.log('🚀 Запуск деплоя на Vercel...\n');

const url = new URL(DEPLOY_HOOK_URL);
const options = {
  hostname: url.hostname,
  path: url.pathname,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200 || res.statusCode === 201) {
      console.log('✅ Деплой запущен успешно!\n');
      console.log('📊 Ответ от Vercel:');
      try {
        const json = JSON.parse(data);
        console.log(JSON.stringify(json, null, 2));
      } catch (e) {
        console.log(data);
      }
      console.log('\n⏳ Проверьте статус деплоя в Vercel Dashboard → Deployments');
    } else {
      console.error('❌ Ошибка при запуске деплоя');
      console.error(`Статус: ${res.statusCode}`);
      console.error(data);
      process.exit(1);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Ошибка при запуске деплоя:', error.message);
  process.exit(1);
});

req.end();

