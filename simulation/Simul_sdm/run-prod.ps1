# Configuration production
$env:RABBITMQ_HOST = "sdmis-cpe.duckdns.org"
$env:RABBITMQ_PORT = "5672"
$env:RABBITMQ_USER = "admin"
$env:RABBITMQ_PASSWORD = "admin"

$env:KEYCLOAK_BASE_URL = "https://sdmis-cpe.duckdns.org/auth"
$env:KEYCLOAK_REALM = "sdmis-realm"
$env:KEYCLOAK_CLIENT_ID = "simulator-client"
$env:KEYCLOAK_USERNAME = "simulator"
$env:KEYCLOAK_PASSWORD = "Sim123"

Write-Host "🚀 Starting simulator in PRODUCTION mode" -ForegroundColor Cyan
Write-Host "   RabbitMQ: $env:RABBITMQ_HOST`:$env:RABBITMQ_PORT" -ForegroundColor Yellow
Write-Host "   Keycloak: $env:KEYCLOAK_BASE_URL" -ForegroundColor Yellow
Write-Host ""

.\run-with-auth.ps1
