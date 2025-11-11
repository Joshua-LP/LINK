# 🐧 Guía para Ubuntu/Linux

## ✅ El bot funciona perfectamente en Ubuntu

### Ventajas en Ubuntu:
- ✅ Node.js nativo (mejor rendimiento)
- ✅ Comandos más simples
- ✅ Ideal para servidores VPS
- ✅ Más estable para ejecución 24/7

---

## 📋 Requisitos Previos

### 1. Instalar Node.js (si no lo tienes)

```bash
# Actualizar sistema
sudo apt update

# Instalar Node.js y npm
sudo apt install nodejs npm -y

# Verificar instalación
node --version  # Debe mostrar v18 o superior
npm --version
```

### 2. Instalar Git (si no lo tienes)

```bash
sudo apt install git -y
git --version
```

---

## 🚀 Despliegue desde Ubuntu

### Opción 1: Subir a Render (Recomendado)

#### Paso 1: Preparar el Proyecto

```bash
# Ir a la carpeta del proyecto
cd ~/bot-leads

# Ver archivos (verificar que todo esté)
ls -la

# Debería mostrar:
# bot.js, package.json, credentials.json, panel.html, etc.
```

#### Paso 2: Inicializar Git y Subir a GitHub

```bash
# Inicializar Git
git init

# Configurar usuario (si es primera vez)
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"

# Agregar archivos
git add .

# Commit
git commit -m "Bot de leads WhatsApp"

# Conectar con GitHub (REEMPLAZA TU_USUARIO)
git remote add origin https://github.com/TU_USUARIO/bot-leads.git

# Subir
git branch -M main
git push -u origin main
```

Si pide autenticación:
- Usuario: tu nombre de usuario de GitHub
- Password: usa un **Personal Access Token** (no tu contraseña normal)
  - Genera uno en: https://github.com/settings/tokens

#### Paso 3: Desplegar en Render

Sigue los mismos pasos que en Windows (Paso 3 de INICIO-RAPIDO.md)

---

### Opción 2: Ejecutar Directamente en Ubuntu (Local o VPS)

Si tienes un servidor Ubuntu (VPS, DigitalOcean, AWS, etc.):

#### Instalación

```bash
# Clonar o subir el proyecto
cd ~
# (sube los archivos o clona tu repo)

# Ir a la carpeta
cd bot-leads

# Instalar dependencias
npm install

# Copiar archivo .env (si no existe)
cp .env.example .env

# Editar .env con tus credenciales
nano .env
```

#### Ejecutar el Bot

```bash
# Ejecutar directamente
node bot.js

# O con PM2 (para mantenerlo corriendo 24/7)
sudo npm install -g pm2
pm2 start bot.js --name bot-leads
pm2 save
pm2 startup  # Para auto-inicio al reiniciar servidor
```

#### Ver Logs

```bash
# Con PM2
pm2 logs bot-leads

# O con journalctl (si usas systemd)
journalctl -u bot-leads -f
```

#### Panel Web

Si corres en VPS, el panel estará en:
```
http://TU_IP_DEL_SERVIDOR:8000
```

Para acceso externo seguro, configura un dominio y SSL:
```bash
# Instalar nginx
sudo apt install nginx -y

# Configurar proxy reverso
sudo nano /etc/nginx/sites-available/bot-leads
```

Contenido del archivo nginx:
```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activar configuración:
```bash
sudo ln -s /etc/nginx/sites-available/bot-leads /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Instalar SSL con Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d tu-dominio.com
```

---

## 🔧 Comandos Útiles en Ubuntu

### Gestión del Bot con PM2

```bash
# Ver estado
pm2 status

# Reiniciar
pm2 restart bot-leads

# Detener
pm2 stop bot-leads

# Ver logs
pm2 logs bot-leads

# Eliminar
pm2 delete bot-leads
```

### Monitoreo

```bash
# Ver uso de recursos
pm2 monit

# Ver procesos
htop  # (instalar con: sudo apt install htop)
```

### Actualizar el Bot

```bash
cd ~/bot-leads

# Detener bot
pm2 stop bot-leads

# Obtener cambios de GitHub
git pull

# Instalar dependencias nuevas (si hay)
npm install

# Reiniciar
pm2 restart bot-leads
```

---

## 🆚 Comparación: Render vs VPS Ubuntu

### Render (Recomendado para empezar)
- ✅ Gratis
- ✅ Setup en 10 minutos
- ✅ Actualizaciones automáticas con git push
- ✅ SSL incluido
- ⚠️ Se duerme después de 15 min de inactividad (plan gratis)

### VPS Ubuntu
- ✅ Control total
- ✅ No se duerme nunca
- ✅ Mejor para producción
- ⚠️ Requiere mantenimiento
- ⚠️ Costo mensual ($5-10 USD)

---

## 🔐 Seguridad en Ubuntu

### Permisos

```bash
# Proteger archivo de credenciales
chmod 600 credentials.json

# Verificar
ls -la credentials.json
# Debe mostrar: -rw------- (solo tu usuario puede leer)
```

### Firewall

```bash
# Permitir solo puerto 8000 (o el que uses)
sudo ufw allow 8000
sudo ufw enable
```

### Variables de Entorno

En lugar de usar archivo `.env`, usa variables de sistema:

```bash
# Editar perfil
nano ~/.bashrc

# Agregar al final:
export MASTER_SHEET_ID="tu_id_aqui"
export SELLER_VILMA_SHEET_ID="tu_id_aqui"
# ... etc

# Aplicar cambios
source ~/.bashrc
```

---

## 📊 Preparar Credenciales en Ubuntu

```bash
# Generar JSON string para Render
cat credentials.json | jq -c .

# O sin jq:
cat credentials.json | tr -d '\n' | tr -d ' '
```

---

## ✅ Verificación en Ubuntu

```bash
# Ver que Node.js funcione
node --version

# Ver que el bot inicie
cd ~/bot-leads
node bot.js

# Debe mostrar:
# ✅ Estado de vendedores cargado
# 🤖 BOT DE WHATSAPP CON CÓDIGO QR
# 🌐 Servidor web iniciado en puerto 8000
```

---

## 🎯 Recomendación

**Para tu caso:**

1. **Desarrollo/Pruebas**: Usa Render (gratis, fácil, rápido)
2. **Producción seria**: Migra a VPS Ubuntu cuando necesites:
   - Más control
   - Sin "sleep" del servidor
   - Procesamiento más rápido
   - Personalización avanzada

---

**El código es 100% compatible con Ubuntu. De hecho, funcionará MEJOR que en Windows! 🚀**
