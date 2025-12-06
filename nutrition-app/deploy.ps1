# PowerShell скрипт для деплоя на Vercel через Deploy Hook
# Используйте переменную окружения VERCEL_DEPLOY_HOOK_URL

if (-not $env:VERCEL_DEPLOY_HOOK_URL) {
  Write-Host "❌ Ошибка: VERCEL_DEPLOY_HOOK_URL не установлен" -ForegroundColor Red
  Write-Host ""
  Write-Host "Используйте один из вариантов:"
  Write-Host "1. Установите переменную: `$env:VERCEL_DEPLOY_HOOK_URL='ваш_url'"
  Write-Host "2. Или используйте: npm run deploy (использует Vercel CLI)"
  Write-Host "3. Или используйте: npx vercel --prod"
  exit 1
}

$DEPLOY_HOOK_URL = $env:VERCEL_DEPLOY_HOOK_URL

Write-Host "🚀 Запуск деплоя на Vercel..." -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri $DEPLOY_HOOK_URL -Method Post -ErrorAction Stop
    
    Write-Host "✅ Деплой запущен успешно!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Ответ от Vercel:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 10
    Write-Host ""
    Write-Host "⏳ Проверьте статус деплоя в Vercel Dashboard → Deployments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Ошибка при запуске деплоя" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

