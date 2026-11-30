#!/bin/bash
# Starts n8n for the VideoGenius pipeline. Reads PIPELINE_TOKEN from the Laravel .env (never printed).
APP=/home/user/mohamedelaassal/youtubevideogenerator
export PIPELINE_TOKEN=$(grep '^PIPELINE_TOKEN=' "$APP/.env" | cut -d= -f2-)
export LARAVEL_URL=http://127.0.0.1:8000
export PIPELINE_SCRIPTS="$APP/scripts"
export N8N_USER_FOLDER=/home/user/n8n-data
export N8N_PORT=5678 N8N_HOST=127.0.0.1 N8N_LISTEN_ADDRESS=127.0.0.1
export N8N_DIAGNOSTICS_ENABLED=false N8N_VERSION_NOTIFICATIONS_ENABLED=false N8N_PERSONALIZATION_ENABLED=false
export N8N_BLOCK_ENV_ACCESS_IN_NODE=false N8N_SECURE_COOKIE=false N8N_RUNNERS_ENABLED=false
export GENERIC_TIMEZONE=Asia/Manila
N8N=/home/user/n8n-app/node_modules/.bin/n8n
[ -f /home/user/n8n-data/.imported ] || { "$N8N" import:workflow --input="$APP/docker/n8n/workflows/complete-video-generator.json" && touch /home/user/n8n-data/.imported; }
exec "$N8N" start
