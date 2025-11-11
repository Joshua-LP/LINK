#!/bin/bash

# ========================================
# Script de Despliegue Automático en EC2
# ========================================

echo "🚀 Iniciando despliegue automático del bot de WhatsApp..."

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Actualizar sistema
echo -e "${BLUE}📦 Actualizando sistema...${NC}"
sudo apt update -y
sudo apt upgrade -y

# 2. Instalar Node.js 18.x (LTS)
echo -e "${BLUE}📥 Instalando Node.js...${NC}"
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Instalar Git (si no está)
echo -e "${BLUE}🔧 Instalando Git...${NC}"
sudo apt install -y git

# 4. Instalar PM2 (para mantener el bot corriendo 24/7)
echo -e "${BLUE}⚡ Instalando PM2...${NC}"
sudo npm install -g pm2

# 5. Clonar o actualizar repositorio
echo -e "${BLUE}📂 Configurando repositorio...${NC}"
if [ -d "bot-leads" ]; then
    echo -e "${YELLOW}Directorio existente encontrado. Actualizando...${NC}"
    cd bot-leads
    git pull origin main
else
    echo -e "${GREEN}Clonando repositorio...${NC}"
    git clone https://github.com/Joshua-LP/bot-leads.git
    cd bot-leads
fi

# 6. Instalar dependencias
echo -e "${BLUE}📚 Instalando dependencias de Node...${NC}"
npm install

# 7. Crear archivo .env (si no existe)
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚙️  Creando archivo .env...${NC}"
    cat > .env << 'EOL'
MASTER_SHEET_ID=1lG52kmQSVArCd8RgumC-xlZyYC1dqMLtsixPitH0B4I
SELLER_VILMA_SHEET_ID=1Svxb4-OstSr_UuSOkrKVl3DzITGF1ah5CZxY_5qgbfQ
SELLER_CINTHYA_SHEET_ID=1B299VBOwR-CP9sbq1wILXV7zTyTxPdbPo095ST-KDdk
SELLER_MAGALY_SHEET_ID=1hU7u4oP30HLinqW5Qys3E3MujOYH9AuWv__wwYve9K0
SELLER_LAURA_SHEET_ID=1dGaoZKrF0kKVN8UvNSI3s-E1TVP581S2GI8aE9NUdjQ
SELLER_CARLOS_SHEET_ID=1Vmwbv0Dsi1o3_UiHPLDRIeHiQ9ezvq8AB14QhjhPHbE
SELLER_VIDAL_SHEET_ID=10co1Lae7MHiK8o2It6C_w81Y5dfjbdIvszza6st5YWw
SELLER_JUAN_SHEET_ID=1ktbayBP4XOFqvJK3HDUa3OneOdkMGoTrh6wmRrWB71Y
EOL
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
fi

# 8. Generar credenciales de Google
echo -e "${BLUE}🔑 Configurando credenciales de Google...${NC}"
node preparar-deploy.js

# 9. Configurar firewall (abrir puerto 8000)
echo -e "${BLUE}🔥 Configurando firewall...${NC}"
sudo ufw allow 8000/tcp
sudo ufw --force enable

# 10. Detener proceso anterior (si existe)
echo -e "${YELLOW}🛑 Deteniendo procesos anteriores...${NC}"
pm2 stop bot-whatsapp 2>/dev/null || true
pm2 delete bot-whatsapp 2>/dev/null || true

# 11. Iniciar bot con PM2
echo -e "${GREEN}🚀 Iniciando bot con PM2...${NC}"
pm2 start bot.js --name bot-whatsapp

# 12. Configurar PM2 para inicio automático
echo -e "${BLUE}⚙️  Configurando inicio automático...${NC}"
pm2 startup systemd -u $USER --hp $HOME
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME
pm2 save

# 13. Mostrar información
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ ¡DESPLIEGUE COMPLETADO!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}📊 Estado del bot:${NC}"
pm2 status
echo ""
echo -e "${BLUE}🌐 Accede al panel desde:${NC}"
echo -e "${GREEN}http://$(curl -s ifconfig.me):8000${NC}"
echo ""
echo -e "${BLUE}📝 Comandos útiles:${NC}"
echo -e "  ${YELLOW}pm2 status${NC}          - Ver estado del bot"
echo -e "  ${YELLOW}pm2 logs bot-whatsapp${NC} - Ver logs en tiempo real"
echo -e "  ${YELLOW}pm2 restart bot-whatsapp${NC} - Reiniciar bot"
echo -e "  ${YELLOW}pm2 stop bot-whatsapp${NC} - Detener bot"
echo ""
echo -e "${GREEN}🎉 Tu bot está corriendo 24/7 en tu servidor EC2${NC}"
echo ""
