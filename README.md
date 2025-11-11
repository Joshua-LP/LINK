# Bot de WhatsApp - Captura de Leads

Bot automatizado para captura y distribución de leads de WhatsApp con panel de control web.

## 🚀 Deploy en Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

## Características

- ✅ Captura automática de leads de WhatsApp
- ✅ Distribución Round Robin entre vendedores
- ✅ Panel web para gestión de vendedores 24/7
- ✅ Integración con Google Sheets
- ✅ Horarios de trabajo configurables
- ✅ Persistencia de estado

## Panel Web

Accede al panel de control desde cualquier lugar para:
- Ver código QR de WhatsApp
- Activar/desactivar vendedores
- Ver últimos leads capturados en tiempo real

## Configuración

### Variables de Entorno Requeridas

- `MASTER_SHEET_ID` - ID de la hoja maestra de Google Sheets
- `SELLER_VILMA_SHEET_ID` - ID de hoja de Vilma
- `SELLER_CINTHYA_SHEET_ID` - ID de hoja de Cinthya
- `SELLER_MAGALY_SHEET_ID` - ID de hoja de Magaly
- `SELLER_LAURA_SHEET_ID` - ID de hoja de Laura
- `SELLER_CARLOS_SHEET_ID` - ID de hoja de Carlos
- `SELLER_VIDAL_SHEET_ID` - ID de hoja de Vidal
- `SELLER_JUAN_SHEET_ID` - ID de hoja de Juan Marroquín

### Credenciales de Google

Debes crear una variable de entorno `GOOGLE_CREDENTIALS` con el contenido de tu archivo `credentials.json` (formato JSON string).

## Tecnologías

- Node.js
- Express
- Socket.IO
- WhatsApp Web.js (Baileys)
- Google Sheets API
