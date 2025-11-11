# 🚀 DESPLIEGUE EN AWS EC2 - Ubuntu

## ✅ Despliegue Automático en 2 Pasos

### 📋 Pre-requisitos

1. **Instancia EC2 Ubuntu** funcionando
2. **Security Group** con puerto **8000** abierto
3. **Archivo .pem** para conectarte por SSH

---

## 🎯 PASO 1: Subir Scripts a GitHub

Desde tu PC Windows, ejecuta:

```powershell
cd c:\bot-leads
git add deploy-ec2.sh actualizar.sh
git commit -m "Scripts de despliegue automático para EC2"
git push origin main
```

---

## 🎯 PASO 2: Conectarte a EC2 y Desplegar

### Conectar por SSH:

```bash
ssh -i "TU_ARCHIVO.pem" ubuntu@TU_IP_PUBLICA_EC2
```

**Ejemplo:**
```bash
ssh -i "bot-key.pem" ubuntu@54.123.456.789
```

### Ejecutar Despliegue Automático:

```bash
# Descargar y ejecutar script
curl -O https://raw.githubusercontent.com/Joshua-LP/bot-leads/main/deploy-ec2.sh
chmod +x deploy-ec2.sh
./deploy-ec2.sh
```

---

## 🎉 ¡LISTO!

El script automáticamente:

✅ Instala Node.js  
✅ Instala PM2 (mantiene el bot corriendo 24/7)  
✅ Clona tu repositorio de GitHub  
✅ Instala dependencias  
✅ Crea el archivo .env  
✅ Configura credenciales de Google  
✅ Abre el puerto 8000  
✅ Inicia el bot  
✅ Configura inicio automático al reiniciar el servidor  

---

## 🌐 Acceder al Panel

Después del despliegue, el script te mostrará la URL:

```
http://TU_IP_PUBLICA:8000
```

**Ejemplo:**
```
http://54.123.456.789:8000
```

Desde **cualquier dispositivo** (PC, celular, tablet) abre esa URL.

---

## 🔄 Actualizar el Bot

Cuando hagas cambios en el código:

### Desde tu PC Windows:

```powershell
cd c:\bot-leads
git add .
git commit -m "Descripción del cambio"
git push origin main
```

### En tu servidor EC2:

```bash
ssh -i "TU_ARCHIVO.pem" ubuntu@TU_IP_PUBLICA_EC2
cd bot-leads
./actualizar.sh
```

O en **un solo comando** desde Windows:

```powershell
ssh -i "TU_ARCHIVO.pem" ubuntu@TU_IP_PUBLICA_EC2 "cd bot-leads && ./actualizar.sh"
```

---

## 📊 Comandos Útiles en EC2

```bash
# Ver estado del bot
pm2 status

# Ver logs en tiempo real
pm2 logs bot-whatsapp

# Ver últimas 100 líneas de logs
pm2 logs bot-whatsapp --lines 100

# Reiniciar bot
pm2 restart bot-whatsapp

# Detener bot
pm2 stop bot-whatsapp

# Iniciar bot
pm2 start bot-whatsapp

# Ver información detallada
pm2 show bot-whatsapp

# Monitorear recursos (CPU, RAM)
pm2 monit
```

---

## 🔒 Configurar Security Group en AWS

1. Ve a tu instancia EC2 en AWS Console
2. Click en "Security" → "Security groups"
3. Click en tu security group
4. "Inbound rules" → "Edit inbound rules"
5. "Add rule":
   - **Type**: Custom TCP
   - **Port range**: 8000
   - **Source**: 0.0.0.0/0 (o tu IP específica para más seguridad)
6. "Save rules"

---

## 🆘 Solución de Problemas

### El bot no inicia:

```bash
# Ver logs de error
pm2 logs bot-whatsapp --err

# Verificar si el puerto está ocupado
sudo netstat -tulpn | grep 8000

# Reiniciar completamente
pm2 delete bot-whatsapp
pm2 start bot.js --name bot-whatsapp
```

### No puedo acceder al panel:

1. Verifica que el Security Group tenga el puerto 8000 abierto
2. Verifica que el bot esté corriendo: `pm2 status`
3. Verifica tu IP pública: `curl ifconfig.me`
4. Intenta: `http://TU_IP:8000` (sin HTTPS)

### Credenciales de Google no funcionan:

```bash
cd ~/bot-leads
node preparar-deploy.js
# Copia el JSON generado y créalo como credentials.json
nano credentials.json
# Pega el JSON, guarda (Ctrl+O, Enter, Ctrl+X)
pm2 restart bot-whatsapp
```

---

## 💡 Ventajas de EC2 vs Render

✅ **100% bajo tu control**  
✅ **Sin límites de tiempo**  
✅ **Sin "sleeping" del servicio**  
✅ **Gratis (con Free Tier de AWS)**  
✅ **No requiere tarjeta con retenciones**  
✅ **Más rápido** (servidor dedicado)  
✅ **Datos en tu servidor**  

---

## 🎯 Acceso Rápido desde Windows

Crea un archivo `conectar-ec2.bat`:

```batch
@echo off
ssh -i "RUTA_A_TU_PEM\bot-key.pem" ubuntu@TU_IP_PUBLICA
```

Doble click y listo.

---

## 📱 Crear URL Amigable (Opcional)

Si tienes un dominio, puedes configurar:

- `bot.tudominio.com` → apunta a tu IP EC2
- Instalar Nginx como reverse proxy
- Configurar SSL con Let's Encrypt (HTTPS gratis)

¿Quieres que te ayude con esto también?

---

**🎉 ¡Ahora tienes tu bot 100% funcional, gratis y bajo tu control!**
