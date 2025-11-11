# 🚀 PASOS RÁPIDOS - Despliegue en 10 Minutos

## ✅ Ya está todo configurado. Solo sigue estos pasos:

### 1️⃣ Crear Repositorio en GitHub (2 minutos)

1. Ve a: https://github.com/new
2. Nombre: `bot-leads`
3. Visibilidad: **Privado** ✅
4. Click "Create repository"

### 2️⃣ Subir el Código (3 minutos)

#### En Windows (PowerShell):
En la carpeta `c:\bot-leads`:

```powershell
git init
git add .
git commit -m "Bot de leads WhatsApp"
git remote add origin https://github.com/TU_USUARIO/bot-leads.git
git branch -M main
git push -u origin main
```

#### En Ubuntu/Linux (Terminal):
En la carpeta de tu proyecto:

```bash
cd ~/bot-leads  # o la ruta donde tengas el proyecto

git init
git add .
git commit -m "Bot de leads WhatsApp"
git remote add origin https://github.com/TU_USUARIO/bot-leads.git
git branch -M main
git push -u origin main
```

**Nota Ubuntu:** Si Git no está instalado:
```bash
sudo apt update
sudo apt install git -y
```

### 3️⃣ Desplegar en Render (5 minutos)

1. Ve a: https://render.com
2. Regístrate con GitHub
3. Click "New +" → "Web Service"
4. Selecciona tu repositorio `bot-leads`
5. Configura:
   - **Name**: bot-leads
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node bot.js`
   - **Plan**: Free

6. Click "Advanced" → "Add Environment Variable"

7. **Copia y pega estas variables:**

```
MASTER_SHEET_ID = 1lG52kmQSVArCd8RgumC-xlZyYC1dqMLtsixPitH0B4I
SELLER_VILMA_SHEET_ID = 1Svxb4-OstSr_UuSOkrKVl3DzITGF1ah5CZxY_5qgbfQ
SELLER_CINTHYA_SHEET_ID = 1B299VBOwR-CP9sbq1wILXV7zTyTxPdbPo095ST-KDdk
SELLER_MAGALY_SHEET_ID = 1hU7u4oP30HLinqW5Qys3E3MujOYH9AuWv__wwYve9K0
SELLER_LAURA_SHEET_ID = 1dGaoZKrF0kKVN8UvNSI3s-E1TVP581S2GI8aE9NUdjQ
SELLER_CARLOS_SHEET_ID = 1Vmwbv0Dsi1o3_UiHPLDRIeHiQ9ezvq8AB14QhjhPHbE
SELLER_VIDAL_SHEET_ID = 10co1Lae7MHiK8o2It6C_w81Y5dfjbdIvszza6st5YWw
SELLER_JUAN_SHEET_ID = 1ktbayBP4XOFqvJK3HDUa3OneOdkMGoTrh6wmRrWB71Y
```

8. **Para GOOGLE_CREDENTIALS:**

Ejecuta en tu terminal:
```bash
node preparar-deploy.js
```

Este script generará el JSON de credenciales que necesitas copiar en Render.

9. Click "Create Web Service"

---

## 🎉 ¡Listo! En 5 minutos tendrás:

Tu URL será algo como:
```
https://bot-leads-abc123.onrender.com
```

### Podrás:
✅ Ver el panel desde tu celular
✅ Activar/desactivar vendedores desde cualquier lugar
✅ Ver leads en tiempo real
✅ Escanear QR de WhatsApp

---

## 📱 Usar desde el Celular

1. Abre tu navegador del celular
2. Ve a tu URL de Render
3. Guarda en pantalla de inicio
4. ¡Ya tienes tu app!

---

## 🔄 Actualizar el Bot

Si haces cambios en el código:

```powershell
git add .
git commit -m "Descripción del cambio"
git push
```

Render se actualiza automáticamente.

---

**⚠️ IMPORTANTE:** 
- Guarda tu URL de Render en un lugar seguro
- Es **GRATIS** para siempre
- El bot funciona **24/7** sin necesidad de tu PC encendida
