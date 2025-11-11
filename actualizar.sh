#!/bin/bash

# ========================================
# Script de Actualización Rápida
# ========================================

echo "🔄 Actualizando bot desde GitHub..."

cd ~/bot-leads

# Detener bot
pm2 stop bot-whatsapp

# Actualizar código
git pull origin main

# Instalar nuevas dependencias (si hay)
npm install

# Reiniciar bot
pm2 restart bot-whatsapp

echo "✅ Bot actualizado y reiniciado"
pm2 status
