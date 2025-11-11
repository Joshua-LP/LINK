# 🚀 Guía de Despliegue - Panel Web 24/7

## 📋 Resumen
Vamos a desplegar el bot en **Render.com** (100% GRATIS) para tener:
- ✅ Panel web accesible 24/7 desde cualquier lugar
- ✅ URL permanente (ej: `https://tu-bot-leads.onrender.com`)
- ✅ Activar/desactivar vendedores desde el celular
- ✅ Sin necesidad de tener tu PC encendida

---

## 🎯 Pasos para Desplegar

### Paso 1: Preparar el Repositorio en GitHub

#### 1.1 Crear Repositorio en GitHub
1. Ve a https://github.com/new
2. Nombre del repositorio: `bot-leads`
3. Visibilidad: **Privado** (importante para seguridad)
4. Click en "Create repository"

#### 1.2 Subir el Código

En tu terminal (PowerShell), ejecuta:

```powershell
# Inicializar Git
cd c:\bot-leads
git init

# Agregar archivos
git add .

# Hacer commit
git commit -m "Initial commit - Bot de Leads"

# Conectar con GitHub (reemplaza TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/bot-leads.git

# Subir código
git branch -M main
git push -u origin main
```

---

### Paso 2: Obtener las Credenciales de Google en Formato JSON String

Necesitamos convertir `credentials.json` a una sola línea:

```powershell
# En PowerShell, ejecuta:
Get-Content credentials.json | ConvertTo-Json -Compress
```

**Copia todo el resultado** (será una línea muy larga). Lo usaremos en el siguiente paso.

---

### Paso 3: Desplegar en Render

#### 3.1 Crear Cuenta en Render
1. Ve a https://render.com
2. Regístrate con GitHub
3. Autoriza a Render para acceder a tus repositorios

#### 3.2 Crear Nuevo Web Service
1. Click en "New +" → "Web Service"
2. Conecta tu repositorio `bot-leads`
3. Configura:
   - **Name**: `bot-leads` (o el nombre que prefieras)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node bot.js`
   - **Plan**: `Free` (0 USD)

#### 3.3 Agregar Variables de Entorno

Click en "Advanced" → "Add Environment Variable" y agrega:

```
MASTER_SHEET_ID = 1lG52kmQSVArCd8RgumC-xlZyYC1dqMLtsixPitH0B4I
SELLER_VILMA_SHEET_ID = tu_id_aqui
SELLER_CINTHYA_SHEET_ID = tu_id_aqui
SELLER_MAGALY_SHEET_ID = tu_id_aqui
SELLER_LAURA_SHEET_ID = tu_id_aqui
SELLER_CARLOS_SHEET_ID = tu_id_aqui
SELLER_VIDAL_SHEET_ID = tu_id_aqui
SELLER_JUAN_SHEET_ID = tu_id_aqui
GOOGLE_CREDENTIALS = <pega aquí el JSON string del paso 2>
```

**⚠️ IMPORTANTE:** 
- Reemplaza `tu_id_aqui` con los IDs reales de tu archivo `.env`
- Para `GOOGLE_CREDENTIALS`, pega el JSON completo (la línea larga del paso 2)

#### 3.4 Deploy
1. Click en "Create Web Service"
2. Espera 3-5 minutos mientras se despliega
3. Recibirás una URL como: `https://bot-leads-xyz.onrender.com`

---

### Paso 4: Usar el Panel Web

#### 4.1 Acceder al Panel
Abre tu navegador (desde cualquier dispositivo) y ve a:
```
https://tu-bot-leads.onrender.com
```

#### 4.2 Escanear QR de WhatsApp
1. En el panel verás el código QR
2. Abre WhatsApp en tu celular
3. Ve a Configuración → Dispositivos vinculados
4. Escanea el código QR

#### 4.3 Gestionar Vendedores
- ✅ Activa/desactiva vendedores con un click
- 📊 Ve los últimos leads en tiempo real
- 📱 Accede desde cualquier celular o computadora

---

## 🔧 Comandos Git Útiles

### Subir Cambios al Código
```powershell
git add .
git commit -m "Descripción de los cambios"
git push
```

**Nota:** Render se actualiza automáticamente cuando haces push a GitHub.

### Ver Estado de Git
```powershell
git status
```

### Ver Historial
```powershell
git log --oneline
```

---

## 📊 Obtener los IDs de Google Sheets

Si no tienes todos los IDs, aquí está cómo obtenerlos:

1. Abre cada hoja de Google Sheets
2. La URL será algo como:
   ```
   https://docs.google.com/spreadsheets/d/1ABC123XYZ456/edit
                                        ^^^^^^^^^^^^
                                        Este es el ID
   ```
3. Copia el ID (la parte entre `/d/` y `/edit`)

---

## 🎯 Verificar que Todo Funciona

### En Render
1. Ve a tu servicio en Render
2. Click en "Logs"
3. Deberías ver:
   ```
   ✅✅✅ CONECTADO A WHATSAPP ✅✅✅
   👥 Vendedores activos: 6/7
   ```

### En el Panel Web
1. Abre tu URL: `https://tu-bot-leads.onrender.com`
2. Verifica que veas:
   - ✅ Código QR de WhatsApp
   - ✅ Lista de vendedores
   - ✅ Sección de últimos leads

### En Google Sheets
1. Envía un mensaje de prueba a tu WhatsApp
2. Verifica que aparezca en la hoja maestra
3. El número debe aparecer limpio: `924596945` (sin "p:+51")

---

## 🚨 Solución de Problemas

### Si el deploy falla
1. Revisa los logs en Render
2. Verifica que todas las variables de entorno estén configuradas
3. Asegúrate de que `GOOGLE_CREDENTIALS` sea un JSON válido

### Si no se conecta a WhatsApp
1. Espera 1-2 minutos después del deploy
2. Refresca la página del panel
3. Escanea el código QR nuevamente

### Si no aparece el código QR
1. Verifica los logs en Render
2. Puede que necesite reiniciar: Click en "Manual Deploy" → "Deploy latest commit"

---

## 💡 Ventajas de Esta Configuración

### ✅ Gratis
- Render es 100% gratis para este tipo de proyectos
- No necesitas tarjeta de crédito

### ✅ 24/7
- El bot corre siempre, incluso si apagas tu PC
- Render lo mantiene activo automáticamente

### ✅ Seguro
- HTTPS automático
- Credenciales protegidas como variables de entorno
- Repositorio privado en GitHub

### ✅ Fácil de Actualizar
- Haces cambios en tu código
- `git push`
- Render se actualiza solo

### ✅ Accesible desde Cualquier Lugar
- Panel web accesible desde celular
- Gestiona vendedores en movimiento
- URL compartible (si quieres dar acceso a alguien más)

---

## 📱 Acceso desde Celular

### Guarda la URL en tu Celular
1. Abre el navegador de tu celular
2. Ve a `https://tu-bot-leads.onrender.com`
3. Agrega a pantalla de inicio (icono de compartir → "Agregar a inicio")
4. ¡Ahora tienes una "app" para gestionar el bot!

---

## 🔄 Flujo de Trabajo Diario

### Desde tu Celular o Computadora
1. Abre `https://tu-bot-leads.onrender.com`
2. Ve el estado de conexión
3. Activa/desactiva vendedores según necesites
4. Monitorea leads en tiempo real

### No Necesitas
- ❌ Tener tu PC encendida
- ❌ Estar en tu casa
- ❌ Instalar nada en tu celular
- ❌ Configurar VPN o redes

---

## 🎉 ¡Listo!

Una vez desplegado, tendrás:
- 🌐 Panel web 24/7 accesible desde cualquier lugar
- 📱 Control total desde tu celular
- 📊 Monitoreo en tiempo real
- ✅ Todo gratis y seguro

**¿Necesitas ayuda con algún paso? ¡Aquí estoy!** 🚀
