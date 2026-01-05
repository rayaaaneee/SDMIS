#!/usr/bin/env pwsh
# Test rapide de publication d'incident dans RabbitMQ

Write-Host "=== Test de publication d'incident via RabbitMQ ===" -ForegroundColor Cyan

# Vérifier que RabbitMQ tourne
Write-Host "`n1. Vérification de RabbitMQ..." -ForegroundColor Yellow
$rabbit = docker ps --filter "name=rabbitmq" --format "{{.Names}}"
if ($rabbit -eq "rabbitmq") {
    Write-Host "   ✅ RabbitMQ est actif" -ForegroundColor Green
} else {
    Write-Host "   ❌ RabbitMQ n'est pas lancé. Exécutez: docker-compose up -d" -ForegroundColor Red
    exit 1
}

# Vérifier que l'API tourne
Write-Host "`n2. Vérification de l'API..." -ForegroundColor Yellow
$api = docker ps --filter "name=sdmis_api" --format "{{.Names}}"
if ($api -eq "sdmis_api") {
    Write-Host "   ✅ API SDMIS est active" -ForegroundColor Green
} else {
    Write-Host "   ❌ API n'est pas lancée" -ForegroundColor Red
    exit 1
}

Write-Host "`n3. Publication d'un incident de test..." -ForegroundColor Yellow

# Message JSON conforme au format IncidentMessage
$incident = @{
    type = "fire"
    latitude = 45.750
    longitude = 4.850
    gravite = 3
    statut = "NEW"
} | ConvertTo-Json -Compress

Write-Host "   Message: $incident" -ForegroundColor Gray

# Publier via docker exec rabbitmq
try {
    $result = docker exec rabbitmq rabbitmqadmin publish routing_key="incidents.in" payload="$incident" 2>&1
    Write-Host "   ✅ Incident publié dans la queue incidents.in" -ForegroundColor Green
    Write-Host "   Résultat: $result" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Erreur: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n4. Vérification de la consommation..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

# Vérifier les logs de l'API
Write-Host "   Logs API (dernières 10 lignes):" -ForegroundColor Gray
docker logs --tail 10 sdmis_api | Select-String "RABBIT|Incident"

Write-Host "`n✅ Test terminé!" -ForegroundColor Green
Write-Host "   Vérifiez le frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "   RabbitMQ Management: http://localhost:15672 (admin/admin)" -ForegroundColor Cyan
