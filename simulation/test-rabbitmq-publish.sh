#!/bin/bash
# Test rapide de publication d'incident dans RabbitMQ

echo -e "\033[36m=== Test de publication d'incident via RabbitMQ ===\033[0m"

# Vérifier que RabbitMQ tourne
echo -e "\n\033[33m1. Vérification de RabbitMQ...\033[0m"
rabbit=$(docker ps --filter "name=rabbitmq" --format "{{.Names}}")
if [ "$rabbit" == "rabbitmq" ]; then
    echo -e "   \033[32m✅ RabbitMQ est actif\033[0m"
else
    echo -e "   \033[31m❌ RabbitMQ n'est pas lancé. Exécutez: docker-compose up -d\033[0m"
    exit 1
fi

# Vérifier que l'API tourne
echo -e "\n\033[33m2. Vérification de l'API...\033[0m"
api=$(docker ps --filter "name=sdmis_api" --format "{{.Names}}")
if [ "$api" == "sdmis_api" ]; then
    echo -e "   \033[32m✅ API SDMIS est active\033[0m"
else
    echo -e "   \033[31m❌ API n'est pas lancée\033[0m"
    exit 1
fi

echo -e "\n\033[33m3. Publication d'un incident de test...\033[0m"

# Message JSON conforme au format IncidentMessage
incident='{"type":"fire","latitude":45.750,"longitude":4.850,"gravite":3,"statut":"NEW"}'

echo -e "   \033[90mMessage: $incident\033[0m"

# Publier via docker exec rabbitmq
if docker exec rabbitmq rabbitmqadmin publish routing_key="incidents.in" payload="$incident" 2>&1; then
    echo -e "   \033[32m✅ Incident publié dans la queue incidents.in\033[0m"
else
    echo -e "   \033[31m❌ Erreur de publication\033[0m"
    exit 1
fi

echo -e "\n\033[33m4. Vérification de la consommation...\033[0m"
sleep 2

# Vérifier les logs de l'API
echo -e "   \033[90mLogs API (dernières 10 lignes):\033[0m"
docker logs --tail 10 sdmis_api 2>&1 | grep -E "RABBIT|Incident" || true

echo -e "\n\033[32m✅ Test terminé!\033[0m"
echo -e "   \033[36mVérifiez le frontend: http://localhost:5173\033[0m"
echo -e "   \033[36mRabbitMQ Management: http://localhost:15672 (admin/admin)\033[0m"
