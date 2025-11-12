import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore } from "@whiskeysockets/baileys"
import express from "express"
import qrcode from "qrcode"
import { google } from "googleapis"
import dotenv from "dotenv"
import fs from "fs"
import { Server } from "socket.io"
import http from "http"
import pino from "pino"
import path from "path"

dotenv.config()

// Configurar autenticación de Google Sheets
let auth
if (process.env.GOOGLE_CREDENTIALS) {
    // Producción: usar variable de entorno
    const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS)
    auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    })
} else {
    // Local: usar archivo
    auth = new google.auth.GoogleAuth({
        keyFile: "credentials.json",
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    })
}

const sheets = google.sheets({ version: "v4", auth })
const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.use(express.json())

let qrCodeData = ""
let isConnected = false
let reconnectAttempts = 0
const MAX_RECONNECT_ATTEMPTS = 3
const SELLERS_STATE_FILE = "sellers-state.json"

// Cargar estado de vendedores desde archivo
function loadSellersState() {
    const defaultSellers = [
        { name: "Vilma", sheetId: process.env.SELLER_VILMA_SHEET_ID, active: true, schedule: "24/7" },
        { name: "Cinthya", sheetId: process.env.SELLER_CINTHYA_SHEET_ID, active: true, schedule: "16:40-21:40" },
        { name: "Magaly", sheetId: process.env.SELLER_MAGALY_SHEET_ID, active: true, schedule: "16:40-21:40" },
        { name: "Laura", sheetId: process.env.SELLER_LAURA_SHEET_ID, active: true, schedule: "16:40-21:40" },
        { name: "Carlos", sheetId: process.env.SELLER_CARLOS_SHEET_ID, active: true, schedule: "24/7" },
        { name: "Vidal", sheetId: process.env.SELLER_VIDAL_SHEET_ID, active: true, schedule: "24/7" },
        { name: "Juan Marroquín", sheetId: process.env.SELLER_JUAN_SHEET_ID, active: true, schedule: "24/7" },
    ]
    
    try {
        if (fs.existsSync(SELLERS_STATE_FILE)) {
            const savedState = JSON.parse(fs.readFileSync(SELLERS_STATE_FILE, 'utf8'))
            console.log("✅ Estado de vendedores cargado desde archivo")
            // Combinar estado guardado con configuración actual
            return defaultSellers.map(s => {
                const saved = savedState.find(ss => ss.name === s.name)
                return saved ? { ...s, active: saved.active } : s
            })
        }
    } catch (error) {
        console.log("⚠️ No se pudo cargar estado de vendedores, usando valores por defecto")
    }
    return defaultSellers
}

// Guardar estado de vendedores
function saveSellersState() {
    try {
        const state = sellers.map(s => ({ name: s.name, active: s.active }))
        fs.writeFileSync(SELLERS_STATE_FILE, JSON.stringify(state, null, 2))
        console.log("💾 Estado de vendedores guardado")
    } catch (error) {
        console.error("❌ Error guardando estado:", error.message)
    }
}

let sellers = loadSellersState()
let roundRobinIndex = 0

function isSellerInSchedule(seller) {
    if (seller.schedule === "24/7") return true
    const now = new Date()
    const peruTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }))
    const currentHour = peruTime.getHours()
    const currentMinutes = peruTime.getMinutes()
    const currentTime = currentHour + currentMinutes / 60
    const [startStr, endStr] = seller.schedule.split("-")
    const [startHour, startMin] = startStr.split(":").map(Number)
    const [endHour, endMin] = endStr.split(":").map(Number)
    const startTime = startHour + startMin / 60
    const endTime = endHour + endMin / 60
    return currentTime >= startTime && currentTime < endTime
}

app.get("/api/sellers", (req, res) => {
    res.json(sellers.map(s => ({
        name: s.name,
        active: s.active,
        hasSheet: !!s.sheetId,
        schedule: s.schedule,
        isInSchedule: isSellerInSchedule(s)
    })))
})

app.post("/api/sellers/toggle", (req, res) => {
    const { name } = req.body
    const seller = sellers.find(s => s.name === name)
    if (!seller) return res.status(404).json({ error: "No encontrado" })
    seller.active = !seller.active
    saveSellersState() // Guardar estado
    io.emit("seller-status-changed", { name: seller.name, active: seller.active })
    console.log(`🔄 ${seller.name} ahora está: ${seller.active ? 'ACTIVO ✅' : 'INACTIVO ❌'}`)
    res.json({ name: seller.name, active: seller.active })
})

app.post("/api/reset-auth", (req, res) => {
    try {
        if (fs.existsSync("auth")) fs.rmSync("auth", { recursive: true, force: true })
        isConnected = false
        qrCodeData = ""
        reconnectAttempts = 0
        res.json({ success: true, message: "✅ Limpiado" })
        setTimeout(() => process.exit(0), 2000)
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

app.get("/", (req, res) => {
    res.sendFile(path.join(process.cwd(), 'panel.html'));
});

app.get("/panel", (req, res) => {
    res.send(`<!DOCTYPE html>
<html><head><title>Bot WhatsApp - Código QR</title><meta charset="utf-8">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;background:linear-gradient(135deg,#667eea,#764ba2);min-height:100vh;padding:20px;color:#333}
.container{max-width:1200px;margin:0 auto}
.card{background:#fff;border-radius:15px;padding:30px;margin-bottom:20px;box-shadow:0 10px 30px rgba(0,0,0,0.2)}
h1{text-align:center;color:#667eea;margin-bottom:20px}
.qr-box{background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;padding:40px;border-radius:15px;text-align:center;margin:20px 0}
.qr-container{background:#fff;padding:20px;border-radius:15px;display:inline-block;margin:20px 0}
#qr{min-height:300px;display:flex;align-items:center;justify-content:center}
.instructions{background:#e7f3ff;border-left:5px solid #2196F3;padding:20px;margin:20px 0;border-radius:8px}
.instructions h3{color:#1976D2;margin-bottom:15px}
.instructions ol{margin-left:25px;line-height:2}
.instructions li{margin:10px 0}
.btn{padding:15px 30px;border:none;border-radius:8px;cursor:pointer;font-weight:bold;font-size:1em;transition:all 0.3s;margin:10px 5px}
.btn-danger{background:#dc3545;color:#fff}
.btn-danger:hover{background:#c82333;transform:translateY(-2px);box-shadow:0 4px 12px rgba(220,53,69,0.4)}
.status{padding:15px;margin:15px 0;border-radius:8px;font-weight:bold;text-align:center}
.status.connected{background:#d4edda;color:#155724}
.status.waiting{background:#fff3cd;color:#856404}
.sellers{margin-top:20px}
.seller-item{display:flex;justify-content:space-between;align-items:center;padding:15px;background:#f8f9fa;border-radius:8px;margin:10px 0}
.seller-info{display:flex;flex-direction:column}
.seller-name{font-weight:bold;font-size:1.1em}
.seller-schedule{font-size:0.9em;color:#666;margin-top:5px}
.badge{display:inline-block;padding:4px 10px;border-radius:12px;font-size:0.8em;font-weight:bold;margin-left:10px}
.badge-active{background:#d4edda;color:#155724}
.badge-inactive{background:#f8d7da;color:#721c24}
.btn-toggle{padding:8px 20px;border:none;border-radius:20px;cursor:pointer;font-weight:bold}
.btn-toggle.active{background:#28a745;color:#fff}
.btn-toggle.inactive{background:#dc3545;color:#fff}
</style></head><body>
<div class="container">
<div class="card">
<h1>🤖 Bot WhatsApp - Escanea el QR</h1>
<div id="status" class="status waiting">⏳ Generando código QR...</div>

<div class="qr-box">
<h2>📱 Escanea este código QR</h2>
<div class="qr-container">
<div id="qr">Esperando código QR...</div>
</div>
</div>

<div class="instructions">
<h3>📱 Pasos para vincular:</h3>
<ol>
<li><strong>Abre WhatsApp</strong> en tu celular</li>
<li>Ve a <strong>⚙️ Configuración</strong> → <strong>Dispositivos vinculados</strong></li>
<li>Toca <strong>"Vincular un dispositivo"</strong></li>
<li><strong>Escanea el código QR</strong> que aparece arriba</li>
<li>¡Listo! El bot se conectará automáticamente ✅</li>
</ol>
</div>

<button class="btn btn-danger" onclick="reset()" style="width:100%">🔄 Resetear Conexión y Generar Nuevo QR</button>
</div>

<div class="card">
<h3>👥 Gestión de Vendedores</h3>
<div class="sellers" id="sellers">Cargando vendedores...</div>
</div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script>
const socket=io();

socket.on("qr",q=>{
    document.getElementById("qr").innerHTML='<img src="'+q+'" style="max-width:300px;border:3px solid #25D366;border-radius:10px">';
    document.getElementById("status").innerHTML='� Escanea el código QR con WhatsApp';
    document.getElementById("status").className='status waiting';
});

socket.on("connected",()=>{
    document.getElementById("qr").innerHTML="<h2 style='color:#28a745'>✅ Conectado</h2>";
    document.getElementById("status").innerHTML='✅ Bot conectado y operativo';
    document.getElementById("status").className='status connected';
});

socket.on("disconnected",()=>{
    document.getElementById("status").innerHTML='❌ Desconectado - Reconectando...';
    document.getElementById("status").className='status waiting';
});

socket.on("seller-status-changed",()=>loadSellers());

async function loadSellers(){
    try{
        const r=await fetch("/api/sellers");
        const s=await r.json();
        let html='';
        s.forEach(v=>{
            const schedClass=v.isInSchedule?'badge-active':'badge-inactive';
            const schedText=v.isInSchedule?'✅ EN HORARIO':'⏰ FUERA';
            html+='<div class="seller-item">' +
                '<div class="seller-info">' +
                    '<span class="seller-name">' + v.name + '</span>' +
                    '<span class="seller-schedule">📅 ' + v.schedule + ' <span class="badge ' + schedClass + '">' + schedText + '</span></span>' +
                '</div>' +
                '<button class="btn-toggle ' + (v.active?'active':'inactive') + '" onclick="toggle(\'' + v.name + '\')">' +
                    (v.active?'✅ Activo':'❌ Inactivo') +
                '</button>' +
            '</div>';
        });
        document.getElementById("sellers").innerHTML=html;
    }catch(e){}
}

async function toggle(name){
    await fetch("/api/sellers/toggle",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
}

async function reset(){
    if(confirm("⚠️ Esto eliminará la sesión actual y generará un nuevo código QR. ¿Continuar?")){
        await fetch("/api/reset-auth",{method:"POST"});
        alert("✅ Reseteo completo. Recargando en 3 segundos...");
        setTimeout(()=>location.reload(),3000);
    }
}

loadSellers();
setInterval(loadSellers,30000);
</script>
</body></html>`)
})

const PORT = process.env.PORT || 8000
server.listen(PORT, () => {
    console.log(`🌐 Servidor web iniciado en puerto ${PORT}`)
    console.log(`📊 Panel de control: ${process.env.RENDER ? process.env.RENDER_EXTERNAL_URL : `http://localhost:${PORT}`}`)
    console.log(`👥 Vendedores cargados: ${sellers.length}`)
    sellers.forEach(s => {
        const status = s.active ? "✅" : "❌"
        const sheet = s.sheetId ? "✅" : "❌"
        console.log(`   ${status} ${s.name.padEnd(20)} | Hoja: ${sheet} | Horario: ${s.schedule}`)
    })
})

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Error: Puerto ${PORT} ya está en uso`)
        console.error(`   Ejecuta: Get-Process -Name node | Stop-Process -Force`)
        process.exit(1)
    } else {
        console.error(`❌ Error en servidor:`, error.message)
    }
})

// Funciones de Google Sheets
async function appendRow(sheetId, values) {
    try {
        // Validar que el número de teléfono (segundo valor) esté limpio
        if (values[1]) {
            const cleanPhone = normalizePhoneNumber(values[1])
            if (!cleanPhone) {
                console.log(`❌ No se puede guardar: número inválido "${values[1]}"`)
                return
            }
            values[1] = cleanPhone // Asegurar que se guarde limpio
        }
        
        console.log(`💾 Guardando en Sheets: ${JSON.stringify(values)}`)
        
        await sheets.spreadsheets.values.append({
            spreadsheetId: sheetId,
            range: "A:F",
            valueInputOption: "RAW",
            requestBody: { values: [values] }
        })
        console.log(`✅ Guardado exitoso en hoja: ${sheetId.substring(0, 10)}...`)
    } catch (error) {
        console.error(`❌ Error guardando en Sheets: ${error.message}`)
        console.error(`   SheetId: ${sheetId}`)
        console.error(`   Values: ${JSON.stringify(values)}`)
    }
}

function normalizePhoneNumber(raw) {
    if (!raw) return null
    
    // Remover TODOS los caracteres no numéricos (incluyendo "p:", "+", espacios, etc)
    let clean = raw.toString().replace(/\D/g, "")
    
    // Si está vacío, retornar null
    if (!clean || clean.length === 0) {
        console.log(`⚠️ Número vacío después de limpiar: "${raw}"`)
        return null
    }
    
    // Si empieza con código de país 51 (Perú), removerlo
    if (clean.startsWith("51") && clean.length > 9) {
        clean = clean.substring(2)
        console.log(`🇵🇪 Removido código país: ${raw} → ${clean}`)
    }
    
    // Si tiene más de 9 dígitos, tomar solo los últimos 9
    if (clean.length > 9) {
        clean = clean.slice(-9)
        console.log(`✂️ Ajustado a 9 dígitos: ${clean}`)
    }
    
    // Validar longitud mínima (7 dígitos para números válidos en Perú)
    if (clean.length < 7) {
        console.log(`❌ Número muy corto: "${clean}" (${clean.length} dígitos)`)
        return null
    }
    
    return clean
}

// FUNCIÓN REMOVIDA: Ya no verificamos duplicados
// async function findAssignedSeller(phone) { ... }

function getNextActiveSeller() {
    const active = sellers.filter(s => s.active && s.sheetId && isSellerInSchedule(s))
    if (active.length === 0) return null
    let attempts = 0
    while (attempts < sellers.length) {
        const s = sellers[roundRobinIndex]
        roundRobinIndex = (roundRobinIndex + 1) % sellers.length
        if (s.active && s.sheetId && isSellerInSchedule(s)) return s
        attempts++
    }
    return active[0]
}

async function startBot() {
    try {
        console.log("\n🚀 INICIANDO BOT CON CÓDIGO QR")
        
        if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
            if (fs.existsSync("auth")) fs.rmSync("auth", { recursive: true, force: true })
            reconnectAttempts = 0
        }
        
        const { version } = await fetchLatestBaileysVersion()
        console.log(`📱 Baileys v${version.join('.')}`)
        
        const { state, saveCreds } = await useMultiFileAuthState("auth")

        const sock = makeWASocket({
            version,
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
            },
            logger: pino({ level: 'silent' }),
            browser: ["Bot Leads", "Chrome", "1.0.0"],
            markOnlineOnConnect: false,
            generateHighQualityLinkPreview: true,
        })

        sock.ev.on("connection.update", async (update) => {
            const { connection, lastDisconnect, qr } = update

            if (qr) {
                try {
                    const qrData = await qrcode.toDataURL(qr)
                    qrCodeData = qrData
                    io.emit("qr", qrCodeData)
                    console.log("\n📲 Código QR generado - Escanéalo en WhatsApp")
                    console.log("🌐 Ver en: http://localhost:8000\n")
                } catch (err) {
                    console.error("❌ Error generando QR:", err.message)
                }
            }

            if (connection === "close") {
                const statusCode = lastDisconnect?.error?.output?.statusCode
                console.log(`\n❌ Desconectado (código: ${statusCode})`)

                if (statusCode === DisconnectReason.loggedOut) {
                    if (fs.existsSync("auth")) fs.rmSync("auth", { recursive: true, force: true })
                    reconnectAttempts = 0
                    setTimeout(startBot, 3000)
                } else {
                    reconnectAttempts++
                    io.emit("disconnected")
                    
                    if (reconnectAttempts >= 3) {
                        console.log("🔄 Limpiando sesión para generar nuevo código QR...")
                        if (fs.existsSync("auth")) fs.rmSync("auth", { recursive: true, force: true })
                        reconnectAttempts = 0
                    }
                    
                    setTimeout(startBot, 5000)
                }
                isConnected = false
            } else if (connection === "open") {
                console.log("\n✅✅✅ CONECTADO A WHATSAPP ✅✅✅")
                console.log(`👥 Vendedores activos: ${sellers.filter(s => s.active && isSellerInSchedule(s)).length}/${sellers.length}`)
                console.log(`🌐 Panel: http://localhost:8000\n`)
                isConnected = true
                reconnectAttempts = 0
                io.emit("connected")
            }
        })

        sock.ev.on("messages.upsert", async ({ messages }) => {
            console.log(`\n🔔 EVENTO DE MENSAJE DETECTADO`)
            console.log(`   Conectado: ${isConnected}`)
            console.log(`   Total mensajes: ${messages.length}`)
            
            if (!isConnected) {
                console.log(`   ⚠️ Bot no conectado, ignorando mensaje`)
                return
            }
            
            const msg = messages[0]
            console.log(`   De mí: ${msg.key.fromMe}`)
            console.log(`   RemoteJid: ${msg.key.remoteJid}`)
            
            if (!msg.key.fromMe && msg.key.remoteJid?.includes("@s.whatsapp.net") && !msg.key.remoteJid.includes("@g.us")) {
                const rawPhone = msg.key.remoteJid.split("@")[0]
                
                console.log(`\n📱 NUEVO MENSAJE RECIBIDO`)
                console.log(`   Número RAW: "${rawPhone}"`)
                
                if (rawPhone.length < 7 || rawPhone.length > 15) {
                    console.log(`   ❌ Longitud inválida: ${rawPhone.length} caracteres`)
                    return
                }
                
                const phone = normalizePhoneNumber(rawPhone)
                if (!phone) {
                    console.log(`   ❌ Normalización falló`)
                    return
                }
                
                console.log(`   ✅ Normalizado: "${phone}"`)
                
                // REMOVIDO: Ya no verificamos duplicados, registramos TODOS los mensajes
                // let existing = await findAssignedSeller(phone)
                // if (existing) {
                //     console.log(`   ⚠️ YA ASIGNADO a ${existing} - IGNORADO`)
                //     return
                // }

                const seller = getNextActiveSeller()
                if (!seller) {
                    console.error(`   ❌ No hay vendedores disponibles`)
                    return
                }
                
                console.log(`   🎯 ASIGNANDO A: ${seller.name}`)

                const name = msg.pushName || "Desconocido"
                const date = new Date().toLocaleDateString("es-PE", {
                    day: "2-digit", month: "2-digit", year: "numeric"
                })
                
                console.log(`   📝 Nombre: "${name}"`)
                console.log(`   📅 Fecha: ${date}`)
                
                try {
                    // Guardar en hoja MAESTRA (con vendedor asignado)
                    console.log(`   💾 Guardando en hoja MAESTRA...`)
                    await appendRow(process.env.MASTER_SHEET_ID, [date, phone, name, seller.name, "WhatsApp"])
                    
                    // Guardar en hoja del vendedor (SIN columna de vendedor, ya que es su propia hoja)
                    console.log(`   💾 Guardando en hoja de ${seller.name}...`)
                    await appendRow(seller.sheetId, [date, phone, name, "WhatsApp", "", "Se contacto WhatsApp"])
                    
                    console.log(`   ✅✅✅ LEAD GUARDADO EXITOSAMENTE EN AMBAS HOJAS`)
                    console.log(`   ========================================\n`)
                    
                    // Emitir evento para el panel web
                    io.emit("new-lead", {
                        date,
                        phone,
                        name,
                        seller: seller.name,
                        source: "WhatsApp"
                    })
                    
                } catch (error) {
                    console.error(`   ❌ ERROR AL GUARDAR: ${error.message}`)
                    console.error(`   ========================================\n`)
                }
            }
        })

        sock.ev.on("creds.update", saveCreds)

    } catch (error) {
        console.error("❌ Error:", error)
        setTimeout(startBot, 10000)
    }
}

console.log("\n🤖 BOT DE WHATSAPP CON CÓDIGO QR")
console.log("🌐 Panel: http://localhost:8000")
console.log("📲 Escanea el código QR para conectar\n")

// Manejadores globales de errores para evitar que el proceso termine
process.on('uncaughtException', (error) => {
    console.error('❌ Error no capturado:', error.message)
    // No terminar el proceso, solo registrar el error
})

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Promesa rechazada no manejada:', reason)
    // No terminar el proceso, solo registrar el error
})

startBot()
