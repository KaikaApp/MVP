#!/bin/bash

# Script pour générer manuellement la question de la semaine
# Usage: ./scripts/generate-weekly-question.sh [current|next]
#
# Arguments:
#   current - Génère et active la question pour cette semaine
#   next    - Génère la question pour la semaine prochaine (par défaut)

set -e

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Variables d'environnement
if [ -f .env.local ]; then
    export $(grep -v '^#' .env.local | xargs)
fi

if [ -z "$NEXT_PUBLIC_APP_URL" ]; then
    BASE_URL="http://localhost:3000"
else
    BASE_URL="$NEXT_PUBLIC_APP_URL"
fi

if [ -z "$CRON_SECRET" ]; then
    echo -e "${RED}❌ CRON_SECRET n'est pas défini${NC}"
    echo "Ajoutez CRON_SECRET dans .env.local"
    exit 1
fi

# Argument
MODE=${1:-next}

echo -e "${YELLOW}📅 Génération de la question de la semaine...${NC}"
echo "Mode: $MODE"
echo "URL: $BASE_URL"
echo ""

if [ "$MODE" = "current" ]; then
    # Générer pour la semaine courante
    echo -e "${YELLOW}🔄 Génération et activation pour cette semaine...${NC}"
    
    RESPONSE=$(curl -s -X POST "$BASE_URL/api/fables/weekly-question" \
        -H "Authorization: Bearer $CRON_SECRET" \
        -H "Content-Type: application/json" \
        -d '{"forCurrentWeek": true}')
    
    echo "$RESPONSE" | jq .
    
elif [ "$MODE" = "next" ]; then
    # Générer pour la semaine prochaine
    echo -e "${YELLOW}🔄 Génération pour la semaine prochaine...${NC}"
    
    RESPONSE=$(curl -s -X POST "$BASE_URL/api/fables/weekly-question" \
        -H "Authorization: Bearer $CRON_SECRET" \
        -H "Content-Type: application/json" \
        -d '{"forCurrentWeek": false}')
    
    echo "$RESPONSE" | jq .
    
elif [ "$MODE" = "activate" ]; then
    # Activer la question de cette semaine
    echo -e "${YELLOW}🔄 Activation de la question de cette semaine...${NC}"
    
    RESPONSE=$(curl -s -X PUT "$BASE_URL/api/fables/weekly-question" \
        -H "Authorization: Bearer $CRON_SECRET" \
        -H "Content-Type: application/json")
    
    echo "$RESPONSE" | jq .
    
elif [ "$MODE" = "cron" ]; then
    # Simuler le cron job complet
    echo -e "${YELLOW}🔄 Exécution du cron job complet...${NC}"
    
    RESPONSE=$(curl -s -X POST "$BASE_URL/api/cron/weekly-question" \
        -H "Authorization: Bearer $CRON_SECRET" \
        -H "Content-Type: application/json")
    
    echo "$RESPONSE" | jq .
    
else
    echo -e "${RED}❌ Mode inconnu: $MODE${NC}"
    echo "Usage: $0 [current|next|activate|cron]"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Terminé !${NC}"




