Write-Host "Testing Translation API..." -ForegroundColor Green
Write-Host "===========================" -ForegroundColor Green

# Test 1: Get supported languages
Write-Host "`nTest 1: Getting supported languages..." -ForegroundColor Yellow
$languages = Invoke-RestMethod -Uri "http://localhost:5000/api/translation/languages" -Method Get
Write-Host "Success: $($languages.success)"
Write-Host "Number of languages: $($languages.count)"
Write-Host "First 5 languages:"
$languages.languages[0..4] | ForEach-Object { Write-Host "  $($_.flag) $($_.code): $($_.name)" }

# Test 2: Test translation to Hindi
Write-Host "`nTest 2: Translating to Hindi..." -ForegroundColor Yellow
$translationRequest = @{
    text = "Hello, how are you today?"
    targetLang = "hi"
    sourceLang = "en"
} | ConvertTo-Json

$translation = Invoke-RestMethod -Uri "http://localhost:5000/api/translation/translate" `
  -Method Post `
  -ContentType "application/json" `
  -Body $translationRequest
Write-Host "Success: $($translation.success)"
Write-Host "Original: $($translation.translation.originalText)"
Write-Host "Translated: $($translation.translation.translatedText)"
Write-Host "Target Language: $($translation.translation.targetLanguage)"

# Test 3: Test language detection
Write-Host "`nTest 3: Detecting language..." -ForegroundColor Yellow
$detectionRequest = @{
    text = "??????, ?? ???? ????"
} | ConvertTo-Json

$detection = Invoke-RestMethod -Uri "http://localhost:5000/api/translation/detect" `
  -Method Post `
  -ContentType "application/json" `
  -Body $detectionRequest
Write-Host "Success: $($detection.success)"
Write-Host "Detected Language: $($detection.detection.name) ($($detection.detection.language))"
Write-Host "Confidence: $($detection.detection.confidence)"

# Test 4: Test translation to Spanish
Write-Host "`nTest 4: Translating to Spanish..." -ForegroundColor Yellow
$spanishRequest = @{
    text = "This is a test of the translation system"
    targetLang = "es"
} | ConvertTo-Json

$spanish = Invoke-RestMethod -Uri "http://localhost:5000/api/translation/translate" `
  -Method Post `
  -ContentType "application/json" `
  -Body $spanishRequest
Write-Host "Success: $($spanish.success)"
Write-Host "Original: $($spanish.translation.originalText)"
Write-Host "Translated: $($spanish.translation.translatedText)"

Write-Host "`nAll tests completed!" -ForegroundColor Green
