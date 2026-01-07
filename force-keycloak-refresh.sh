#!/bin/bash
# Force Keycloak to reload theme completely

echo "🔄 Stopping Keycloak..."
docker compose stop keycloak

echo "🗑️  Removing Keycloak container..."
docker compose rm -f keycloak

echo "🧹 Clearing Keycloak data volume..."
docker volume ls | grep keycloak && docker volume rm $(docker volume ls -q | grep keycloak) 2>/dev/null || echo "No Keycloak volumes to remove"

echo "🚀 Starting fresh Keycloak..."
docker compose up -d keycloak

echo "✅ Done! Wait 30 seconds for Keycloak to fully start."
echo "📝 Then test at: http://localhost:8080/realms/sdmis-realm/account"
